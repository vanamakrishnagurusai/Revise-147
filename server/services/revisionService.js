import Revision from "../models/Revision.js";

function addDays(dateValue, days) {
  const date = new Date(`${dateValue}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export async function createRevisions(topic) {
  return Revision.insertMany(topic.schedule.map(day => ({ topicId: topic._id, userId: topic.userId, revisionType: `Day ${day}`, dueDate: addDays(topic.learned, day - 1) })));
}

export async function replaceRevisions(topic) {
  await Revision.deleteMany({ topicId: topic._id });
  return createRevisions(topic);
}
