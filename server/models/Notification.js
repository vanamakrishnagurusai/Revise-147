import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  type: { type: String, enum: ["DAILY_REVISION", "OVERDUE_REVISION", "WEEKLY_SUMMARY", "SYSTEM"], required: true },
  title: { type: String, required: true, maxlength: 120 },
  message: { type: String, required: true, maxlength: 500 },
  dedupeKey: { type: String, required: true },
  revisionId: { type: mongoose.Schema.Types.ObjectId, ref: "Revision", default: null },
  read: { type: Boolean, default: false },
  sentAt: { type: Date, default: null },
  status: { type: String, enum: ["created", "sent", "failed"], default: "created" }
}, { timestamps: true });

notificationSchema.index({ userId: 1, type: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, dedupeKey: 1 });
export default mongoose.model("Notification", notificationSchema);