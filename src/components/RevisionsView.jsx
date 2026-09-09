import { useState, useMemo } from "react";
import RevisionList from "./RevisionList";
import { formatDate } from "../utils/schedule";

export default function RevisionsView({
  allSessions = [],
  today,
  onToggleRevision,
  onEditTopic,
  onDeleteTopic,
  onStartDrill,
  onRescheduleRevision
}) {
  const [tab, setTab] = useState("today"); // "today", "overdue", "upcoming", "completed", "all"
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [sort, setSort] = useState("ascending");
  const [rescheduleSession, setRescheduleSession] = useState(null);
  const [newDueDate, setNewDueDate] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");

  const categories = ["All", "DSA", "OS", "DBMS", "CN", "Aptitude", "Other"];

  // Metrics
  const dueTodayCount = useMemo(() => {
    return allSessions.filter((s) => !s.done && s.date === today).length;
  }, [allSessions, today]);

  const overdueCount = useMemo(() => {
    return allSessions.filter((s) => !s.done && s.date < today).length;
  }, [allSessions, today]);

  const upcomingCount = useMemo(() => {
    return allSessions.filter((s) => !s.done && s.date > today).length;
  }, [allSessions, today]);

  const completedCount = useMemo(() => {
    return allSessions.filter((s) => s.done).length;
  }, [allSessions]);

  // Filtered & sorted sessions
  const visibleSessions = useMemo(() => {
    return allSessions
      .filter((session) => {
        const isOverdue = !session.done && session.date < today;

        if (tab === "today" && (session.done || session.date > today)) return false;
        if (tab === "overdue" && (!isOverdue || session.done)) return false;
        if (tab === "upcoming" && (session.done || session.date <= today)) return false;
        if (tab === "completed" && !session.done) return false;

        const matchSubject = !subject || subject === "All" || session.topic.subject === subject;
        const searchable = `${session.topic.name} ${session.topic.subject} ${session.label} ${
          session.topic.resource || ""
        }`.toLowerCase();
        const matchSearch = !search || searchable.includes(search.toLowerCase());

        return matchSubject && matchSearch;
      })
      .sort((a, b) => {
        if (sort === "ascending") return a.date.localeCompare(b.date);
        if (sort === "descending") return b.date.localeCompare(a.date);
        return a.topic.name.localeCompare(b.topic.name);
      });
  }, [allSessions, tab, today, subject, search, sort]);

  const handleOpenReschedule = (session) => {
    setRescheduleSession(session);
    setNewDueDate(session.date);
    setRescheduleReason("");
  };

  const handleSaveReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleSession || !newDueDate) return;
    try {
      await onRescheduleRevision(rescheduleSession, newDueDate, rescheduleReason);
      setRescheduleSession(null);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      {/* Workspace Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-base pb-space-md">
        <div className="flex flex-col gap-space-2xs">
          <div className="flex items-center gap-space-sm">
            <h1 className="font-headline-xl text-3xl sm:text-headline-xl text-on-surface font-bold tracking-tight">
              Revisions Workspace
            </h1>
            <span className="inline-flex items-center px-space-sm py-space-2xs bg-primary-fixed text-on-primary-fixed-variant rounded-full font-label-sm text-label-sm font-semibold">
              {dueTodayCount + overdueCount} action required
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Dedicated spaced repetition queue for active recall drills, interval schedules, and memory retention.
          </p>
        </div>

        {/* Start Drill Quick Button */}
        {dueTodayCount + overdueCount > 0 && (
          <button
            type="button"
            onClick={() => {
              const firstDue = allSessions.find((s) => !s.done && s.date <= today);
              if (firstDue) onStartDrill(firstDue);
            }}
            className="h-10 px-space-lg bg-primary hover:bg-primary-container text-on-primary font-body-md font-medium rounded-xl shadow-md transition-all flex items-center gap-space-xs shrink-0 self-start lg:self-center"
          >
            <span>Start Active Drill</span>
            <span className="material-symbols-outlined text-[18px]">play_arrow</span>
          </button>
        )}
      </div>

      {/* KPI Metric Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md">
        <div
          onClick={() => setTab("today")}
          className={`p-space-md rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
            tab === "today"
              ? "bg-primary-fixed/40 border-primary shadow-sm"
              : "bg-surface-container-lowest border-surface-container-highest hover:bg-surface-container-low"
          }`}
        >
          <div className="flex flex-col">
            <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">
              Due Today
            </span>
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface mt-0.5">
              {dueTodayCount}
            </span>
            <span className="font-label-xs text-label-xs text-primary font-medium mt-1">
              Active recall window
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[22px]">alarm</span>
          </div>
        </div>

        <div
          onClick={() => setTab("overdue")}
          className={`p-space-md rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
            tab === "overdue"
              ? "bg-tertiary-fixed/60 border-tertiary shadow-sm"
              : "bg-surface-container-lowest border-surface-container-highest hover:bg-surface-container-low"
          }`}
        >
          <div className="flex flex-col">
            <span className="font-label-xs text-label-xs uppercase tracking-wider text-tertiary font-semibold">
              Overdue Backlog
            </span>
            <span className="font-headline-lg text-headline-lg font-bold text-tertiary mt-0.5">
              {overdueCount}
            </span>
            <span className="font-label-xs text-label-xs text-tertiary/80 font-medium mt-1">
              Decay risk
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed-variant">
            <span className="material-symbols-outlined text-[22px]">warning</span>
          </div>
        </div>

        <div
          onClick={() => setTab("upcoming")}
          className={`p-space-md rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
            tab === "upcoming"
              ? "bg-surface-container-high border-outline shadow-sm"
              : "bg-surface-container-lowest border-surface-container-highest hover:bg-surface-container-low"
          }`}
        >
          <div className="flex flex-col">
            <span className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              Upcoming
            </span>
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface mt-0.5">
              {upcomingCount}
            </span>
            <span className="font-label-xs text-label-xs text-on-surface-variant font-medium mt-1">
              Future intervals
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[22px]">calendar_month</span>
          </div>
        </div>

        <div
          onClick={() => setTab("completed")}
          className={`p-space-md rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
            tab === "completed"
              ? "bg-secondary-container/40 border-secondary shadow-sm"
              : "bg-surface-container-lowest border-surface-container-highest hover:bg-surface-container-low"
          }`}
        >
          <div className="flex flex-col">
            <span className="font-label-xs text-label-xs uppercase tracking-wider text-secondary font-semibold">
              Completed History
            </span>
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface mt-0.5">
              {completedCount}
            </span>
            <span className="font-label-xs text-label-xs text-secondary font-medium mt-1">
              Recall verified
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-secondary-container/40 flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[22px]">task_alt</span>
          </div>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md border border-surface-container-highest shadow-sm flex flex-col gap-space-md">
        {/* Top Row: Search & Tab Switcher */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px] pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search revisions by topic name or subject..."
              className="w-full h-9 pl-9 pr-4 bg-surface-container-low rounded-lg text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all border border-surface-container-highest"
            />
          </div>

          {/* View Filter Tabs */}
          <div className="bg-surface-container-high p-0.5 rounded-lg flex items-center gap-0.5 border border-surface-container-highest overflow-x-auto">
            {[
              ["today", `Due Today (${dueTodayCount})`],
              ["overdue", `Overdue (${overdueCount})`],
              ["upcoming", `Upcoming (${upcomingCount})`],
              ["completed", `Completed (${completedCount})`],
              ["all", "All Sessions"]
            ].map(([tKey, label]) => (
              <button
                key={tKey}
                type="button"
                onClick={() => setTab(tKey)}
                className={`px-space-md py-1 rounded-md font-body-sm text-body-sm font-medium whitespace-nowrap transition-all ${
                  tab === tKey
                    ? "bg-surface-container-lowest text-on-surface shadow-sm font-semibold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Row: Category Taxonomy & Sort Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pt-space-xs border-t border-surface-container-highest">
          {/* Category Pills */}
          <div className="flex items-center gap-space-xs overflow-x-auto pb-1 scrollbar-none">
            <span className="font-label-xs text-label-xs text-outline uppercase font-semibold mr-1 shrink-0">
              Category:
            </span>
            {categories.map((cat) => {
              const isActive = subject === cat || (!subject && cat === "All");
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSubject(cat === "All" ? "" : cat)}
                  className={`px-space-sm py-1 rounded-full text-body-sm font-medium shrink-0 transition-colors ${
                    isActive
                      ? "bg-primary text-on-primary font-semibold shadow-sm"
                      : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-space-xs shrink-0 self-end sm:self-center">
            <span className="font-label-xs text-label-xs text-outline uppercase font-semibold">
              Sort:
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-8 px-space-xs bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface focus:outline-none"
            >
              <option value="ascending">Due Date: Earliest First</option>
              <option value="descending">Due Date: Latest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Revisions List Container */}
      <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm">
        <div className="flex items-center justify-between pb-space-sm border-b border-surface-container-highest mb-space-md">
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
            {tab.toUpperCase()} REVISION QUEUE
          </span>
          <span className="font-label-xs text-label-xs font-mono font-bold text-on-surface">
            {visibleSessions.length} sessions listed
          </span>
        </div>

        <RevisionList
          sessions={visibleSessions}
          onToggle={onToggleRevision}
          onEdit={onEditTopic}
          onDelete={onDeleteTopic}
          onStartDrill={onStartDrill}
          onReschedule={handleOpenReschedule}
        />
      </div>

      {/* Reschedule Modal */}
      {rescheduleSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-surface-container-lowest border border-surface-container-highest rounded-2xl shadow-2xl overflow-hidden p-space-xl flex flex-col gap-space-md">
            <button
              type="button"
              onClick={() => setRescheduleSession(null)}
              className="absolute top-4 right-4 p-1 text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <h3 className="font-headline-md text-headline-md font-bold text-on-surface">
              Reschedule Revision
            </h3>
            <p className="font-body-sm text-on-surface-variant">
              Move due date for <strong className="text-on-surface">{rescheduleSession.topic.name}</strong> ({rescheduleSession.label}).
            </p>

            <form onSubmit={handleSaveReschedule} className="flex flex-col gap-space-md">
              <div className="flex flex-col gap-1">
                <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                  New Due Date
                </label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  required
                  className="h-10 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                  Reason for Reschedule (Optional)
                </label>
                <input
                  type="text"
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  placeholder="e.g. Exam preparation conflict, busy day"
                  className="h-10 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface"
                />
              </div>

              <div className="flex items-center justify-end gap-space-xs pt-space-xs border-t border-surface-container-highest">
                <button
                  type="button"
                  onClick={() => setRescheduleSession(null)}
                  className="px-space-md h-9 bg-surface-container-high text-on-surface rounded-xl font-body-sm font-medium hover:bg-surface-variant transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-space-lg h-9 bg-primary text-on-primary rounded-xl font-body-sm font-medium hover:bg-primary-container transition-colors shadow-sm"
                >
                  Save Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
