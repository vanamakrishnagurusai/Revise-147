import { useEffect, useState } from "react";
import { SCHEDULES } from "../utils/schedule";

export default function TopicForm({ topic, onClose, onSave }) {
  const [form, setForm] = useState({
    name: "",
    subject: "DSA",
    learned: new Date().toISOString().slice(0, 10),
    difficulty: "Medium",
    custom: "",
    resource: ""
  });

  useEffect(() => {
    if (topic) {
      const preset = Object.entries(SCHEDULES).find(
        ([, days]) => JSON.stringify(days) === JSON.stringify(topic.schedule)
      );
      setForm({
        name: topic.name,
        subject: topic.subject,
        learned: topic.learned,
        difficulty: preset?.[0] || "Custom",
        custom: preset ? "" : topic.schedule.join(", "),
        resource: topic.resource || ""
      });
    }
  }, [topic]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const schedule =
      form.difficulty === "Custom"
        ? form.custom
            .split(",")
            .map((val) => Number(val.trim()))
            .filter(Number.isInteger)
        : SCHEDULES[form.difficulty] || [1, 4, 7];

    if (!schedule?.length || schedule.some((d) => d < 1) || new Set(schedule).size !== schedule.length) {
      return;
    }

    onSave({
      ...form,
      schedule: [...schedule].sort((a, b) => a - b)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-surface-container-lowest border border-surface-container-highest rounded-2xl shadow-2xl overflow-hidden p-space-xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Header */}
        <div className="flex items-center gap-space-sm mb-space-lg">
          <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary font-bold">
            <span className="material-symbols-outlined text-[22px]">bookmark_add</span>
          </div>
          <div>
            <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
              {topic ? "Edit Topic" : "Add New Topic"}
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Configure 1-4-7 spaced repetition intervals and subject taxonomy.
            </p>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={submit} className="flex flex-col gap-space-md">
          {/* Topic Name */}
          <div className="flex flex-col gap-1">
            <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              Topic Name *
            </label>
            <input
              name="name"
              value={form.name}
              onChange={update}
              required
              maxLength="80"
              placeholder="e.g. Binary Search Tree Invariants, Raft Consensus"
              className="h-10 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            {/* Category */}
            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Category / Subject
              </label>
              <select
                name="subject"
                value={form.subject}
                onChange={update}
                className="h-10 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary transition-all"
              >
                {["DSA", "OS", "DBMS", "CN", "Aptitude", "Other"].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Learned Date */}
            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Learned Date *
              </label>
              <input
                name="learned"
                type="date"
                value={form.learned}
                onChange={update}
                required
                className="h-10 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            {/* Difficulty Preset */}
            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Schedule Preset (Days)
              </label>
              <select
                name="difficulty"
                value={form.difficulty}
                onChange={update}
                className="h-10 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary transition-all"
              >
                <option value="Easy">Easy (1, 7, 30)</option>
                <option value="Medium">Medium (1, 4, 7)</option>
                <option value="Hard">Hard (1, 2, 4, 7)</option>
                <option value="Custom">Custom Interval</option>
              </select>
            </div>

            {/* Custom Interval Days if selected */}
            {form.difficulty === "Custom" && (
              <div className="flex flex-col gap-1">
                <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                  Custom Days (e.g. 1, 4, 7, 14)
                </label>
                <input
                  name="custom"
                  value={form.custom}
                  onChange={update}
                  placeholder="1, 4, 7, 14"
                  required
                  className="h-10 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary transition-all"
                />
              </div>
            )}
          </div>

          {/* Resource Link */}
          <div className="flex flex-col gap-1">
            <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              Resource URL (Optional)
            </label>
            <input
              name="resource"
              type="url"
              value={form.resource}
              onChange={update}
              placeholder="https://leetcode.com/problems/..."
              className="h-10 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary transition-all"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-space-xs pt-space-md border-t border-surface-container-highest">
            <button
              type="button"
              onClick={onClose}
              className="px-space-md h-10 bg-surface-container-high hover:bg-surface-variant text-on-surface font-body-sm text-body-sm font-medium rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-space-lg h-10 bg-primary hover:bg-primary-container text-on-primary font-body-sm text-body-sm font-medium rounded-xl shadow-md transition-all flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[18px]">check</span>
              <span>{topic ? "Save Changes" : "Add Topic to Plan"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
