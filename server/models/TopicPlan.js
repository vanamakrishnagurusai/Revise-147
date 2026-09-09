import mongoose from "mongoose";

const topicPlanSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  topics: { type: [mongoose.Schema.Types.Mixed], default: [] }
}, { timestamps: true });

export default mongoose.model("TopicPlan", topicPlanSchema);
