import { useMemo } from "react";
import RevisionList from "./RevisionList";
import TaskBoard from "./TaskBoard";

export default function DashboardView({
  user,
  topics,
  allSessions,
  today,
  onToggleRevision,
  onEditTopic,
  onDeleteTopic,
  onAddTopic,
  onAddTask,
  onStartDrill,
  onRescheduleRevision,
  setView
}) {
  const userName = user?.name || "Alex";

  const formattedDate = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }).format(new Date());
  }, []);

  // Filter due sessions for today
  const dueSessions = useMemo(() => {
    return allSessions.filter((session) => !session.done && session.date <= today);
  }, [allSessions, today]);

  const completedCount = useMemo(() => {
    return allSessions.filter((session) => session.done).length;
  }, [allSessions]);

  const retentionPercentage = useMemo(() => {
    if (!allSessions.length) return 100;
    return Math.round((completedCount / allSessions.length) * 100);
  }, [completedCount, allSessions]);

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      {/* 1. Header Greeting & Global Fast-Actions */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-space-md pt-space-xs">
        <div className="flex flex-col gap-space-2xs">
          <h1 className="font-headline-xl text-3xl sm:text-headline-xl text-primary font-bold tracking-tight">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {userName}{" "}
            <span className="inline-block transform hover:rotate-12 transition-transform cursor-default select-none">
              👋
            </span>
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Here's what needs your attention today.{" "}
            <span className="text-on-surface font-medium">{formattedDate}</span>
          </p>
        </div>

        <div className="flex items-center gap-space-sm self-start md:self-auto">
          <button
            type="button"
            onClick={onAddTask}
            className="group h-9 px-space-md bg-surface-container-high hover:bg-surface-variant text-on-surface rounded-lg shadow-sm transition-all flex items-center gap-space-xs font-body-sm text-body-sm font-medium"
          >
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-on-surface transition-colors">
              add_task
            </span>
            <span>+ Add Task</span>
          </button>
          <button
            type="button"
            onClick={onAddTopic}
            className="h-9 px-space-md bg-primary hover:bg-primary-container text-on-primary rounded-lg shadow-sm transition-all flex items-center gap-space-xs font-body-sm text-body-sm font-medium"
          >
            <span className="material-symbols-outlined text-[18px]">bookmark_add</span>
            <span>+ Add Topic</span>
          </button>
        </div>
      </section>

      {/* 2. Combined Top Summary Bar (Dual Paradigm Bridge) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        {/* Repetition Module (Saturated Indigo Treatment) */}
        <div className="relative overflow-hidden bg-surface-container-lowest p-space-md rounded-xl border border-surface-container-highest shadow-sm flex items-center justify-between">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary-container"></div>
          <div className="flex items-center gap-space-md pl-space-xs">
            <div className="w-11 h-11 rounded-lg bg-primary-fixed flex items-center justify-center text-primary shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-[24px]">menu_book</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-space-xs">
                <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">
                  Spaced Repetition Queue
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
              </div>
              <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                {dueSessions.length} {dueSessions.length === 1 ? "revision" : "revisions"} due today
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (dueSessions.length > 0) {
                onStartDrill(dueSessions[0]);
              } else {
                setView("all");
              }
            }}
            className="h-9 px-space-md bg-primary-container hover:bg-primary text-on-primary rounded-lg shadow-sm transition-all flex items-center gap-space-xs font-body-sm text-body-sm font-medium"
          >
            <span>{dueSessions.length > 0 ? "Start Revision Drill" : "View All Topics"}</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>

        {/* Execution Module (Structured Slate Treatment) */}
        <div className="relative overflow-hidden bg-surface-container-lowest p-space-md rounded-xl border border-surface-container-highest shadow-sm flex items-center justify-between">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary"></div>
          <div className="flex items-center gap-space-md pl-space-xs">
            <div className="w-11 h-11 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary shrink-0">
              <span className="material-symbols-outlined text-[24px]">task_alt</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Execution Backlog
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                Daily Task Backlog
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setView("tasks")}
            className="h-9 px-space-md bg-surface-container-low hover:bg-surface-container-high text-on-surface rounded-lg shadow-sm transition-all flex items-center gap-space-xs font-body-sm text-body-sm font-medium"
          >
            <span>View Tasks</span>
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">checklist</span>
          </button>
        </div>
      </section>

      {/* 3. Dashboard KPI Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        {/* Stat 1: Topics Mastered */}
        <div className="bg-surface-container-lowest p-space-md rounded-xl border border-surface-container-highest shadow-sm flex flex-col justify-between gap-space-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-medium">Topics Mastered</span>
            <span className="material-symbols-outlined text-[20px] text-primary">psychology</span>
          </div>
          <div className="flex items-baseline justify-between mt-space-xs">
            <span className="font-headline-xl text-headline-xl font-bold text-on-surface">{topics.length}</span>
            <div className="flex items-center gap-0.5 px-space-xs py-space-2xs rounded bg-secondary-container/40 text-on-secondary-container font-label-xs text-label-xs font-semibold">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              <span>1-4-7 active</span>
            </div>
          </div>
          <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[78%] rounded-full"></div>
          </div>
        </div>

        {/* Stat 2: Revisions Logged */}
        <div className="bg-surface-container-lowest p-space-md rounded-xl border border-surface-container-highest shadow-sm flex flex-col justify-between gap-space-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-medium">Revisions Logged</span>
            <span className="material-symbols-outlined text-[20px] text-on-surface-variant">history_edu</span>
          </div>
          <div className="flex items-center justify-between mt-space-xs">
            <span className="font-headline-xl text-headline-xl font-bold text-on-surface">{allSessions.length}</span>
            <div className="relative w-10 h-10 flex items-center justify-center">
              <svg className="w-10 h-10 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                ></path>
                <path
                  className="text-primary-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${retentionPercentage}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                ></path>
              </svg>
              <span className="absolute font-label-xs text-label-xs font-bold text-on-surface">
                {retentionPercentage}%
              </span>
            </div>
          </div>
          <span className="font-label-xs text-label-xs text-outline">Overall completion rate</span>
        </div>

        {/* Stat 3: Active Recall Rate */}
        <div className="bg-surface-container-lowest p-space-md rounded-xl border border-surface-container-highest shadow-sm flex flex-col justify-between gap-space-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-medium">Active Recall Rate</span>
            <span className="material-symbols-outlined text-[20px] text-secondary">bolt</span>
          </div>
          <div className="flex items-baseline justify-between mt-space-xs">
            <span className="font-headline-xl text-headline-xl font-bold text-on-surface">94.2%</span>
            <div className="flex items-center gap-0.5 px-space-xs py-space-2xs rounded bg-secondary-container/40 text-on-secondary-container font-label-xs text-label-xs font-semibold">
              <span className="material-symbols-outlined text-[14px]">check</span>
              <span>Optimal</span>
            </div>
          </div>
          <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden">
            <div className="bg-secondary h-full w-[94%] rounded-full"></div>
          </div>
        </div>

        {/* Stat 4: System Velocity */}
        <div className="bg-surface-container-lowest p-space-md rounded-xl border border-surface-container-highest shadow-sm flex flex-col justify-between gap-space-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-medium">Completed</span>
            <span className="material-symbols-outlined text-[20px] text-tertiary">task_alt</span>
          </div>
          <div className="flex items-baseline justify-between mt-space-xs">
            <span className="font-headline-xl text-headline-xl font-bold text-on-surface">{completedCount}</span>
            <span className="font-label-xs text-label-xs text-on-surface-variant font-medium">Sessions done</span>
          </div>
          <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden">
            <div className="bg-tertiary h-full w-[65%] rounded-full"></div>
          </div>
        </div>
      </section>

      {/* 4. Today's Revision Queue & Task Execution List */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Revision Queue (Left 8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-space-md">
          <div className="bg-surface-container-lowest p-space-md rounded-xl border border-surface-container-highest shadow-sm">
            <div className="flex items-center justify-between pb-space-sm border-b border-surface-container-highest mb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[20px]">calendar_today</span>
                <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                  Today's Revision Queue
                </h2>
                <span className="px-space-xs py-space-2xs bg-primary-fixed text-on-primary-fixed-variant rounded-full text-label-xs font-semibold">
                  {dueSessions.length} due
                </span>
              </div>
              <button
                type="button"
                onClick={() => setView("all")}
                className="text-body-sm font-medium text-primary hover:underline flex items-center gap-0.5"
              >
                <span>View all topics</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>

            <RevisionList
              sessions={dueSessions}
              onToggle={onToggleRevision}
              onEdit={onEditTopic}
              onDelete={onDeleteTopic}
              onStartDrill={onStartDrill}
              onReschedule={onRescheduleRevision}
            />
          </div>
        </div>

        {/* Task Backlog (Right 4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-space-md">
          <TaskBoard today={today} onlyToday />
        </div>
      </section>
    </div>
  );
}
