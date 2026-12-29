import { useMemo, useSyncExternalStore } from "react";

/**
 * Something this browser remembers: everything on the page that shows it follows when it changes. Where a browser doesn't
 * let the site store anything, it lasts until the page closes.
 *
 * @param where for this visit only (sessionStorage), or for the next ones too (localStorage)
 */
export function keep<T>(where: "sessionStorage" | "localStorage", key: string) {
  const listeners = new Set<() => void>();
  let unsaved: string | null = null;
  const read = () => {
    try {
      return window[where].getItem(key) ?? unsaved;
    } catch {
      return unsaved;
    }
  };
  const parse = (text: string | null): T | null => {
    try {
      return text === null ? null : (JSON.parse(text) as T);
    } catch {
      return null;
    }
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("storage", listener); // changed in another tab
    window.addEventListener("pageshow", listener); // or on the page they come back from
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
      window.removeEventListener("pageshow", listener);
    };
  };
  return {
    get: () => parse(read()),
    set(value: T | null) {
      const text = value === null ? null : JSON.stringify(value);
      unsaved = text;
      try {
        if (text === null) window[where].removeItem(key);
        else window[where].setItem(key, text);
        unsaved = null;
      } catch { /* kept in `unsaved` */ }
      listeners.forEach((listener) => listener());
    },
    /** null while the page is loading, too. */
    use() {
      const text = useSyncExternalStore(subscribe, read, () => null);
      return useMemo(() => parse(text), [text]);
    },
  };
}
