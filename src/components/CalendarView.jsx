import { useState, useMemo } from "react";
import { formatDate, localDate } from "../utils/schedule";

export default function CalendarView({ sessions = [], onDate }) {
  const [month, setMonth] = useState(new Date());

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startDay = new Date(year, monthIndex, 1).getDay();

  const formattedMonthLabel = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(month);
  }, [month]);

  const todayStr = localDate();

  const upcomingSessions = useMemo(() => {
    return sessions
      .filter((s) => !s.done && s.date >= todayStr)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 8);
  }, [sessions, todayStr]);

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">
            Spaced Repetition Schedule
          </span>
          <h1 className="font-headline-xl text-3xl font-bold text-on-surface tracking-tight mt-0.5">
            {formattedMonthLabel}
          </h1>
        </div>

        {/* Month Navigation Actions */}
        <div className="flex items-center gap-space-xs">
          <button
            type="button"
            onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
            className="p-space-xs rounded-lg border border-surface-container-highest bg-surface-container-lowest hover:bg-surface-container text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={() => setMonth(new Date())}
            className="px-space-md h-8 bg-primary-fixed text-on-primary-fixed-variant rounded-lg font-body-sm font-semibold hover:bg-primary hover:text-on-primary transition-colors text-body-sm"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
            className="p-space-xs rounded-lg border border-surface-container-highest bg-surface-container-lowest hover:bg-surface-container text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Main Grid & Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Calendar Grid (Left 8 Cols) */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm">
          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center font-label-xs text-label-xs text-outline uppercase font-semibold pb-space-sm mb-space-sm border-b border-surface-container-highest">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-space-xs">
            {Array.from({ length: startDay + daysInMonth }, (_, idx) => {
              if (idx < startDay) {
                return <div key={`blank-${idx}`} className="h-20 opacity-0" />;
              }

              const dayNum = idx - startDay + 1;
              const dateStr = `${prefix}-${String(dayNum).padStart(2, "0")}`;
              const daySessions = sessions.filter((s) => s.date === dateStr);
              const isToday = dateStr === todayStr;
              const hasDue = daySessions.some((s) => !s.done);

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => onDate(dateStr)}
                  className={`h-20 p-space-xs rounded-xl border flex flex-col justify-between text-left transition-all relative overflow-hidden group ${
                    isToday
                      ? "bg-primary-fixed/40 border-primary shadow-sm"
                      : daySessions.length > 0
                      ? "bg-surface-container-low border-surface-container-highest hover:bg-surface-container-high"
                      : "bg-surface-container-lowest border-surface-container-highest/60 hover:border-outline-variant"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-label-xs text-label-xs font-bold font-mono ${
                        isToday ? "text-primary font-extrabold" : "text-on-surface"
                      }`}
                    >
                      {dayNum}
                    </span>
                    {daySessions.length > 0 && (
                      <span
                        className={`px-1.5 py-0.2 rounded-full font-label-xs text-[10px] font-bold ${
                          hasDue
                            ? "bg-primary text-on-primary"
                            : "bg-secondary-container/40 text-on-secondary-container"
                        }`}
                      >
                        {daySessions.length}
                      </span>
                    )}
                  </div>

                  {/* Indicators / Heat Dots */}
                  {daySessions.length > 0 && (
                    <div className="flex items-center gap-1 overflow-hidden">
                      {daySessions.slice(0, 3).map((s, i) => (
                        <span
                          key={i}
                          className={`w-2 h-2 rounded-full ${
                            s.done ? "bg-secondary" : "bg-primary"
                          }`}
                        />
                      ))}
                      {daySessions.length > 3 && (
                        <span className="font-label-xs text-[9px] text-outline font-mono">
                          +{daySessions.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Timeline / Upcoming Sessions Sidebar (Right 4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-space-md">
          <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-highest">
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Upcoming Timeline
              </h3>
              <span className="font-label-xs text-label-xs text-outline font-mono">
                {upcomingSessions.length} sessions
              </span>
            </div>

            <div className="flex flex-col gap-space-xs">
              {upcomingSessions.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant text-center py-space-md">
                  No upcoming revisions scheduled.
                </p>
              ) : (
                upcomingSessions.map((session) => (
                  <button
                    key={`${session.topic.id}-${session.day}`}
                    type="button"
                    onClick={() => onDate(session.date)}
                    className="p-space-sm bg-surface-container-low hover:bg-surface-container-high rounded-xl border border-surface-container-highest transition-all flex items-center justify-between text-left group"
                  >
                    <div className="flex items-center gap-space-sm min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-primary-fixed flex flex-col items-center justify-center text-primary shrink-0 font-mono">
                        <span className="font-bold text-body-sm leading-none">
                          {new Date(`${session.date}T12:00:00`).getDate()}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-body-sm font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                          {session.topic.name}
                        </span>
                        <span className="font-label-xs text-label-xs text-on-surface-variant font-mono">
                          {session.label} • {formatDate(session.date)}
                        </span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                      chevron_right
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
