export const STORAGE_KEY = "revise147";
export const SCHEDULES = {
  Easy: [1, 7, 30],
  Medium: [1, 4, 7, 15, 30],
  Hard: [1, 2, 4, 7, 15, 30, 60]
};

export function localDate(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split("T")[0];
}
export function addDays(value, days) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);
  return localDate(date);
}
export function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00`));
}
export function safeResourceURL(value = "") {
  try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
}
export function topicSchedule(topic) {
  return Array.isArray(topic.schedule) && topic.schedule.length ? topic.schedule : [4, 7];
}
export function sessions(topics) {
  return topics.flatMap(topic => topicSchedule(topic).map(day => ({
    topic, day, key: `done${day}`, completedKey: `completed${day}At`, label: `Day ${day}`,
    date: addDays(topic.learned, day - 1), done: Boolean(topic[`done${day}`]), completedAt: topic[`completed${day}At`] || null
  })));
}
