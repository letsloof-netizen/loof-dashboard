// Small TTL-based cache for client-side reads. Backed by sessionStorage so it
// survives page refreshes within a tab, with an in-memory Map as a fallback
// for SSR/module-eval time (sessionStorage isn't available there).
const memoryStore = new Map();

const isBrowser = () => typeof window !== "undefined";

export function getCached(key, ttlMs) {
    let entry = memoryStore.get(key);

    if (!entry && isBrowser()) {
        const raw = window.sessionStorage.getItem(key);
        entry = raw ? JSON.parse(raw) : null;
    }

    if (!entry) return null;

    if (Date.now() - entry.timestamp > ttlMs) {
        invalidateCache(key);
        return null;
    }

    return entry.value;
}

export function setCached(key, value) {
    const entry = { value, timestamp: Date.now() };
    memoryStore.set(key, entry);

    if (isBrowser()) {
        try {
            window.sessionStorage.setItem(key, JSON.stringify(entry));
        } catch {
            // sessionStorage can throw when full/disabled; the in-memory copy still works.
        }
    }
}

// Removes every cached entry whose key starts with `prefix` (or the exact key).
export function invalidateCache(prefix) {
    for (const key of memoryStore.keys()) {
        if (key.startsWith(prefix)) memoryStore.delete(key);
    }

    if (isBrowser()) {
        Object.keys(window.sessionStorage)
            .filter((key) => key.startsWith(prefix))
            .forEach((key) => window.sessionStorage.removeItem(key));
    }
}
