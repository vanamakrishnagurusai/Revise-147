import { useState } from "react";
import { markAllNotificationsRead, markNotificationRead } from "../services/api";

export default function NotificationCenter({ notifications = [], unread = 0, onRefresh }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const permission = typeof Notification === "undefined" ? "unsupported" : Notification.permission;

  const enableBrowser = async () => {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      await Notification.requestPermission();
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      if (onRefresh) onRefresh();
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    setBusy(true);
    try {
      await markAllNotificationsRead();
      if (onRefresh) onRefresh();
    } catch {
      // ignore
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-space-xs rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
        aria-label="Notifications"
        title="Notifications"
      >
        <span className="material-symbols-outlined text-[20px]">notifications</span>
        {unread > 0 && (
          <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tertiary"></span>
          </span>
        )}
      </button>

      {/* Popover Dropdown Panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-lowest border border-surface-container-highest rounded-2xl shadow-xl z-50 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="p-space-md border-b border-surface-container-highest flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <span className="font-headline-sm text-body-md font-bold text-on-surface">
                Notifications
              </span>
              {unread > 0 && (
                <span className="px-space-xs py-2xs bg-tertiary-fixed text-on-tertiary-fixed-variant rounded-full text-label-xs font-semibold">
                  {unread} unread
                </span>
              )}
            </div>

            {unread > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={handleMarkAllRead}
                className="text-label-xs font-label-xs font-semibold text-primary hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-surface-container-highest">
            {notifications.length === 0 ? (
              <div className="p-space-lg text-center font-body-sm text-on-surface-variant">
                No notifications right now.
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => handleMarkRead(item._id)}
                  className={`w-full p-space-sm text-left flex flex-col gap-0.5 transition-colors ${
                    item.read
                      ? "bg-surface-container-lowest hover:bg-surface-container-low opacity-80"
                      : "bg-primary-fixed/20 hover:bg-primary-fixed/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-body-sm font-bold text-on-surface truncate">
                      {item.title}
                    </span>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-primary shrink-0"></span>
                    )}
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                    {item.message}
                  </p>
                  <span className="font-label-xs text-[10px] text-outline font-mono mt-1">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Browser Permission Banner */}
          <div className="p-space-xs bg-surface-container-low border-t border-surface-container-highest flex items-center justify-between text-label-xs text-on-surface-variant px-space-md">
            <span>
              {permission === "granted"
                ? "Desktop alerts active"
                : permission === "denied"
                ? "Desktop alerts blocked"
                : "Desktop alerts off"}
            </span>
            {permission === "default" && (
              <button
                type="button"
                onClick={enableBrowser}
                className="text-primary font-semibold hover:underline"
              >
                Enable Desktop Alerts
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}