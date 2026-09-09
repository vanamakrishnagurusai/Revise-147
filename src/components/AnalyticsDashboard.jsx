import { useEffect, useState } from "react";
import { getAnalytics } from "../services/api";

const ranges = [
  ["today", "Today"],
  ["7d", "Last 7 days"],
  ["30d", "Last 30 days"],
  ["3m", "Last 3 months"],
  ["year", "This year"],
  ["all", "All time"],
  ["custom", "Custom range"]
];

function percent(value) {
  return `${Math.max(0, Math.min(100, value || 0))}%`;
}

function formatDay(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-US", { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00`));
}

export default function AnalyticsDashboard() {
  const [range, setRange] = useState("7d");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (range === "custom" && (!from || !to)) return;
    let active = true;
    setError("");
    getAnalytics(range, range === "custom" ? from : "", range === "custom" ? to : "")
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setError("Unable to load analytics right now.");
      });
    return () => {
      active = false;
    };
  }, [range, from, to]);

  const overview = data?.overview || { topics: 0, revisions: 0, completed: 0, completionRate: 0, backlog: 0, currentStreak: 0 };
  const activity = data?.activity || [];
  const subjects = data?.subjects || [];
  const difficulty = data?.difficulty || [];
  const backlog = data?.backlog || { today: 0, oneToTwoDays: 0, threeToSevenDays: 0, overSevenDays: 0, total: 0 };
  const maxActivity = Math.max(...activity.map((item) => Math.max(item.topics, item.completed)), 1);

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">
            Execution & Recall Signals
          </span>
          <h1 className="font-headline-xl text-3xl font-bold text-on-surface tracking-tight mt-0.5">
            Analytics Dashboard
          </h1>
        </div>

        {/* Date Range Selector */}
        <div className="flex flex-wrap items-center gap-space-xs">
          <div className="bg-surface-container-low p-1 rounded-xl border border-surface-container-highest flex items-center">
            <span className="font-label-xs text-label-xs text-outline px-space-xs font-semibold">Range:</span>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="bg-transparent border-none text-body-sm font-medium text-on-surface focus:outline-none pr-space-md"
            >
              {ranges.map(([val, label]) => (
                <option key={val} value={val} className="bg-surface text-on-surface">
                  {label}
                </option>
              ))}
            </select>
          </div>

          {range === "custom" && (
            <div className="flex items-center gap-space-xs">
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="h-8 px-space-xs bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              />
              <span className="text-outline font-label-xs">to</span>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="h-8 px-space-xs bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              />
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-space-md bg-error-container/30 border border-error/20 rounded-xl text-error font-body-sm">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-md shadow-sm flex flex-col justify-between">
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
            Topics Mastered
          </span>
          <span className="font-headline-xl text-headline-xl font-bold text-primary my-space-xs">
            {overview.topics}
          </span>
          <span className="font-label-xs text-label-xs text-on-surface-variant">In selected date range</span>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-md shadow-sm flex flex-col justify-between">
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
            Scheduled Revisions
          </span>
          <span className="font-headline-xl text-headline-xl font-bold text-on-surface my-space-xs">
            {overview.revisions}
          </span>
          <span className="font-label-xs text-label-xs text-secondary font-semibold">
            {overview.completed} completed
          </span>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-md shadow-sm flex flex-col justify-between">
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
            Completion Rate
          </span>
          <span className="font-headline-xl text-headline-xl font-bold text-on-surface my-space-xs">
            {overview.completionRate}%
          </span>
          <span className="font-label-xs text-label-xs text-on-surface-variant">Completed vs scheduled</span>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-md shadow-sm flex flex-col justify-between">
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
            Active Revision Streak
          </span>
          <span className="font-headline-xl text-headline-xl font-bold text-tertiary my-space-xs flex items-center gap-1">
            🔥 {overview.currentStreak} <span className="text-body-md font-medium text-on-surface-variant">days</span>
          </span>
          <span className="font-label-xs text-label-xs text-on-surface-variant">{overview.backlog} pending backlog</span>
        </div>
      </div>

      {/* Main Grid: Learning Activity & Subject Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Activity Chart (Left 7 Cols) */}
        <div className="lg:col-span-7 bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between pb-space-sm border-b border-surface-container-highest mb-space-md">
            <div>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Learning Activity</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Topics learned vs revisions completed
              </p>
            </div>
            <span className="font-label-xs text-label-xs text-outline font-mono">
              {data?.range ? `${formatDay(data.range.start)} - ${formatDay(data.range.end)}` : ""}
            </span>
          </div>

          <div className="h-52 flex items-end justify-between gap-space-xs pt-space-md">
            {activity.map((item) => (
              <div key={item.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full max-w-[36px] flex items-end gap-1 bg-surface-container-low rounded-t-lg p-0.5 h-full">
                  <div
                    title={`${item.topics} topics`}
                    style={{ height: percent((item.topics / maxActivity) * 100) }}
                    className="flex-1 bg-secondary rounded-t transition-all min-h-[3px]"
                  />
                  <div
                    title={`${item.completed} completed`}
                    style={{ height: percent((item.completed / maxActivity) * 100) }}
                    className="flex-1 bg-primary rounded-t transition-all min-h-[3px]"
                  />
                </div>
                <span className="font-label-xs text-[10px] text-outline font-mono uppercase">
                  {new Intl.DateTimeFormat("en-US", { weekday: "narrow" }).format(new Date(`${item.date}T12:00:00`))}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-space-md pt-space-md border-t border-surface-container-highest mt-space-md text-label-xs font-label-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-secondary inline-block"></span>
              <span className="text-on-surface-variant font-medium">Topics Added</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-primary inline-block"></span>
              <span className="text-on-surface-variant font-medium">Revisions Completed</span>
            </div>
          </div>
        </div>

        {/* Subject Performance (Right 5 Cols) */}
        <div className="lg:col-span-5 bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
          <div className="pb-space-xs border-b border-surface-container-highest">
            <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Subject Performance</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Completion rate by taxonomy</p>
          </div>

          <div className="flex flex-col gap-space-md">
            {subjects.length ? (
              subjects.map((item) => (
                <div key={item.subject} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-body-sm font-medium">
                    <span className="text-on-surface font-semibold">{item.subject}</span>
                    <span className="text-primary font-mono font-bold">{item.completionRate}%</span>
                  </div>
                  <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: percent(item.completionRate) }}
                      className="bg-primary h-full rounded-full transition-all"
                    />
                  </div>
                  <span className="font-label-xs text-[10px] text-outline font-mono">
                    {item.topics} topics • {item.revisions} revisions
                  </span>
                </div>
              ))
            ) : (
              <p className="font-body-sm text-on-surface-variant text-center py-space-md">
                No subject data available.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
