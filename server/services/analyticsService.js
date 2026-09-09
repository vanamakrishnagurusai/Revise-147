import Topic from "../models/Topic.js";
import Revision from "../models/Revision.js";

const DAY = 24 * 60 * 60 * 1000;

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function parseDate(value) {
  return new Date(`${value}T12:00:00Z`);
}

function rangeBounds(range = "7d", from, to) {
  const end = to && /^\d{4}-\d{2}-\d{2}$/.test(to) ? parseDate(to) : new Date();
  end.setUTCHours(12, 0, 0, 0);
  let start;
  if (range === "today") start = new Date(end);
  else if (range === "30d") start = new Date(end.getTime() - 29 * DAY);
  else if (range === "3m") start = new Date(end.getTime() - 89 * DAY);
  else if (range === "year") start = new Date(Date.UTC(end.getUTCFullYear(), 0, 1, 12));
  else if (range === "all") start = new Date(0);
  else if (range === "custom" && from && /^\d{4}-\d{2}-\d{2}$/.test(from)) start = parseDate(from);
  else start = new Date(end.getTime() - 6 * DAY);
  return { start: dateKey(start), end: dateKey(end) };
}

function inRange(value, start, end) {
  return value >= start && value <= end;
}

function emptyDay(date) {
  return { date, topics: 0, revisions: 0, completed: 0 };
}

function daySeries(start, end) {
  const result = [];
  for (let date = parseDate(start); date <= parseDate(end); date = new Date(date.getTime() + DAY)) result.push(emptyDay(dateKey(date)));
  return result;
}

function percentage(completed, total) {
  return total ? Math.round(completed / total * 100) : 0;
}

function calculateStreak(revisions) {
  const activeDays = [...new Set(revisions.filter(item => item.completedAt).map(item => dateKey(new Date(item.completedAt))))].sort();
  if (!activeDays.length) return { current: 0, longest: 0, activeDays: 0, activeRate: 0 };
  let longest = 1;
  let run = 1;
  for (let index = 1; index < activeDays.length; index += 1) {
    if (parseDate(activeDays[index]).getTime() - parseDate(activeDays[index - 1]).getTime() === DAY) run += 1;
    else run = 1;
    longest = Math.max(longest, run);
  }
  let current = 1;
  const lastActive = parseDate(activeDays[activeDays.length - 1]);
  const today = parseDate(dateKey(new Date()));
  if (today.getTime() - lastActive.getTime() > DAY) current = 0;
  for (let index = activeDays.length - 1; index > 0; index -= 1) {
    if (!current) break;
    if (parseDate(activeDays[index]).getTime() - parseDate(activeDays[index - 1]).getTime() === DAY) current += 1;
    else break;
  }
  return { current, longest, activeDays: activeDays.length, activeRate: Math.round(activeDays.length / Math.max(1, Math.ceil((Date.now() - parseDate(activeDays[0]).getTime()) / DAY)) * 100) };
}

