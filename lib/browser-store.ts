import { useSyncExternalStore } from "react";

type BrowserStore<T> = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  set: (value: T) => void;
};

export function createBrowserStore<T>(
  key: string,
  fallback: T,
  parse: (raw: string) => T,
  area: "local" | "session" = "local",
): BrowserStore<T> {
  let snapshot = fallback;
  let hydrated = false;
  const listeners = new Set<() => void>();

  function read(): T {
    if (hydrated || typeof window === "undefined") return snapshot;
    hydrated = true;
    try {
      const storage = area === "local" ? localStorage : sessionStorage;
      const raw = storage.getItem(key);
      if (raw !== null) snapshot = parse(raw);
    } catch {
      snapshot = fallback;
    }
    return snapshot;
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot() {
      return read();
    },
    getServerSnapshot() {
      return fallback;
    },
    set(value) {
      snapshot = value;
      hydrated = true;
      const storage = area === "local" ? localStorage : sessionStorage;
      storage.setItem(key, JSON.stringify(value));
      listeners.forEach((listener) => listener());
    },
  };
}

function subscribeReady() {
  return () => {};
}

function readyOnClient() {
  return true;
}

function readyOnServer() {
  return false;
}

export function useClientReady(): boolean {
  return useSyncExternalStore(subscribeReady, readyOnClient, readyOnServer);
}
