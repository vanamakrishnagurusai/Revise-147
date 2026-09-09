import { useEffect, useState } from "react";

export function useLocalStorage(key, initialValue, load = JSON.parse, save = JSON.stringify) {
  const [value, setValue] = useState(() => {
    try { return load(localStorage.getItem(key)) ?? initialValue; }
    catch { return initialValue; }
  });
  useEffect(() => { localStorage.setItem(key, save(value)); }, [key, value, save]);
  return [value, setValue];
}
