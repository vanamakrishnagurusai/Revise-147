const API_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "revise147-token";

async function request(path, options = {}, token = getToken()) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export function getToken() { return localStorage.getItem(TOKEN_KEY); }
export function saveSession(session) { localStorage.setItem(TOKEN_KEY, session.token); }
export function clearSession() { localStorage.removeItem(TOKEN_KEY); }
export const register = credentials => request("/auth/register", { method: "POST", body: JSON.stringify(credentials) }, null);
export const login = credentials => request("/auth/login", { method: "POST", body: JSON.stringify(credentials) }, null);
export const getCurrentUser = () => request("/auth/me");
export const getCloudTopics = () => request("/topics");
export const saveCloudTopics = topics => request("/topics", { method: "PUT", body: JSON.stringify({ topics }) });
export const createTopic = topic => request("/topics", { method: "POST", body: JSON.stringify(topic) });
export const getTopic = id => request(`/topics/${id}`);
export const updateTopic = (id, topic) => request(`/topics/${id}`, { method: "PUT", body: JSON.stringify(topic) });
export const deleteTopic = id => request(`/topics/${id}`, { method: "DELETE" });
export const getRevisions = type => request(`/revisions${type ? `/${type}` : ""}`);
export const completeRevision = (id, completed = true) => request(`/revisions/${id}/complete`, { method: "PATCH", body: JSON.stringify({ completed }) });
export const rescheduleRevision = (id, dueDate, reason) => request(`/revisions/${id}/reschedule`, { method: "PATCH", body: JSON.stringify({ dueDate, reason }) });
export const getTasks = (options = {}) => request(`/tasks${options.dueDate ? `?dueDate=${encodeURIComponent(options.dueDate)}` : ""}`);
export const createTask = task => request("/tasks", { method: "POST", body: JSON.stringify(task) });
export const updateTask = (id, task) => request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(task) });
export const completeTask = (id, completed = true) => request(`/tasks/${id}/complete`, { method: "PATCH", body: JSON.stringify({ completed }) });
export const deleteTask = id => request(`/tasks/${id}`, { method: "DELETE" });
export const getDashboard = () => request("/dashboard");
export const getStatistics = period => request(`/statistics/${period}`);
export const getAnalytics = (range = "7d", from = "", to = "") => request(`/analytics?range=${encodeURIComponent(range)}${from ? `&from=${encodeURIComponent(from)}` : ""}${to ? `&to=${encodeURIComponent(to)}` : ""}`);
export const exportTopics = () => request("/migration/export");
export const importTopics = topics => request("/migration/import", { method: "POST", body: JSON.stringify({ topics }) });
export const getNotifications = () => request("/notifications");
export const markNotificationRead = id => request(`/notifications/${id}/read`, { method: "PATCH" });
export const markAllNotificationsRead = () => request("/notifications/read-all", { method: "PATCH" });
export const getNotificationSettings = () => request("/notifications/settings");
export const saveNotificationSettings = settings => request("/notifications/settings", { method: "PUT", body: JSON.stringify(settings) });
export const getGoals = () => request("/goals");
export const createGoal = goal => request("/goals", { method: "POST", body: JSON.stringify(goal) });
export const deleteGoal = id => request(`/goals/${id}`, { method: "DELETE" });
export const getAchievements = () => request("/achievements");

