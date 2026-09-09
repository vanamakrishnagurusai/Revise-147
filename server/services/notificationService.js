import User from "../models/User.js";
import Revision from "../models/Revision.js";
import Notification from "../models/Notification.js";

function localDate(timezone) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function localTime(timezone) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
}

function topicNames(revisions) {
  return revisions.map(revision => revision.topicId?.name).filter(Boolean);
}

function dueMessage(revisions, overdueCount = 0) {
  const count = revisions.length;
  if (count === 1) return `You have 1 revision due today: ${topicNames(revisions)[0] || "review"}${overdueCount ? ` + ${overdueCount} overdue revisions` : ""}.`;
  return `You have ${count} revisions due today${overdueCount ? ` + ${overdueCount} overdue revisions` : ""}.`;
}

function overdueMessage(revisions) {
  const count = revisions.length;
  const names = topicNames(revisions);
  return count === 1
    ? `You have 1 overdue revision: ${names[0] || "review"}.`
    : `You have ${count} overdue revisions.`;
}

async function createNotification(user, type, dedupeKey, revisions, title, message) {
  if (!revisions.length || await Notification.exists({ userId: user._id, dedupeKey })) return false;
  await Notification.create({ userId: user._id, type, dedupeKey, title, message, sentAt: new Date(), status: "sent" });
  return true;
}

function dayNumber(date) {
  return Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
}

function overdueDedupeKey(date, frequency) {
  const day = dayNumber(date);
  if (frequency === "every2days") return `OVERDUE_REVISION:${Math.floor(day / 2)}`;
  if (frequency === "weekly") return `OVERDUE_REVISION:${Math.floor(day / 7)}`;
  return `OVERDUE_REVISION:${date}`;
}

function weekStart(date) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return new Date(Date.parse(`${date}T00:00:00Z`) - day * 86400000).toISOString().slice(0, 10);
}

function minutesSinceMidnight(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export async function checkNotifications() {
  const users = await User.find({ $or: [{ "notificationSettings.dailyReminder": true }, { "notificationSettings.weeklySummary": true }] }).select("_id notificationSettings");
  for (const user of users) {
    const settings = user.notificationSettings || {};
    let date;
    try { date = localDate(settings.timezone || "UTC"); } catch { date = localDate("UTC"); }
    let time;
    try { time = localTime(settings.timezone || "UTC"); } catch { time = localTime("UTC"); }
    if (minutesSinceMidnight(time) < minutesSinceMidnight(settings.reminderTime || "08:00")) continue;
    const overdue = await Revision.find({ userId: user._id, dueDate: { $lt: date }, completed: false }).populate("topicId", "name");
    const due = await Revision.find({ userId: user._id, dueDate: date, completed: false }).populate("topicId", "name");
    if (settings.dailyReminder && due.length) await createNotification(user, "DAILY_REVISION", `DAILY_REVISION:${date}`, due, "Revisions due today", dueMessage(due, settings.notifyOverdue ? overdue.length : 0));
    if (settings.dailyReminder && settings.notifyOverdue && settings.overdueFrequency !== "never" && overdue.length && !due.length) {
      await createNotification(user, "OVERDUE_REVISION", overdueDedupeKey(date, settings.overdueFrequency), overdue, "Overdue revisions", overdueMessage(overdue));
    }
    if (!settings.weeklySummary || new Date(`${date}T00:00:00Z`).getUTCDay() !== 0) continue;
    const start = weekStart(date);
    const completed = await Revision.countDocuments({ userId: user._id, completed: true, completedAt: { $gte: new Date(`${start}T00:00:00.000Z`) } });
    const total = await Revision.countDocuments({ userId: user._id, dueDate: { $gte: start, $lte: date } });
    await createNotification(user, "WEEKLY_SUMMARY", `WEEKLY_SUMMARY:${date}`, [{ topicId: { name: "weekly progress" } }], "Weekly revision summary", `You completed ${completed} of ${total} revisions this week.`);
  }
}