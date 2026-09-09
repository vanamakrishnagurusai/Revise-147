import { formatDate, safeResourceURL } from "../utils/schedule";

export default function RevisionList({ sessions, onToggle, onEdit, onDelete, onStartDrill, onReschedule }) {
  const today = new Date().toISOString().slice(0, 10);

  if (!sessions.length) {
    return (
      <div className="p-space-xl bg-surface-container-lowest border border-dashed border-surface-container-highest rounded-2xl flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-secondary-container/40 flex items-center justify-center text-secondary mb-space-xs">
          <span className="material-symbols-outlined text-[24px]">task_alt</span>
        </div>
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Queue is clear!</h3>
        <p className="font-body-md text-on-surface-variant mt-1">
          No pending revisions in this queue. Excellent progress maintaining recall!
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-space-xs">
      {sessions.map((session) => {
        const overdue = !session.done && session.date < today;
        const resource = safeResourceURL(session.topic.resource);

        return (
          <article
            key={`${session.topic.id}-${session.day}-${session.id || session.date}`}
            className={`p-space-sm sm:p-space-md rounded-xl border transition-all flex items-center justify-between gap-space-md group ${
              session.done
                ? "bg-surface-container-low/50 border-surface-container-highest opacity-75"
                : overdue
                ? "bg-tertiary-fixed/20 border-tertiary-container/40 shadow-sm"
                : "bg-surface-container-lowest border-surface-container-highest hover:shadow-sm"
            }`}
          >
            {/* Completion Toggle */}
            <div className="flex items-center gap-space-sm min-w-0">
              <button
                type="button"
                onClick={() => onToggle(session)}
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all ${
                  session.done
                    ? "bg-secondary text-on-secondary shadow-sm"
                    : "bg-surface-container-high text-on-surface-variant hover:bg-primary-fixed hover:text-primary"
                }`}
                title={session.done ? "Mark incomplete" : "Mark completed"}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {session.done ? "check" : "radio_button_unchecked"}
                </span>
              </button>

              {/* Topic Copy */}
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-space-xs">
                  <span className="font-headline-sm text-body-md font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                    {session.topic.name}
                  </span>
                  <span className="px-space-xs py-space-2xs bg-primary-fixed/60 text-on-primary-fixed-variant rounded-full text-label-xs font-semibold shrink-0">
                    {session.topic.subject}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-space-xs font-label-xs text-label-xs text-on-surface-variant mt-0.5">
                  <span className="font-semibold text-primary font-mono">{session.label}</span>
                  <span>•</span>
                  <span className={overdue ? "text-tertiary font-semibold" : ""}>
                    Due: {session.date === today ? "Today" : formatDate(session.date)}
                  </span>
                  {resource && (
                    <>
                      <span>•</span>
                      <a
                        href={resource}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline flex items-center gap-0.5 truncate max-w-[180px]"
                      >
                        <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                        <span className="truncate">Resource</span>
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Side Controls */}
            <div className="flex items-center gap-space-xs shrink-0">
              {!session.done && onStartDrill && (
                <button
                  type="button"
                  onClick={() => onStartDrill(session)}
                  className="h-8 px-space-sm bg-primary text-on-primary rounded-lg font-body-sm text-body-sm font-medium hover:bg-primary-container transition-colors flex items-center gap-1 shadow-sm"
                >
                  <span>Drill</span>
                  <span className="material-symbols-outlined text-[14px]">play_arrow</span>
                </button>
              )}

              {!session.done && onReschedule && (
                <button
                  type="button"
                  onClick={() => onReschedule(session)}
                  className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                  title="Reschedule Revision"
                >
                  <span className="material-symbols-outlined text-[18px]">event_repeat</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onEdit(session.topic)}
                className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                title="Edit Topic"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete(session.topic)}
                className="p-1 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-colors"
                title="Delete Topic"
              >
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
