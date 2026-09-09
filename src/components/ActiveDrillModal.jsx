import { useState, useEffect } from "react";

export default function ActiveDrillModal({ session, onClose, onComplete }) {
  const [seconds, setSeconds] = useState(0);
  const [notes, setNotes] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Live timer tick
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSec) => {
    const m = Math.floor(totalSec / 60)
      .toString()
      .padStart(2, "0");
    const s = (totalSec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleFinishDrill = async (recallRating) => {
    setSubmitting(true);
    try {
      await onComplete(session, recallRating, notes);
      onClose();
    } catch {
      setSubmitting(false);
    }
  };

  if (!session) return null;

  const { topic } = session;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-lg animate-fade-in">
      <div className="relative w-full max-w-2xl bg-surface-container-lowest border border-surface-container-highest rounded-2xl shadow-2xl overflow-hidden p-space-xl flex flex-col gap-space-lg">
        {/* Top Header & Live Timer */}
        <div className="flex items-center justify-between pb-space-sm border-b border-surface-container-highest">
          <div className="flex items-center gap-space-sm">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
            <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-bold">
              Cognitive Focus Study Session
            </span>
          </div>

          <div className="flex items-center gap-space-md">
            <div className="flex items-center gap-1.5 px-space-md py-1 bg-surface-container-high rounded-full font-mono text-headline-sm font-bold text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-primary">timer</span>
              <span>{formatTimer(seconds)}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Active Recall Topic Prompt Card */}
        <div className="flex flex-col gap-space-md bg-surface p-space-lg rounded-xl border border-surface-container-highest shadow-sm">
          <div className="flex items-center justify-between">
            <span className="px-space-xs py-space-2xs rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-xs text-label-xs font-semibold">
              {topic.subject || "General"}
            </span>
            <span className="px-space-xs py-space-2xs bg-secondary-container/40 text-on-secondary-container rounded-full font-label-xs text-label-xs font-semibold font-mono">
              {session.label || "Revision Drill"}
            </span>
          </div>

          <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {topic.name}
          </h2>

          {/* Prompt Question */}
          <div className="p-space-md bg-surface-container-lowest rounded-xl border border-surface-container-highest">
            <p className="font-body-md text-on-surface-variant font-medium">
              💡 <strong className="text-on-surface">Active Recall Prompt:</strong> Explain the key mechanisms, invariants, edge cases, and time/space complexity without looking at external notes.
            </p>
          </div>

          {/* Resource Reference */}
          {topic.resource && (
            <div className="flex items-center justify-between pt-space-xs text-body-sm">
              <span className="text-on-surface-variant">Linked Resource:</span>
              <a
                href={topic.resource.startsWith("http") ? topic.resource : `https://${topic.resource}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline flex items-center gap-1 font-medium truncate max-w-xs"
              >
                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                <span className="truncate">{topic.resource}</span>
              </a>
            </div>
          )}

          {/* Reveal / Drill Notes */}
          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="w-full h-10 bg-surface-container-high hover:bg-surface-variant text-on-surface font-body-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-space-xs"
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              Reveal Self-Assessment & Rating
            </button>
          ) : (
            <div className="flex flex-col gap-space-xs pt-space-xs border-t border-surface-container-highest animate-fade-in">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Session Recall Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write any key insights, missing edge cases, or key formulas to remember..."
                rows={3}
                className="w-full p-space-sm bg-surface-container-lowest border border-surface-container-highest rounded-xl text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary transition-all resize-none"
              />
            </div>
          )}
        </div>

        {/* Self-Assessment Rating Buttons */}
        {revealed && (
          <div className="flex flex-col gap-space-xs animate-fade-in">
            <span className="font-label-xs text-label-xs uppercase tracking-wider text-center text-on-surface-variant font-semibold">
              How difficult was memory retrieval?
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleFinishDrill("Again")}
                className="h-11 p-space-xs bg-error-container/40 hover:bg-error-container text-on-error-container border border-error/20 rounded-xl font-body-sm font-semibold flex flex-col items-center justify-center transition-all disabled:opacity-50"
              >
                <span>Again</span>
                <span className="font-label-xs text-label-xs opacity-75">Full Decay</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleFinishDrill("Hard")}
                className="h-11 p-space-xs bg-tertiary-fixed hover:bg-tertiary-container text-on-tertiary-fixed-variant hover:text-on-tertiary rounded-xl font-body-sm font-semibold flex flex-col items-center justify-center transition-all disabled:opacity-50"
              >
                <span>Hard</span>
                <span className="font-label-xs text-label-xs opacity-75">Slow Recall</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleFinishDrill("Good")}
                className="h-11 p-space-xs bg-primary-fixed hover:bg-primary text-on-primary-fixed-variant hover:text-on-primary rounded-xl font-body-sm font-semibold flex flex-col items-center justify-center transition-all disabled:opacity-50"
              >
                <span>Good</span>
                <span className="font-label-xs text-label-xs opacity-75">Normal Interval</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleFinishDrill("Easy")}
                className="h-11 p-space-xs bg-secondary-container hover:bg-secondary text-on-secondary-container hover:text-on-secondary rounded-xl font-body-sm font-semibold flex flex-col items-center justify-center transition-all disabled:opacity-50"
              >
                <span>Easy</span>
                <span className="font-label-xs text-label-xs opacity-75">Mastered</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
