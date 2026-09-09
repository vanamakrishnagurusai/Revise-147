import "dotenv/config";
import bcrypt from "bcryptjs";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "./models/User.js";
import TopicPlan from "./models/TopicPlan.js";
import Topic from "./models/Topic.js";
import Revision from "./models/Revision.js";
import Task from "./models/Task.js";
import Notification from "./models/Notification.js";
import Goal from "./models/Goal.js";
import { requireAuth } from "./middleware/auth.js";
import { createRevisions, replaceRevisions } from "./services/revisionService.js";
import { checkNotifications } from "./services/notificationService.js";
import { getAnalytics } from "./services/analyticsService.js";

const app = express();
const port = Number(process.env.PORT || 4000);
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-8", legacyHeaders: false });

app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: "200kb" }));

const createToken = user => jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = user => ({ id: user._id, name: user.name, email: user.email });

app.get("/api/health", (request, response) => response.json({ status: "ok" }));

app.post("/api/auth/register", authLimiter, async (request, response) => {
  try {
    const { name, email, password } = request.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
      return response.status(400).json({ message: "Name, email, and an 8-character password are required" });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return response.status(409).json({ message: "An account already exists for that email" });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12) });
    return response.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    return response.status(500).json({ message: "Unable to create account" });
  }
});

app.post("/api/auth/login", authLimiter, async (request, response) => {
  try {
    const user = await User.findOne({ email: request.body.email?.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(request.body.password || "", user.passwordHash))) return response.status(401).json({ message: "Invalid email or password" });
    return response.json({ token: createToken(user), user: publicUser(user) });
  } catch {
    return response.status(500).json({ message: "Unable to sign in" });
  }
});

app.get("/api/auth/me", requireAuth, (request, response) => response.json({ user: publicUser(request.user) }));

app.get("/api/notifications", requireAuth, async (request, response) => {
  const notifications = await Notification.find({ userId: request.user._id }).sort({ createdAt: -1 }).limit(50);
  const unread = await Notification.countDocuments({ userId: request.user._id, read: false });
  response.json({ notifications, unread });
});
app.patch("/api/notifications/:id/read", requireAuth, async (request, response) => {
  const notification = await Notification.findOneAndUpdate({ _id: request.params.id, userId: request.user._id }, { read: true }, { returnDocument: "after" });
  if (!notification) return response.status(404).json({ message: "Notification not found" });
  response.json({ notification });
});
app.patch("/api/notifications/read-all", requireAuth, async (request, response) => {
  await Notification.updateMany({ userId: request.user._id, read: false }, { read: true });
  response.json({ status: "ok" });
});
app.get("/api/notifications/settings", requireAuth, async (request, response) => {
  const settings = request.user.notificationSettings || {};
  response.json({ settings });
});
app.put("/api/notifications/settings", requireAuth, async (request, response) => {
  const current = request.user.notificationSettings?.toObject?.() || {};
  const allowed = ["browser", "dailyReminder", "reminderTime", "timezone", "notifyOverdue", "overdueFrequency", "weeklySummary"];
  const settings = Object.fromEntries(allowed.filter(key => request.body[key] !== undefined).map(key => [key, request.body[key]]));
  request.user.notificationSettings = { ...current, ...settings };
  await request.user.save();
  response.json({ settings: request.user.notificationSettings });
});

app.get("/api/topics", requireAuth, async (request, response) => {
  const topics = await Topic.find({ userId: request.user._id }).sort({ createdAt: 1 });
  response.json({ topics });
});

app.put("/api/topics", requireAuth, async (request, response) => {
  if (!Array.isArray(request.body.topics)) return response.status(400).json({ message: "Topics must be an array" });
  const plan = await TopicPlan.findOneAndUpdate(
    { user: request.user._id },
    { user: request.user._id, topics: request.body.topics },
    { upsert: true, returnDocument: "after", runValidators: true }
  ).select("topics updatedAt");
  response.json({ topics: plan.topics, updatedAt: plan.updatedAt });
});

