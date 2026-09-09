import mongoose from "mongoose";

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    targetCount: { type: Number, required: true, default: 5 },
    period: { type: String, enum: ["daily", "weekly", "monthly"], default: "daily" },
    metric: { type: String, enum: ["revisions", "topics", "tasks"], default: "revisions" }
  },
  { timestamps: true }
);

export default mongoose.model("Goal", goalSchema);
