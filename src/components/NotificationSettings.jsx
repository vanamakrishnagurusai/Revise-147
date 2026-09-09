import { useEffect, useState } from "react";
import { getNotificationSettings, saveNotificationSettings } from "../services/api";

const defaults = {
  browser: false,
  dailyReminder: true,
  reminderTime: "08:00",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  notifyOverdue: true,
  overdueFrequency: "daily",
  weeklySummary: true
};

export default function NotificationSettings() {
  const [settings, setSettings] = useState(defaults);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getNotificationSettings()
      .then((result) => setSettings({ ...defaults, ...result.settings }))
      .catch(() => setStatus("Unable to load notification settings."));
  }, []);

  const update = (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setSettings((curr) => ({ ...curr, [e.target.name]: value }));
  };

  const updateBrowser = async (e) => {
    if (e.target.checked && typeof Notification !== "undefined" && Notification.permission === "default") {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        return setStatus(
          permission === "denied"
            ? "Browser notifications are blocked in browser settings."
            : "Browser notifications were not enabled."
        );
      }
    }
    update(e);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus("Saving settings...");
    try {
      await saveNotificationSettings(settings);
      setStatus("Settings saved successfully.");
    } catch {
      setStatus("Unable to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      <div>
        <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">
          Workspace Preferences
        </span>
        <h1 className="font-headline-xl text-3xl font-bold text-on-surface tracking-tight mt-0.5">
          Settings & Notifications
        </h1>
        <p className="font-body-md text-on-surface-variant mt-1">
          Configure browser push alerts, daily reminder schedules, and retention notifications.
        </p>
      </div>

      {status && (
        <div className="p-space-sm bg-surface-container-high border border-surface-container-highest rounded-xl text-body-sm font-medium text-on-surface flex items-center gap-space-xs">
          <span className="material-symbols-outlined text-[18px] text-primary">info</span>
          <span>{status}</span>
        </div>
      )}

      <form onSubmit={save} className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md max-w-3xl">
        <div className="flex flex-col gap-space-md divide-y divide-surface-container-highest">
          {/* Browser Push Notifications */}
          <div className="flex items-center justify-between pt-space-xs">
            <div className="flex flex-col">
              <span className="font-headline-sm text-body-md font-bold text-on-surface">
                Browser Desktop Notifications
              </span>
              <span className="font-body-sm text-on-surface-variant">
                Display native desktop alerts when revisions become due today.
              </span>
            </div>
            <input
              name="browser"
              type="checkbox"
              checked={settings.browser}
              onChange={updateBrowser}
              className="w-5 h-5 accent-primary cursor-pointer"
            />
          </div>

          {/* Daily Reminder */}
          <div className="flex items-center justify-between pt-space-md">
            <div className="flex flex-col">
              <span className="font-headline-sm text-body-md font-bold text-on-surface">
                Daily Revision Reminder
              </span>
              <span className="font-body-sm text-on-surface-variant">
                Receive one aggregated daily summary of due items.
              </span>
            </div>
            <input
              name="dailyReminder"
              type="checkbox"
              checked={settings.dailyReminder}
              onChange={update}
              className="w-5 h-5 accent-primary cursor-pointer"
            />
          </div>

          {/* Reminder Time */}
          <div className="flex items-center justify-between pt-space-md">
            <div className="flex flex-col">
              <span className="font-headline-sm text-body-md font-bold text-on-surface">
                Reminder Time
              </span>
              <span className="font-body-sm text-on-surface-variant">
                Time of day to trigger daily revision alert.
              </span>
            </div>
            <input
              name="reminderTime"
              type="time"
              value={settings.reminderTime}
              onChange={update}
              className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface"
            />
          </div>

          {/* Overdue Alerts */}
          <div className="flex items-center justify-between pt-space-md">
            <div className="flex flex-col">
              <span className="font-headline-sm text-body-md font-bold text-on-surface">
                Overdue Revisions Alert
              </span>
              <span className="font-body-sm text-on-surface-variant">
                Alert when memory decay passes interval window.
              </span>
            </div>
            <input
              name="notifyOverdue"
              type="checkbox"
              checked={settings.notifyOverdue}
              onChange={update}
              className="w-5 h-5 accent-primary cursor-pointer"
            />
          </div>

          {/* Overdue Frequency */}
          <div className="flex items-center justify-between pt-space-md">
            <div className="flex flex-col">
              <span className="font-headline-sm text-body-md font-bold text-on-surface">
                Overdue Reminder Frequency
              </span>
              <span className="font-body-sm text-on-surface-variant">
                Repeat interval for uncompleted overdue topics.
              </span>
            </div>
            <select
              name="overdueFrequency"
              value={settings.overdueFrequency}
              onChange={update}
              className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface"
            >
              <option value="daily">Every Day</option>
              <option value="every2days">Every 2 Days</option>
              <option value="weekly">Once per week</option>
              <option value="never">Never</option>
            </select>
          </div>
        </div>

        <div className="pt-space-md border-t border-surface-container-highest flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-space-xl h-10 bg-primary hover:bg-primary-container text-on-primary font-body-md font-medium rounded-xl shadow-md transition-all flex items-center gap-space-xs"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
}