export async function getAnalytics(userId, options = {}) {
  const { start, end } = rangeBounds(options.range, options.from, options.to);
  const [topics, revisions] = await Promise.all([
    Topic.find({ userId }).select("name subject difficulty learned createdAt").lean(),
    Revision.find({ userId }).populate("topicId", "name subject difficulty").select("topicId revisionType dueDate completed completedAt").lean()
  ]);
  const effectiveStart = options.range === "all" && topics.length
    ? topics.reduce((earliest, topic) => topic.learned < earliest ? topic.learned : earliest, end)
    : start;
  const series = daySeries(effectiveStart, end);
  const seriesByDate = new Map(series.map(item => [item.date, item]));
  topics.filter(topic => inRange(topic.learned, effectiveStart, end)).forEach(topic => { const day = seriesByDate.get(topic.learned); if (day) day.topics += 1; });
  revisions.filter(revision => inRange(revision.dueDate, effectiveStart, end)).forEach(revision => {
    const day = seriesByDate.get(revision.dueDate);
    if (day) day.revisions += 1;
    if (revision.completedAt) {
      const completedDay = seriesByDate.get(dateKey(new Date(revision.completedAt)));
      if (completedDay) completedDay.completed += 1;
    }
  });

  const rangeRevisions = revisions.filter(revision => inRange(revision.dueDate, effectiveStart, end));
  const completed = rangeRevisions.filter(revision => revision.completed).length;
  const subjectMap = new Map();
  topics.forEach(topic => {
    const subject = topic.subject || "Other";
    const current = subjectMap.get(subject) || { subject, topics: 0, revisions: 0, completed: 0 };
    if (inRange(topic.learned, effectiveStart, end)) current.topics += 1;
    const topicRevisions = rangeRevisions.filter(revision => String(revision.topicId?._id) === String(topic._id));
    current.revisions += topicRevisions.length;
    current.completed += topicRevisions.filter(revision => revision.completed).length;
    subjectMap.set(subject, current);
  });
  const subjects = [...subjectMap.values()].map(item => ({ ...item, completionRate: percentage(item.completed, item.revisions) })).sort((a, b) => b.completionRate - a.completionRate);

  const difficultyMap = new Map();
  topics.forEach(topic => {
    const difficulty = topic.difficulty || "Medium";
    const current = difficultyMap.get(difficulty) || { difficulty, revisions: 0, completed: 0 };
    const topicRevisions = rangeRevisions.filter(revision => String(revision.topicId?._id) === String(topic._id));
    current.revisions += topicRevisions.length;
    current.completed += topicRevisions.filter(revision => revision.completed).length;
    difficultyMap.set(difficulty, current);
  });
  const difficulty = [...difficultyMap.values()].map(item => ({ ...item, completionRate: percentage(item.completed, item.revisions) }));

  const today = dateKey(new Date());
  const overdue = revisions.filter(revision => !revision.completed && revision.dueDate < today);
  const backlog = {
    today: revisions.filter(revision => !revision.completed && revision.dueDate === today).length,
    oneToTwoDays: overdue.filter(revision => revision.dueDate >= dateKey(new Date(Date.now() - 2 * DAY))).length,
    threeToSevenDays: overdue.filter(revision => revision.dueDate < dateKey(new Date(Date.now() - 2 * DAY)) && revision.dueDate >= dateKey(new Date(Date.now() - 7 * DAY))).length,
    overSevenDays: overdue.filter(revision => revision.dueDate < dateKey(new Date(Date.now() - 7 * DAY))).length,
    total: revisions.filter(revision => !revision.completed && revision.dueDate <= today).length
  };

  const weakTopics = topics.map(topic => {
    const items = revisions.filter(revision => String(revision.topicId?._id) === String(topic._id));
    const missed = items.filter(revision => !revision.completed && revision.dueDate < today).length;
    const done = items.filter(revision => revision.completed).length;
    return { name: topic.name, subject: topic.subject, completionRate: percentage(done, items.length), overdue: missed, total: items.length };
  }).filter(item => item.overdue || item.completionRate < 70).sort((a, b) => b.overdue - a.overdue || a.completionRate - b.completionRate).slice(0, 5);

  const streak = calculateStreak(revisions);
  const insights = [];
  const bestSubject = subjects.find(item => item.revisions);
  const weakestSubject = [...subjects].filter(item => item.revisions).sort((a, b) => a.completionRate - b.completionRate)[0];
  if (weakestSubject && weakestSubject.completionRate < 80) insights.push(`Attention needed: ${weakestSubject.subject} has your lowest completion rate at ${weakestSubject.completionRate}%.`);
  if (backlog.total) insights.push(`You have ${backlog.total} overdue or due revisions waiting for attention.`);
  if (bestSubject && bestSubject.completionRate >= 90) insights.push(`${bestSubject.subject} is your strongest subject at ${bestSubject.completionRate}% completion.`);
  if (streak.current >= 3) insights.push(`Consistency: you are currently on a ${streak.current}-day revision streak.`);
  if (!insights.length) insights.push("Complete a few revisions to unlock personalized learning insights.");

  return {
    range: { start: effectiveStart, end, value: options.range || "7d" },
    overview: { topics: topics.filter(topic => inRange(topic.learned, effectiveStart, end)).length, revisions: rangeRevisions.length, completed, completionRate: percentage(completed, rangeRevisions.length), backlog: backlog.total, currentStreak: streak.current },
    activity: series,
    subjects,
    difficulty,
    backlog,
    streak,
    weakTopics,
    insights
  };
}

export { rangeBounds };
