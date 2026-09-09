import mongoose from "mongoose";

const revisionSchema = new mongoose.Schema({
  topicId: { type: mongoose.Schema.Types.ObjectId, ref: "Topic", required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  revisionType: { type: String, required: true },
  dueDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

revisionSchema.index({ userId: 1, dueDate: 1 });
export default mongoose.model("Revision", revisionSchema);
