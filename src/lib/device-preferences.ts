import { useSyncExternalStore } from "react";
const EVENT = "kyp-preferences-change";
const memory = new Map<string, string>();
function rawPreference(key: string) {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(`kyp:${key}`);
  } catch {
    return null;
  }
}
export function readPreference<T>(key: string, fallback: T): T {
  try {
    const raw = rawPreference(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
export function writePreference(key: string, value: unknown) {
  const raw = JSON.stringify(value);
  try {
    localStorage.setItem(`kyp:${key}`, raw);
    memory.delete(key);
  } catch {
    memory.set(key, raw);
  }
  window.dispatchEvent(new Event(EVENT));
}
function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
// Use a primitive snapshot so React can compare it without an allocation loop.
export function usePreference<T>(
  key: string,
  fallback: T,
): [T, (value: T) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      return rawPreference(key);
    },
    () => null,
  );
  let value = fallback;
  try {
    if (raw !== null) value = JSON.parse(raw);
  } catch {
    /* Keep the default for malformed device preferences. */
  }
  return [value, (next) => writePreference(key, next)];
}
