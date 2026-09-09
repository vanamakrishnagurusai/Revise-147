import { useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import LandingPage from "./components/LandingPage";
import AuthPanel from "./components/AuthPanel";
import DashboardView from "./components/DashboardView";
import RevisionsView from "./components/RevisionsView";
import TopicsView from "./components/TopicsView";
import TopicDetailModal from "./components/TopicDetailModal";
import ActiveDrillModal from "./components/ActiveDrillModal";
import CalendarView from "./components/CalendarView";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import TaskBoard from "./components/TaskBoard";
import NotificationSettings from "./components/NotificationSettings";
import GoalsView from "./components/GoalsView";
import TopicForm from "./components/TopicForm";
import { loadTheme, loadTopics, saveTheme, saveTopics } from "./services/storage";
import {
  clearSession,
  completeRevision,
  rescheduleRevision as rescheduleRevisionApi,
  createTopic,
  deleteTopic as deleteTopicRequest,
  getCloudTopics,
  getCurrentUser,
  getDashboard,
  getNotificationSettings,
  getNotifications,
  getRevisions,
  getStatistics,
  getToken,
  saveSession,
  updateTopic
} from "./services/api";
import { addDays, localDate } from "./utils/schedule";

function normalize(topics) {
  return topics.map((topic, index) => ({
    ...topic,
    id: topic.id || topic._id || `${Date.now()}-${index}`,
    subject: topic.subject || "Other",
    schedule: topic.schedule?.length ? topic.schedule : [1, 4, 7]
  }));
}

export default function App() {
  const [topics, setTopics] = useState(() => normalize(loadTopics()));
  const [revisions, setRevisions] = useState([]);
  const [view, setView] = useState("today");
  const [theme, setTheme] = useState(loadTheme());

  // Modal States
  const [showForm, setShowForm] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [activeDrillSession, setActiveDrillSession] = useState(null);
  const [detailTopic, setDetailTopic] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Filters & User Auth
  const [dateFilter, setDateFilter] = useState("");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [user, setUser] = useState(null);
  const authOperation = useRef(0);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [loadingCloud, setLoadingCloud] = useState(Boolean(getToken()));
  const [syncError, setSyncError] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationSettings, setNotificationSettings] = useState({ browser: false });

  const today = localDate();

  const allSessions = useMemo(() => {
    if (revisions.length > 0) {
      return revisions.map((revision) => {
        const topicId = revision.topicId?._id || revision.topicId;
        const topic = topics.find((item) => item.id === topicId || item._id === topicId) || {
          id: topicId,
          name: revision.topicId?.name || "Unknown topic",
          subject: revision.topicId?.subject || "Other",
          resource: revision.topicId?.resource || ""
        };
        return {
          topic,
          id: revision._id,
          day: Number(revision.revisionType?.replace("Day ", "") || 1),
          label: revision.revisionType || `Day ${revision.day || 1}`,
          date: revision.dueDate,
          done: revision.completed,
          completedAt: revision.completedAt,
          revisionId: revision._id
        };
      });
    }

    // Local storage / offline fallback when revisions array is empty
    return topics.flatMap((topic) => {
      const sched = topic.schedule?.length ? topic.schedule : [1, 4, 7];
      return sched.map((day) => ({
        topic,
        id: `${topic.id}-${day}`,
        day,
        label: `Day ${day}`,
        date: addDays(topic.learned || today, day - 1),
        done: Boolean(topic[`done${day}`]),
        completedAt: topic[`completed${day}At`] || null,
        revisionId: `${topic.id}-${day}`
      }));
    });
  }, [topics, revisions, today]);

  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.body.classList.toggle("dark-mode", isDark);
    document.body.classList.toggle("dark", isDark);
  }, [theme]);

  // Initial cloud session fetch
  useEffect(() => {
    if (!getToken()) return;
    const operation = ++authOperation.current;
    Promise.all([
      getCurrentUser(),
      getCloudTopics(),
      getRevisions(),
      getDashboard(),
      getStatistics("weekly"),
      getStatistics("monthly"),
      getStatistics("subjects"),
      getNotifications()
    ])
      .then((result) => {
        if (operation !== authOperation.current || !getToken()) return null;
        const [
          account,
          cloud,
          cloudRevisions,
          overview,
          weekly,
          monthly,
          subjects,
          accountNotifications
        ] = result;
        const accountTopics = normalize(cloud.topics);
        setUser(account.user);
        setTopics(accountTopics);
        saveTopics(accountTopics);
        setRevisions(cloudRevisions.revisions);
        setAnalytics({
          overview,
          weekly: weekly.weekly,
          monthly: monthly.monthly,
          subjects: subjects.subjects
        });
        setNotifications(accountNotifications.notifications);
        setUnreadNotifications(accountNotifications.unread);
      })
      .catch(() => {
        if (operation !== authOperation.current) return;
        clearSession();
        setUser(null);
        setSyncError("Unable to load your cloud plan.");
      })
      .finally(() => setLoadingCloud(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    getNotificationSettings()
      .then((result) => setNotificationSettings(result.settings || { browser: false }))
      .catch(() => {});
  }, [user]);

  // Keyboard shortcut for New Topic (N)
  useEffect(() => {
    const handler = (event) => {
      if (
        event.key.toLowerCase() === "n" &&
        !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)
      ) {
        setEditingTopic(null);
        setShowForm(true);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const counts = {
    due: allSessions.filter((session) => !session.done && session.date <= today).length,
    upcoming: allSessions.filter((session) => !session.done && session.date > today).length,
    completed: allSessions.filter((session) => session.done).length
  };

  const authenticate = async (session) => {
    authOperation.current += 1;
    saveSession(session);
    setUser(session.user);
    setAuthOpen(false);
    setSyncError("");
    try {
      const [
        cloud,
        cloudRevisions,
        overview,
        weekly,
        monthly,
        subjects,
        accountNotifications
      ] = await Promise.all([
        getCloudTopics(),
        getRevisions(),
        getDashboard(),
        getStatistics("weekly"),
        getStatistics("monthly"),
        getStatistics("subjects"),
        getNotifications()
      ]);
      const accountTopics = normalize(cloud.topics);
      setTopics(accountTopics);
      saveTopics(accountTopics);
      setRevisions(cloudRevisions.revisions);
      setAnalytics({
        overview,
        weekly: weekly.weekly,
        monthly: monthly.monthly,
        subjects: subjects.subjects
      });
      setNotifications(accountNotifications.notifications);
      setUnreadNotifications(accountNotifications.unread);
    } catch {
      setSyncError("Signed in, but cloud sync is unavailable. Your local changes are safe.");
    }
  };

  const logout = () => {
    authOperation.current += 1;
    clearSession();
    setUser(null);
    setSyncError("");
  };

  const saveTopicData = async (data) => {
    try {
      const result = editingTopic
        ? await updateTopic(editingTopic.id, data)
        : await createTopic(data);
      const savedTopic = normalize([result.topic])[0];
      setTopics((current) =>
        editingTopic
          ? current.map((t) => (t.id === savedTopic.id ? savedTopic : t))
          : [...current, savedTopic]
      );
      const cloudRevisions = await getRevisions();
      setRevisions(cloudRevisions.revisions);
      saveTopics(
        editingTopic
          ? topics.map((t) => (t.id === savedTopic.id ? savedTopic : t))
          : [...topics, savedTopic]
      );
      setSyncError("");
    } catch {
      setSyncError("Unable to save this topic. Please try again.");
      return;
    }
    setShowForm(false);
    setEditingTopic(null);
  };

  const toggleRevision = async (session) => {
    try {
      const result = await completeRevision(session.revisionId, !session.done);
      setRevisions((current) =>
        current.map((r) => (r._id === result.revision._id ? result.revision : r))
      );
    } catch {
      setSyncError("Unable to update this revision. Please try again.");
    }
  };

  const handleRescheduleRevision = async (session, dueDate, reason) => {
    try {
      const result = await rescheduleRevisionApi(session.revisionId, dueDate, reason);
      setRevisions((current) =>
        current.map((r) => (r._id === result.revision._id ? result.revision : r))
      );
    } catch {
      setSyncError("Unable to reschedule revision. Please try again.");
    }
  };

  const completeActiveDrill = async (session, recallRating, notes) => {
    try {
      const result = await completeRevision(session.revisionId, true);
      setRevisions((current) =>
        current.map((r) => (r._id === result.revision._id ? result.revision : r))
      );
    } catch {
      setSyncError("Unable to save drill session.");
    }
  };

  const deleteTopic = async (topic) => {
    if (!window.confirm(`Delete "${topic.name}" and its revision history?`)) return;
    try {
      await deleteTopicRequest(topic.id);
      setTopics((current) => current.filter((item) => item.id !== topic.id));
      setRevisions((current) =>
        current.filter(
          (revision) => (revision.topicId?._id || revision.topicId) !== topic.id
        )
      );
    } catch {
      setSyncError("Unable to delete this topic. Please try again.");
    }
  };

  const refreshCloudData = async () => {
    const [
      cloud,
      cloudRevisions,
      overview,
      weekly,
      monthly,
      subjects,
      accountNotifications
    ] = await Promise.all([
      getCloudTopics(),
      getRevisions(),
      getDashboard(),
      getStatistics("weekly"),
      getStatistics("monthly"),
      getStatistics("subjects"),
      getNotifications()
    ]);
    const accountTopics = normalize(cloud.topics);
    setTopics(accountTopics);
    saveTopics(accountTopics);
    setRevisions(cloudRevisions.revisions);
    setAnalytics({
      overview,
      weekly: weekly.weekly,
      monthly: monthly.monthly,
      subjects: subjects.subjects
    });
    setNotifications(accountNotifications.notifications);
    setUnreadNotifications(accountNotifications.unread);
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
  };

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  // Render Guest Landing Page if not logged in
  if (!user) {
    return (
      <>
        <LandingPage onOpenAuth={openAuth} />
        {authOpen && (
          <AuthPanel
            initialMode={authMode}
            onAuthenticated={authenticate}
            onClose={() => setAuthOpen(false)}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body-md antialiased">
      {/* Top Header */}
      <Header
        user={user}
        onOpenAuth={openAuth}
        onLogout={logout}
        search={search}
        setSearch={setSearch}
        theme={theme}
        onToggleTheme={toggleTheme}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        notifications={notifications}
        unreadNotifications={unreadNotifications}
        onRefreshNotifications={refreshCloudData}
      />

      {/* Left Sidebar */}
      <Sidebar
        view={view}
        setView={(next) => {
          setView(next);
          setDateFilter("");
          setMenuOpen(false);
        }}
        topics={topics}
        counts={counts}
        open={menuOpen}
        onImported={refreshCloudData}
        onAddTopic={() => {
          setEditingTopic(null);
          setShowForm(true);
        }}
      />

      {/* Main Content Area */}
      <div className="pl-0 md:pl-[240px] pt-14 min-h-screen transition-all">
        <main className="w-full max-w-[1600px] mx-auto px-gutter-desktop py-space-lg">
          {loadingCloud && (
            <div className="p-space-sm bg-primary-fixed/40 border border-primary/20 rounded-xl text-primary font-body-sm mb-space-md flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
              <span>Syncing revision plan with cloud...</span>
            </div>
          )}

          {syncError && (
            <div className="p-space-sm bg-error-container/30 border border-error/20 rounded-xl text-error font-body-sm mb-space-md flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-[18px]">warning</span>
              <span>{syncError}</span>
            </div>
          )}

          {/* Router Views */}
          {(view === "dashboard" || view === "today") && (
            <DashboardView
              user={user}
              topics={topics}
              allSessions={allSessions}
              today={today}
              onToggleRevision={toggleRevision}
              onEditTopic={(t) => {
                setEditingTopic(t);
                setShowForm(true);
              }}
              onDeleteTopic={deleteTopic}
              onAddTopic={() => {
                setEditingTopic(null);
                setShowForm(true);
              }}
              onAddTask={() => setView("tasks")}
              onStartDrill={(s) => setActiveDrillSession(s)}
              onRescheduleRevision={handleRescheduleRevision}
              setView={setView}
            />
          )}

          {view === "revisions" && (
            <RevisionsView
              allSessions={allSessions}
              today={today}
              onToggleRevision={toggleRevision}
              onEditTopic={(t) => {
                setEditingTopic(t);
                setShowForm(true);
              }}
              onDeleteTopic={deleteTopic}
              onStartDrill={(s) => setActiveDrillSession(s)}
              onRescheduleRevision={handleRescheduleRevision}
            />
          )}

          {(view === "topics" || view === "all") && (
            <TopicsView
              topics={topics}
              allSessions={allSessions}
              today={today}
              search={search}
              setSearch={setSearch}
              subject={subject}
              setSubject={setSubject}
              onAddTopic={() => {
                setEditingTopic(null);
                setShowForm(true);
              }}
              onEditTopic={(t) => {
                setEditingTopic(t);
                setShowForm(true);
              }}
              onDeleteTopic={deleteTopic}
              onStartDrill={(s) => setActiveDrillSession(s)}
              onSelectTopicDetail={(t) => setDetailTopic(t)}
            />
          )}

          {view === "tasks" && <TaskBoard today={today} />}

          {view === "calendar" && (
            <CalendarView
              sessions={allSessions}
              onDate={(date) => {
                setDateFilter(date);
                setView("all");
              }}
            />
          )}

          {view === "analytics" && <AnalyticsDashboard />}

          {view === "goals" && <GoalsView user={user} counts={counts} />}

          {view === "settings" && <NotificationSettings />}
        </main>
      </div>

      {/* Global Modals */}
      {showForm && (
        <TopicForm
          topic={editingTopic}
          onClose={() => {
            setShowForm(false);
            setEditingTopic(null);
          }}
          onSave={saveTopicData}
        />
      )}

      {activeDrillSession && (
        <ActiveDrillModal
          session={activeDrillSession}
          onClose={() => setActiveDrillSession(null)}
          onComplete={completeActiveDrill}
        />
      )}

      {detailTopic && (
        <TopicDetailModal
          topic={detailTopic}
          sessions={allSessions}
          onClose={() => setDetailTopic(null)}
          onEdit={(t) => {
            setEditingTopic(t);
            setShowForm(true);
          }}
          onStartDrill={(s) => setActiveDrillSession(s)}
        />
      )}

      {authOpen && (
        <AuthPanel
          initialMode={authMode}
          onAuthenticated={authenticate}
          onClose={() => setAuthOpen(false)}
        />
      )}
    </div>
  );
}