function topicInput(body) {
  const schedule = Array.isArray(body.schedule) ? [...new Set(body.schedule.map(Number))].sort((a, b) => a - b) : [4, 7];
  if (!body.name?.trim() || !body.subject?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(body.learned) || !schedule.length || schedule.some(day => !Number.isInteger(day) || day < 1 || day > 365)) return null;
  return { name: body.name.trim(), subject: body.subject.trim(), learned: body.learned, difficulty: body.difficulty || "Medium", schedule, resource: body.resource || "" };
}

app.post("/api/topics", requireAuth, async (request, response) => {
  const input = topicInput(request.body);
  if (!input) return response.status(400).json({ message: "Invalid topic data" });
  const topic = await Topic.create({ ...input, userId: request.user._id });
  await createRevisions(topic);
  response.status(201).json({ topic });
});

app.get("/api/topics/:id", requireAuth, async (request, response) => {
  const topic = await Topic.findOne({ _id: request.params.id, userId: request.user._id });
  if (!topic) return response.status(404).json({ message: "Topic not found" });
  response.json({ topic, revisions: await Revision.find({ topicId: topic._id }).sort({ dueDate: 1 }) });
});

app.put("/api/topics/:id", requireAuth, async (request, response) => {
  const input = topicInput(request.body);
  if (!input) return response.status(400).json({ message: "Invalid topic data" });
  const topic = await Topic.findOneAndUpdate({ _id: request.params.id, userId: request.user._id }, input, { returnDocument: "after", runValidators: true });
  if (!topic) return response.status(404).json({ message: "Topic not found" });
  await replaceRevisions(topic);
  response.json({ topic });
});

app.delete("/api/topics/:id", requireAuth, async (request, response) => {
  const topic = await Topic.findOneAndDelete({ _id: request.params.id, userId: request.user._id });
  if (!topic) return response.status(404).json({ message: "Topic not found" });
  await Revision.deleteMany({ topicId: topic._id, userId: request.user._id });
  response.status(204).end();
});

const revisionList = (filter = {}) => async (request, response) => {
  const revisions = await Revision.find({ userId: request.user._id, ...filter }).populate("topicId", "name subject resource").sort({ dueDate: 1 });
  response.json({ revisions });
};
app.get("/api/revisions", requireAuth, revisionList());
app.get("/api/revisions/today", requireAuth, revisionList({ dueDate: new Date().toISOString().slice(0, 10), completed: false }));
app.get("/api/revisions/upcoming", requireAuth, revisionList({ dueDate: { $gt: new Date().toISOString().slice(0, 10) }, completed: false }));
app.get("/api/revisions/overdue", requireAuth, revisionList({ dueDate: { $lt: new Date().toISOString().slice(0, 10) }, completed: false }));
app.patch("/api/revisions/:id/complete", requireAuth, async (request, response) => {
  const revision = await Revision.findOne({ _id: request.params.id, userId: request.user._id });
  if (!revision) return response.status(404).json({ message: "Revision not found" });
  revision.completed = request.body.completed !== false;
  revision.completedAt = revision.completed ? new Date() : null;
  await revision.save();
  response.json({ revision });
});

app.patch("/api/revisions/:id/reschedule", requireAuth, async (request, response) => {
  const { dueDate, reason } = request.body;
  if (!dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return response.status(400).json({ message: "A valid YYYY-MM-DD due date is required" });
  }
  const revision = await Revision.findOne({ _id: request.params.id, userId: request.user._id });
  if (!revision) return response.status(404).json({ message: "Revision not found" });
  revision.dueDate = dueDate;
  if (reason) revision.rescheduleReason = reason;
  await revision.save();
  response.json({ revision });
});

app.get("/api/goals", requireAuth, async (request, response) => {
  const goals = await Goal.find({ userId: request.user._id }).sort({ createdAt: -1 });
  response.json({ goals });
});
app.post("/api/goals", requireAuth, async (request, response) => {
  const { title, targetCount, period, metric } = request.body;
  if (!title?.trim() || !targetCount || targetCount < 1) {
    return response.status(400).json({ message: "Title and target count are required" });
  }
  const goal = await Goal.create({
    userId: request.user._id,
    title: title.trim(),
    targetCount: Number(targetCount),
    period: period || "daily",
    metric: metric || "revisions"
  });
  response.status(201).json({ goal });
});
app.delete("/api/goals/:id", requireAuth, async (request, response) => {
  const goal = await Goal.findOneAndDelete({ _id: request.params.id, userId: request.user._id });
  if (!goal) return response.status(404).json({ message: "Goal not found" });
  response.status(204).end();
});

