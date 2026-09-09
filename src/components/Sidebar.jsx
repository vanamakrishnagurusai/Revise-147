import MigrationTools from "./MigrationTools";

export default function Sidebar({ view, setView, topics, counts, open, onImported, onAddTopic }) {
  const subjects = [...new Set(topics.map(topic => topic.subject))];

  const mainNav = [
    { path: "dashboard", label: "Dashboard", icon: "dashboard", count: null },
    { path: "revisions", label: "Revisions", icon: "bookmark", count: counts.due ? `${counts.due} due` : null, countStyle: "bg-primary-fixed text-on-primary-fixed-variant font-medium" },
    { path: "topics", label: "Topics", icon: "menu_book", count: topics.length, countStyle: "bg-surface-container-high text-on-surface-variant font-medium" },
    { path: "tasks", label: "Tasks", icon: "check_circle", count: null },
    { path: "calendar", label: "Calendar", icon: "calendar_today", count: null },
    { path: "analytics", label: "Analytics", icon: "bar_chart", count: null },
    { path: "goals", label: "Goals & Badges", icon: "flag", count: null },
  ];

  const secondaryNav = [
    { path: "settings", label: "Settings", icon: "settings" },
  ];

  return (
    <aside
      className={`fixed left-0 top-14 bottom-0 w-60 bg-surface border-r border-surface-container-highest/60 flex flex-col justify-between py-space-md px-space-sm z-40 transition-transform duration-200 ${
        open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
    >
      <div className="flex flex-col gap-space-md overflow-y-auto">
        {/* Quick Add Button */}
        <div className="px-space-xs">
          <button
            type="button"
            onClick={onAddTopic}
            className="w-full h-9 flex items-center justify-between px-space-md bg-primary-container text-on-primary rounded-lg shadow-sm hover:bg-primary transition-colors group"
          >
            <span className="flex items-center gap-space-xs text-body-sm font-body-sm font-medium">
              <span className="material-symbols-outlined text-[18px]">add</span>
              + Add Topic
            </span>
            <kbd className="px-space-xs py-space-2xs bg-on-primary/20 rounded text-label-xs font-label-xs text-on-primary group-hover:bg-on-primary/30 transition-colors">
              N
            </kbd>
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="flex flex-col gap-0.5">
          {mainNav.map((item) => {
            const isActive = view === item.path;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setView(item.path)}
                className={`relative flex items-center justify-between px-space-md py-space-sm rounded-lg transition-colors text-left w-full ${
                  isActive
                    ? "bg-primary-fixed text-primary font-semibold before:content-[''] before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:bg-primary-container before:rounded-r"
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                }`}
              >
                <span className="flex items-center gap-space-sm text-body-sm font-body-sm">
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  {item.label}
                </span>
                {item.count && (
                  <span className={`px-space-xs py-space-2xs rounded-full text-label-xs font-label-xs ${item.countStyle || "bg-surface-container-high text-on-surface-variant"}`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Categories Section */}
        {subjects.length > 0 && (
          <div className="pt-space-sm border-t border-surface-container-highest/60 flex flex-col gap-1">
            <span className="px-space-md font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold mb-1">
              Categories
            </span>
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setView("all")}
                className="flex items-center justify-between px-space-md py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors text-body-sm text-left"
              >
                <span className="flex items-center gap-space-xs text-body-sm">
                  <span className="w-2 h-2 rounded-full bg-primary/70"></span>
                  {subj}
                </span>
                <span className="text-label-xs font-label-xs text-outline font-mono">
                  {topics.filter((t) => t.subject === subj).length}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="flex flex-col gap-space-xs pt-space-md border-t border-surface-container-highest/60">
        <nav className="flex flex-col gap-0.5">
          {secondaryNav.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setView(item.path)}
              className={`relative flex items-center gap-space-sm px-space-md py-space-sm rounded-lg transition-colors text-left w-full ${
                view === item.path
                  ? "bg-primary-fixed text-primary font-semibold"
                  : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              <span className="text-body-sm font-body-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Migration / Import-Export Utility */}
        <div className="px-space-md pt-space-xs">
          <MigrationTools topics={topics} onImported={onImported} />
        </div>
      </div>
    </aside>
  );
}
