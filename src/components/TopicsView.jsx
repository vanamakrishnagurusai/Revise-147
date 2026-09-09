import { useState, useMemo } from "react";
import { exportTopics } from "../services/api";

export default function TopicsView({
  topics = [],
  allSessions = [],
  today,
  search,
  setSearch,
  subject,
  setSubject,
  onAddTopic,
  onEditTopic,
  onDeleteTopic,
  onStartDrill,
  onSelectTopicDetail
}) {
  const [viewMode, setViewMode] = useState("cards"); // "cards" or "list"
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [sortBy, setSortBy] = useState("name"); // "name", "subject", "learned"
  const [exporting, setExporting] = useState(false);

  const categories = ["All", "DSA", "OS", "DBMS", "CN", "Aptitude", "Other"];
  const difficulties = ["All", "Easy", "Medium", "Hard", "Custom"];

  // Export JSON handler
  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await exportTopics().catch(() => ({ topics }));
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `revise147-topics-backup-${today}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    } finally {
      setExporting(false);
    }
  };

  // Filter & sort topics
  const filteredTopics = useMemo(() => {
    return topics
      .filter((t) => {
        const matchSearch =
          !search ||
          `${t.name} ${t.subject} ${t.resource || ""}`
            .toLowerCase()
            .includes(search.toLowerCase());
        const matchSubject = !subject || subject === "All" || t.subject === subject;
        const matchDiff =
          difficultyFilter === "All" || (t.difficulty || "Medium") === difficultyFilter;
        return matchSearch && matchSubject && matchDiff;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "subject") return a.subject.localeCompare(b.subject);
        if (sortBy === "learned") return (b.learned || "").localeCompare(a.learned || "");
        return 0;
      });
  }, [topics, search, subject, difficultyFilter, sortBy]);

  // Topic metrics
  const dueCount = useMemo(() => {
    return allSessions.filter((s) => !s.done && s.date <= today).length;
  }, [allSessions, today]);

  const overdueCount = useMemo(() => {
    return allSessions.filter((s) => !s.done && s.date < today).length;
  }, [allSessions, today]);

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      {/* Page Header & Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-base pb-space-md">
        <div className="flex flex-col gap-space-2xs">
          <div className="flex items-center gap-space-sm">
            <h1 className="font-headline-xl text-3xl sm:text-headline-xl text-on-surface font-bold tracking-tight">
              Topics Library
            </h1>
            <span className="inline-flex items-center px-space-sm py-space-2xs bg-surface-container-high rounded-full font-label-sm text-label-sm text-on-surface-variant font-medium">
              {topics.length} topics
            </span>
            <span className="inline-flex items-center gap-1.5 px-space-sm py-space-2xs bg-secondary-container/40 text-on-secondary-container rounded-full font-label-xs text-label-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
              1-4-7 ENGINE ACTIVE
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Master knowledge directory indexed by 1-4-7 spaced repetition decay schedules and subject taxonomy.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-space-sm self-start lg:self-center">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="h-9 px-space-md bg-surface-container-low hover:bg-surface-container-high border border-surface-container-highest text-on-surface font-body-sm text-body-sm font-medium rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>{exporting ? "Exporting..." : "Export Backup"}</span>
          </button>
          <button
            type="button"
            onClick={onAddTopic}
            className="h-9 px-space-md bg-primary hover:bg-primary-container text-on-primary font-body-sm text-body-sm font-medium rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>+ Add Topic</span>
          </button>
        </div>
      </div>

      {/* Metric Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-xl p-space-md shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-label-xs text-label-xs text-on-surface-variant uppercase tracking-wider font-semibold">
              Total Topics
            </span>
            <span className="font-headline-lg text-headline-lg text-on-surface mt-0.5 font-bold">
              {topics.length}
            </span>
            <span className="font-label-xs text-label-xs text-secondary font-medium mt-1">
              Active plan
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[22px]">layers</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-xl p-space-md shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-label-xs text-label-xs text-primary font-semibold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
              Due Today
            </span>
            <span className="font-headline-lg text-headline-lg text-on-surface mt-0.5 font-bold">
              {dueCount}
            </span>
            <span className="font-label-xs text-label-xs text-primary font-medium mt-1">
              Need active recall
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
            <span className="material-symbols-outlined text-[22px]">alarm</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-xl p-space-md shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-label-xs text-label-xs text-tertiary font-semibold uppercase tracking-wider flex items-center gap-1">
              <span className="material-symbols-outlined text-[13px]">warning</span>
              Overdue
            </span>
            <span className="font-headline-lg text-headline-lg text-tertiary mt-0.5 font-bold">
              {overdueCount}
            </span>
            <span className="font-label-xs text-label-xs text-tertiary/80 font-medium mt-1">
              Retention decay
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed-variant">
            <span className="material-symbols-outlined text-[22px]">priority_high</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-xl p-space-md shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-label-xs text-label-xs text-secondary font-semibold uppercase tracking-wider">
              Completion Rate
            </span>
            <span className="font-headline-lg text-headline-lg text-on-surface mt-0.5 font-bold">
              {allSessions.length
                ? Math.round((allSessions.filter((s) => s.done).length / allSessions.length) * 100)
                : 100}
              %
            </span>
            <span className="font-label-xs text-label-xs text-on-surface-variant mt-1">
              Memory retention
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-secondary-container/40 flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[22px]">verified</span>
          </div>
        </div>
      </div>

      {/* Interactive Controls Bar: Search, Difficulty, Sort & View Mode */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md border border-surface-container-highest shadow-sm flex flex-col gap-space-md">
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
              placeholder="Search topics by keyword, subject, or resource..."
              className="w-full h-9 pl-9 pr-14 bg-surface-container-low rounded-lg text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all border border-surface-container-highest"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-0.5 px-space-xs py-space-2xs bg-surface-container-high rounded text-label-xs font-label-xs text-on-surface-variant pointer-events-none">
              ⌘K
            </kbd>
          </div>

          {/* Filters & View Controls */}
          <div className="flex flex-wrap items-center gap-space-sm self-end lg:self-center">
            {/* Difficulty Filter */}
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface focus:outline-none"
            >
              {difficulties.map((diff) => (
                <option key={diff} value={diff}>
                  {diff === "All" ? "All Schedules" : `${diff} Interval`}
                </option>
              ))}
            </select>

            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface focus:outline-none"
            >
              <option value="name">Sort: Name (A-Z)</option>
              <option value="subject">Sort: Category</option>
              <option value="learned">Sort: Date Learned</option>
            </select>

            {/* Grid / List Toggle */}
            <div className="bg-surface-container-high p-0.5 rounded-lg flex items-center gap-0.5 border border-surface-container-highest">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`px-space-md py-1 rounded-md font-body-sm text-body-sm font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === "cards"
                    ? "bg-surface-container-lowest text-on-surface shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">grid_view</span>
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`px-space-md py-1 rounded-md font-body-sm text-body-sm font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === "list"
                    ? "bg-surface-container-lowest text-on-surface shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">view_list</span>
                List
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-space-xs overflow-x-auto pb-1 scrollbar-none border-t border-surface-container-highest pt-space-sm">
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
      </div>

      {/* Topic Cards / List Container */}
      {filteredTopics.length === 0 ? (
        <div className="p-space-2xl bg-surface-container-lowest border border-dashed border-surface-container-highest rounded-2xl flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant mb-space-sm">
            <span className="material-symbols-outlined text-[24px]">search_off</span>
          </div>
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">No topics found</h3>
          <p className="font-body-md text-on-surface-variant mt-1 mb-space-md">
            Try adjusting your search query, difficulty, or category filter.
          </p>
          <button
            type="button"
            onClick={onAddTopic}
            className="h-9 px-space-md bg-primary text-on-primary rounded-lg text-body-sm font-medium hover:bg-primary-container transition-colors"
          >
            + Create New Topic
          </button>
        </div>
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {filteredTopics.map((topic) => {
            const topicSessions = allSessions.filter((s) => s.topic.id === topic.id);
            const dueSession = topicSessions.find((s) => !s.done && s.date <= today);
            const scheduleText = topic.schedule?.join("-") || "1-4-7";

            return (
              <div
                key={topic.id}
                className="bg-surface-container-lowest border border-surface-container-highest rounded-xl p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-space-md group relative"
              >
                <div className="flex flex-col gap-space-xs">
                  {/* Top Bar: Subject Badge & Difficulty */}
                  <div className="flex items-center justify-between">
                    <span className="px-space-xs py-space-2xs rounded-full bg-primary-fixed/60 text-on-primary-fixed-variant font-label-xs text-label-xs font-semibold">
                      {topic.subject}
                    </span>
                    <span className="font-label-xs text-label-xs text-outline uppercase font-semibold">
                      {topic.difficulty || "Medium"}
                    </span>
                  </div>

                  {/* Topic Title */}
                  <h3
                    onClick={() => onSelectTopicDetail(topic)}
                    className="font-headline-sm text-headline-sm font-bold text-on-surface hover:text-primary transition-colors cursor-pointer line-clamp-2 mt-1"
                  >
                    {topic.name}
                  </h3>

                  {/* Resource Link */}
                  {topic.resource && (
                    <a
                      href={topic.resource.startsWith("http") ? topic.resource : `https://${topic.resource}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-body-sm text-body-sm text-primary hover:underline flex items-center gap-1 truncate"
                    >
                      <span className="material-symbols-outlined text-[14px]">link</span>
                      <span className="truncate">{topic.resource}</span>
                    </a>
                  )}
                </div>

                {/* Bottom Details & Actions */}
                <div className="pt-space-xs border-t border-surface-container-highest flex items-center justify-between">
                  <div className="flex items-center gap-space-2xs">
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                      schedule
                    </span>
                    <span className="font-label-xs text-label-xs text-on-surface-variant font-mono">
                      Intervals: {scheduleText}d
                    </span>
                  </div>

                  <div className="flex items-center gap-space-2xs">
                    {dueSession && (
                      <button
                        type="button"
                        onClick={() => onStartDrill(dueSession)}
                        className="h-8 px-space-sm bg-primary text-on-primary rounded-lg font-body-sm text-body-sm font-medium hover:bg-primary-container transition-colors flex items-center gap-1"
                      >
                        <span>Drill</span>
                        <span className="material-symbols-outlined text-[14px]">play_arrow</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditTopic(topic)}
                      className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                      title="Edit topic"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTopic(topic)}
                      className="p-1 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-colors"
                      title="Delete topic"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View Mode */
        <div className="bg-surface-container-lowest border border-surface-container-highest rounded-xl overflow-hidden shadow-sm">
          <div className="divide-y divide-surface-container-highest">
            {filteredTopics.map((topic) => {
              const topicSessions = allSessions.filter((s) => s.topic.id === topic.id);
              const dueSession = topicSessions.find((s) => !s.done && s.date <= today);

              return (
                <div
                  key={topic.id}
                  className="p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-space-md hover:bg-surface-container-low transition-colors"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-space-xs">
                      <span className="px-space-xs py-space-2xs rounded-full bg-primary-fixed/60 text-on-primary-fixed-variant font-label-xs text-label-xs font-semibold">
                        {topic.subject}
                      </span>
                      <h4
                        onClick={() => onSelectTopicDetail(topic)}
                        className="font-headline-sm text-headline-sm font-bold text-on-surface hover:text-primary transition-colors cursor-pointer truncate"
                      >
                        {topic.name}
                      </h4>
                    </div>
                    {topic.resource && (
                      <a
                        href={topic.resource.startsWith("http") ? topic.resource : `https://${topic.resource}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-body-sm text-body-sm text-primary hover:underline flex items-center gap-1 truncate"
                      >
                        <span className="material-symbols-outlined text-[14px]">link</span>
                        <span className="truncate">{topic.resource}</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-space-md shrink-0">
                    <span className="font-label-xs text-label-xs text-on-surface-variant font-mono">
                      Intervals: {topic.schedule?.join("-") || "1-4-7"}d
                    </span>

                    {dueSession && (
                      <button
                        type="button"
                        onClick={() => onStartDrill(dueSession)}
                        className="h-8 px-space-sm bg-primary text-on-primary rounded-lg font-body-sm text-body-sm font-medium hover:bg-primary-container transition-colors flex items-center gap-1"
                      >
                        <span>Drill</span>
                        <span className="material-symbols-outlined text-[14px]">play_arrow</span>
                      </button>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditTopic(topic)}
                        className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTopic(topic)}
                        className="p-1 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
