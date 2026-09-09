import { useState, useEffect } from "react";
import { getGoals, createGoal, deleteGoal, getAchievements } from "../services/api";

export default function GoalsView({ user, counts }) {
  const [goals, setGoals] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: "", targetCount: 5, period: "daily", metric: "revisions" });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [goalsRes, achievementsRes] = await Promise.all([getGoals(), getAchievements()]);
      setGoals(goalsRes.goals || []);
      setAchievements(achievementsRes.achievements || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      const res = await createGoal(newGoal);
      setGoals((curr) => [res.goal, ...curr]);
      setShowAddGoal(false);
      setNewGoal({ title: "", targetCount: 5, period: "daily", metric: "revisions" });
    } catch {
      // ignore
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await deleteGoal(id);
      setGoals((curr) => curr.filter((g) => g._id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">
            Milestones & Habit Formation
          </span>
          <h1 className="font-headline-xl text-3xl font-bold text-on-surface tracking-tight mt-0.5">
            Goals & Achievements
          </h1>
          <p className="font-body-md text-on-surface-variant mt-1">
            Track custom targets and earn achievement badges as you build recall momentum.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddGoal((prev) => !prev)}
          className="h-9 px-space-md bg-primary hover:bg-primary-container text-on-primary font-body-sm text-body-sm font-medium rounded-lg shadow-sm flex items-center gap-1.5 transition-colors self-start sm:self-center"
        >
          <span className="material-symbols-outlined text-[18px]">flag</span>
          <span>+ Add Target Goal</span>
        </button>
      </div>

      {/* Target Creation Modal / Drawer */}
      {showAddGoal && (
        <form
          onSubmit={handleCreateGoal}
          className="bg-surface-container-lowest border border-primary/40 rounded-2xl p-space-lg shadow-md flex flex-col gap-space-md animate-fade-in"
        >
          <h3 className="font-headline-sm text-headline-sm font-bold text-primary">
            Set New Study Target
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Goal Title
              </label>
              <input
                type="text"
                value={newGoal.title}
                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                placeholder="e.g. Daily Revision Master"
                required
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Target Count
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={newGoal.targetCount}
                onChange={(e) => setNewGoal({ ...newGoal, targetCount: Number(e.target.value) })}
                required
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Time Horizon
              </label>
              <select
                value={newGoal.period}
                onChange={(e) => setNewGoal({ ...newGoal, period: e.target.value })}
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Metric
              </label>
              <select
                value={newGoal.metric}
                onChange={(e) => setNewGoal({ ...newGoal, metric: e.target.value })}
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              >
                <option value="revisions">Completed Revisions</option>
                <option value="topics">Topics Mastered</option>
                <option value="tasks">Tasks Completed</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-space-xs pt-space-xs">
            <button
              type="button"
              onClick={() => setShowAddGoal(false)}
              className="px-space-md h-8 bg-surface-container-high text-on-surface rounded-lg font-body-sm text-body-sm font-medium hover:bg-surface-variant transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-space-md h-8 bg-primary text-on-primary rounded-lg font-body-sm text-body-sm font-medium hover:bg-primary-container transition-colors shadow-sm"
            >
              Save Target
            </button>
          </div>
        </form>
      )}

      {/* Target Goals Section */}
      <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
        <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-highest">
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
            Active Study Targets ({goals.length})
          </h3>
        </div>

        {goals.length === 0 ? (
          <div className="p-space-md text-center text-body-sm text-on-surface-variant">
            No active targets set. Click "+ Add Target Goal" above to create custom study goals.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
            {goals.map((goal) => {
              const currentVal =
                goal.metric === "revisions"
                  ? counts.completed || 0
                  : goal.metric === "topics"
                  ? counts.due || 0
                  : 0;
              const progressPct = Math.min(100, Math.round((currentVal / goal.targetCount) * 100));

              return (
                <div
                  key={goal._id}
                  className="p-space-md bg-surface-container-low border border-surface-container-highest rounded-xl flex flex-col justify-between gap-space-sm shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-headline-sm font-bold text-on-surface">{goal.title}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteGoal(goal._id)}
                      className="text-on-surface-variant hover:text-error p-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <span className="font-label-xs text-label-xs uppercase font-semibold text-primary">
                      {goal.period} {goal.metric}
                    </span>
                    <span className="font-label-xs text-label-xs font-mono font-bold text-on-surface">
                      {currentVal} / {goal.targetCount} ({progressPct}%)
                    </span>
                  </div>

                  <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${progressPct}%` }}
                      className="bg-primary h-full rounded-full transition-all"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Achievements Badges Section */}
      <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
        <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-highest">
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
            Achievement Badges & Records
          </h3>
          <span className="font-label-xs text-label-xs text-secondary font-mono font-bold">
            {achievements.filter((a) => a.unlocked).length} of {achievements.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {achievements.map((item) => (
            <div
              key={item.id}
              className={`p-space-md rounded-xl border flex items-center gap-space-md transition-all ${
                item.unlocked
                  ? "bg-secondary-container/20 border-secondary/40 text-on-surface shadow-sm"
                  : "bg-surface-container-low/50 border-surface-container-highest opacity-60"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-[24px] shrink-0 ${
                  item.unlocked
                    ? "bg-secondary text-on-secondary shadow-md"
                    : "bg-surface-container-high text-on-surface-variant"
                }`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
              </div>

              <div className="flex flex-col min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-headline-sm text-body-md font-bold truncate">
                    {item.title}
                  </span>
                  {item.unlocked && (
                    <span className="px-space-xs py-0.2 bg-secondary text-on-secondary rounded-full font-label-xs text-[9px] font-bold shrink-0">
                      UNLOCKED
                    </span>
                  )}
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
                  {item.description}
                </p>
                {!item.unlocked && (
                  <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden mt-2">
                    <div
                      style={{ width: `${item.progress}%` }}
                      className="bg-primary h-full rounded-full transition-all"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