app.get("/api/achievements", requireAuth, async (request, response) => {
  const userId = request.user._id;
  const [topicsCount, completedRevisionsCount, completedTasksCount] = await Promise.all([
    Topic.countDocuments({ userId }),
    Revision.countDocuments({ userId, completed: true }),
    Task.countDocuments({ userId, completed: true })
  ]);

  const achievements = [
    {
      id: "first_step",
      title: "First Step",
      description: "Added your first study topic",
      icon: "school",
      unlocked: topicsCount > 0,
      progress: Math.min(100, (topicsCount / 1) * 100)
    },
    {
      id: "revision_pioneer",
      title: "Revision Pioneer",
      description: "Completed your first active recall drill",
      icon: "bolt",
      unlocked: completedRevisionsCount > 0,
      progress: Math.min(100, (completedRevisionsCount / 1) * 100)
    },
    {
      id: "habit_builder",
      title: "Habit Builder",
      description: "Completed 10 revisions",
      icon: "workspace_premium",
      unlocked: completedRevisionsCount >= 10,
      progress: Math.min(100, (completedRevisionsCount / 10) * 100)
    },
    {
      id: "curriculum_master",
      title: "Curriculum Master",
      description: "Indexed 10 study topics in knowledge library",
      icon: "military_tech",
      unlocked: topicsCount >= 10,
      progress: Math.min(100, (topicsCount / 10) * 100)
    },
    {
      id: "productivity_pro",
      title: "Productivity Champion",
      description: "Completed 5 execution backlog tasks",
      icon: "task_alt",
      unlocked: completedTasksCount >= 5,
      progress: Math.min(100, (completedTasksCount / 5) * 100)
    }
  ];

  response.json({ achievements });
});

function taskInput(body) {
  if (!body.title?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate || "")) return null;
  const estimatedMinutes = Number(body.estimatedMinutes ?? 30);
  if (!Number.isInteger(estimatedMinutes) || estimatedMinutes < 1 || estimatedMinutes > 1440) return null;
  return {
    title: body.title.trim(),
    description: body.description?.trim() || "",
    dueDate: body.dueDate,
    priority: ["Low", "Medium", "High"].includes(body.priority) ? body.priority : "Medium",
    category: body.category?.trim() || "General",
    estimatedMinutes,
    notes: body.notes?.trim() || ""
  };
}

app.get("/api/tasks", requireAuth, async (request, response) => {
  const filter = { userId: request.user._id };
  if (request.query.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(request.query.dueDate)) filter.dueDate = request.query.dueDate;
  if (request.query.completed === "true" || request.query.completed === "false") filter.completed = request.query.completed === "true";
  const tasks = await Task.find(filter).sort({ completed: 1, dueDate: 1, createdAt: 1 });
  response.json({ tasks });
});
app.post("/api/tasks", requireAuth, async (request, response) => {
  const input = taskInput(request.body);
  if (!input) return response.status(400).json({ message: "A title, valid due date, and estimate are required" });
  const task = await Task.create({ ...input, userId: request.user._id });
  response.status(201).json({ task });
});
app.put("/api/tasks/:id", requireAuth, async (request, response) => {
  const input = taskInput(request.body);
  if (!input) return response.status(400).json({ message: "A title, valid due date, and estimate are required" });
  const task = await Task.findOneAndUpdate({ _id: request.params.id, userId: request.user._id }, input, { returnDocument: "after", runValidators: true });
  if (!task) return response.status(404).json({ message: "Task not found" });
  response.json({ task });
});
app.patch("/api/tasks/:id/complete", requireAuth, async (request, response) => {
  const task = await Task.findOne({ _id: request.params.id, userId: request.user._id });
  if (!task) return response.status(404).json({ message: "Task not found" });
  task.completed = request.body.completed !== false;
  task.completedAt = task.completed ? new Date() : null;
  await task.save();
  response.json({ task });
});
app.delete("/api/tasks/:id", requireAuth, async (request, response) => {
  const task = await Task.findOneAndDelete({ _id: request.params.id, userId: request.user._id });
  if (!task) return response.status(404).json({ message: "Task not found" });
  response.status(204).end();
});

