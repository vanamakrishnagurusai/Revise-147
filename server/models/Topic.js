import mongoose from "mongoose";

const topicSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  subject: { type: String, required: true, trim: true, maxlength: 30 },
  learned: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  difficulty: { type: String, enum: ["Easy", "Medium", "Hard", "Custom"], default: "Medium" },
  schedule: { type: [Number], required: true, validate: value => value.length > 0 && value.every(day => Number.isInteger(day) && day >= 1 && day <= 365) },
  resource: { type: String, default: "", maxlength: 500 }
}, { timestamps: true });

export default mongoose.model("Topic", topicSchema);
