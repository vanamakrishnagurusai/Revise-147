export default function TopicDetailModal({
  topic,
  sessions = [],
  onClose,
  onEdit,
  onStartDrill
}) {
  if (!topic) return null;

  const topicSessions = sessions.filter((s) => s.topic.id === topic.id);
  const dueSession = topicSessions.find((s) => !s.done);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-surface-container-lowest border border-surface-container-highest rounded-2xl shadow-2xl overflow-hidden p-space-xl flex flex-col gap-space-lg max-h-[90vh] overflow-y-auto">
        {/* Modal Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Topic Header Info */}
        <div className="flex flex-col gap-space-xs pr-8">
          <div className="flex items-center gap-space-xs">
            <span className="px-space-xs py-space-2xs rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-xs text-label-xs font-semibold">
              {topic.subject}
            </span>
            <span className="font-label-xs text-label-xs text-outline uppercase font-semibold">
              Difficulty: {topic.difficulty || "Medium"}
            </span>
          </div>

          <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {topic.name}
          </h2>

          <div className="flex flex-wrap items-center gap-space-md text-body-sm text-on-surface-variant mt-1">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">calendar_today</span>
              Learned: {topic.learned || "Recent"}
            </span>
            {topic.resource && (
              <a
                href={topic.resource.startsWith("http") ? topic.resource : `https://${topic.resource}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline flex items-center gap-1 truncate"
              >
                <span className="material-symbols-outlined text-[16px]">link</span>
                <span className="truncate">{topic.resource}</span>
              </a>
            )}
          </div>
        </div>

        {/* 1-4-7 Spaced Repetition Timeline Progression */}
        <div className="bg-surface-container-low p-space-md rounded-xl border border-surface-container-highest flex flex-col gap-space-sm">
          <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">
            1-4-7 Spaced Repetition Schedule Timeline
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm pt-space-xs">
            {(topic.schedule || [1, 4, 7, 14]).map((day, idx) => {
              const session = topicSessions.find((s) => s.day === day);
              const isDone = session?.done;
              const isDue = session && !session.done;

              return (
                <div
                  key={day}
                  className={`p-space-sm rounded-xl border flex flex-col gap-1 transition-all ${
                    isDone
                      ? "bg-secondary-container/20 border-secondary/40 text-on-secondary-container"
                      : isDue
                      ? "bg-primary-fixed/40 border-primary text-primary"
                      : "bg-surface-container-lowest border-surface-container-highest text-on-surface-variant"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label-xs text-label-xs font-bold font-mono">
                      Day {day}
                    </span>
                    <span className="material-symbols-outlined text-[16px]">
                      {isDone ? "check_circle" : isDue ? "alarm" : "hourglass_empty"}
                    </span>
                  </div>
                  <span className="font-body-sm text-body-sm font-semibold">
                    {isDone ? "Completed" : isDue ? "Due Now" : `Interval ${idx + 1}`}
                  </span>
                  {session?.date && (
                    <span className="font-label-xs text-label-xs text-outline font-mono">
                      {session.date}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Revision Log History */}
        <div className="flex flex-col gap-space-xs">
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
            Revision History ({topicSessions.length})
          </h3>

          <div className="bg-surface-container-lowest border border-surface-container-highest rounded-xl overflow-hidden divide-y divide-surface-container-highest">
            {topicSessions.length === 0 ? (
              <div className="p-space-md text-center text-body-sm text-on-surface-variant">
                No revisions scheduled yet.
              </div>
            ) : (
              topicSessions.map((session) => (
                <div
                  key={session.id}
                  className="p-space-sm flex items-center justify-between text-body-sm"
                >
                  <div className="flex items-center gap-space-sm">
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        session.done ? "text-secondary" : "text-primary"
                      }`}
                    >
                      {session.done ? "task_alt" : "radio_button_unchecked"}
                    </span>
                    <span className="font-medium text-on-surface">{session.label}</span>
                  </div>
                  <div className="flex items-center gap-space-md text-on-surface-variant text-label-xs font-mono">
                    <span>Due: {session.date}</span>
                    <span
                      className={`px-space-xs py-0.5 rounded font-semibold ${
                        session.done
                          ? "bg-secondary-container/40 text-on-secondary-container"
                          : "bg-surface-container-high text-on-surface-variant"
                      }`}
                    >
                      {session.done ? "Done" : "Pending"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="pt-space-sm border-t border-surface-container-highest flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(topic);
            }}
            className="px-space-md h-9 bg-surface-container-low hover:bg-surface-container-high text-on-surface rounded-lg font-body-sm text-body-sm font-medium transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Edit Topic
          </button>

          {dueSession && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartDrill(dueSession);
              }}
              className="px-space-lg h-9 bg-primary hover:bg-primary-container text-on-primary rounded-lg font-body-sm text-body-sm font-medium transition-colors flex items-center gap-space-xs shadow-md"
            >
              <span>Start Active Recall Drill</span>
              <span className="material-symbols-outlined text-[18px]">play_arrow</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
