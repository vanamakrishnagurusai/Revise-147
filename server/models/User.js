import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  notificationSettings: {
    browser: { type: Boolean, default: false },
    dailyReminder: { type: Boolean, default: true },
    reminderTime: { type: String, default: "08:00", match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    timezone: { type: String, default: "UTC", maxlength: 80 },
    notifyOverdue: { type: Boolean, default: true },
    overdueFrequency: { type: String, enum: ["daily", "every2days", "weekly", "never"], default: "daily" },
    weeklySummary: { type: Boolean, default: true }
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
