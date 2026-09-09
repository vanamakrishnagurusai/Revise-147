import { STORAGE_KEY } from "../utils/schedule";

export function loadTopics() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
export function saveTopics(topics) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
}
export function loadTheme() {
  return localStorage.getItem(`${STORAGE_KEY}-theme`) || "light";
}
export function saveTheme(theme) {
  localStorage.setItem(`${STORAGE_KEY}-theme`, theme);
}
