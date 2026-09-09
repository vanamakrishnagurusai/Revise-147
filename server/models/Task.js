import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: "", maxlength: 1000 },
  dueDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  category: { type: String, default: "General", trim: true, maxlength: 40 },
  estimatedMinutes: { type: Number, default: 30, min: 1, max: 1440 },
  notes: { type: String, default: "", maxlength: 1000 },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

taskSchema.index({ userId: 1, dueDate: 1, completed: 1 });
export default mongoose.model("Task", taskSchema);