async function dashboardData(userId) {
  const [totalTopics, revisions] = await Promise.all([Topic.countDocuments({ userId }), Revision.find({ userId }).select("dueDate completed completedAt")]);
  const today = new Date().toISOString().slice(0, 10);
  const completed = revisions.filter(item => item.completed).length;
  return { totalTopics, completedRevisions: completed, pendingToday: revisions.filter(item => !item.completed && item.dueDate === today).length, overdue: revisions.filter(item => !item.completed && item.dueDate < today).length, completionRate: revisions.length ? Math.round(completed / revisions.length * 100) : 0 };
}
app.get("/api/dashboard", requireAuth, async (request, response) => response.json(await dashboardData(request.user._id)));
app.get("/api/statistics/overview", requireAuth, async (request, response) => response.json(await dashboardData(request.user._id)));
app.get("/api/statistics/weekly", requireAuth, async (request, response) => {
  const revisions = await Revision.find({ userId: request.user._id, completed: true }).select("completedAt");
  const result = Array.from({ length: 7 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - (6 - index)); const key = date.toISOString().slice(0, 10); return { date: key, completed: revisions.filter(item => item.completedAt?.toISOString().slice(0, 10) === key).length }; });
  response.json({ weekly: result });
});
app.get("/api/statistics/monthly", requireAuth, async (request, response) => {
  const revisions = await Revision.find({ userId: request.user._id, completed: true }).select("completedAt");
  const monthly = revisions.reduce((result, item) => { const key = item.completedAt.toISOString().slice(0, 7); result[key] = (result[key] || 0) + 1; return result; }, {});
  response.json({ monthly });
});
app.get("/api/statistics/subjects", requireAuth, async (request, response) => {
  const topics = await Topic.find({ userId: request.user._id }).select("_id subject");
  const revisions = await Revision.find({ userId: request.user._id }).select("topicId completed");
  const subjects = topics.reduce((result, topic) => { const items = revisions.filter(item => item.topicId.equals(topic._id)); const stats = result[topic.subject] || { completed: 0, total: 0 }; stats.total += items.length; stats.completed += items.filter(item => item.completed).length; result[topic.subject] = stats; return result; }, {});
  response.json({ subjects });
});

app.get("/api/analytics", requireAuth, async (request, response) => {
  response.json(await getAnalytics(request.user._id, request.query));
});
app.get("/api/analytics/:section", requireAuth, async (request, response) => {
  const analytics = await getAnalytics(request.user._id, request.query);
  const section = request.params.section;
  if (!(section in analytics)) return response.status(404).json({ message: "Analytics section not found" });
  response.json({ [section]: analytics[section], range: analytics.range });
});

app.get("/api/migration/export", requireAuth, async (request, response) => response.json({ topics: await Topic.find({ userId: request.user._id }).lean() }));
app.post("/api/migration/import", requireAuth, async (request, response) => {
  if (!Array.isArray(request.body.topics)) return response.status(400).json({ message: "topics must be an array" });
  const inputs = request.body.topics.map(topicInput);
  if (inputs.some(input => !input)) return response.status(400).json({ message: "Invalid topic data" });
  const topics = await Topic.insertMany(inputs.map(input => ({ ...input, userId: request.user._id })));
  for (const topic of topics) await createRevisions(topic);
  response.status(201).json({ imported: topics.length });
});

app.use((error, request, response, next) => response.status(error.status || 500).json({ message: "Unexpected server error" }));

mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/revise147")
  .then(() => app.listen(port, () => { console.log(`API listening on http://localhost:${port}`); checkNotifications().catch(error => console.error("Notification check failed", error.message)); setInterval(() => checkNotifications().catch(error => console.error("Notification check failed", error.message)), 60 * 1000); }))
  .catch(error => { console.error("MongoDB connection failed", error.message); process.exit(1); });
