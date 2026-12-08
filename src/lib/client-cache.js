/**
 * Lightweight in-memory Stale-While-Revalidate (SWR) client cache.
 * - Zero external dependencies, plain JavaScript.
 * - Deduplicates concurrent identical requests and serves warm data instantly on revisit.
 */

const cacheStore = new Map();
const inFlightRequests = new Map();
const MAX_ENTRIES = 120;

export function getCachedData(key, maxAgeMs = 45000) {
  const entry = cacheStore.get(key);
  if (!entry) return null;
  const age = Date.now() - entry.timestamp;
  return {
    data: entry.data,
    isStale: age > maxAgeMs,
    timestamp: entry.timestamp,
  };
}

export function setCachedData(key, data) {
  if (cacheStore.size >= MAX_ENTRIES && !cacheStore.has(key)) {
    const oldestKey = cacheStore.keys().next().value;
    if (oldestKey !== undefined) {
      cacheStore.delete(oldestKey);
    }
  }
  cacheStore.set(key, {
    data,
    timestamp: Date.now(),
  });
}

export function invalidateCachedData(prefixOrKey) {
  if (!prefixOrKey) {
    cacheStore.clear();
    return;
  }
  for (const key of cacheStore.keys()) {
    if (key === prefixOrKey || key.startsWith(prefixOrKey)) {
      cacheStore.delete(key);
    }
  }
}

/**
 * Deduplicated JSON fetch with stale-while-revalidate caching.
 */
export async function swrFetchJson(key, fetcher, { maxAgeMs = 45000, force = false } = {}) {
  if (!force) {
    const cached = getCachedData(key, maxAgeMs);
    if (cached && !cached.isStale) {
      return cached.data;
    }
  }

  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const promise = Promise.resolve()
    .then(() => fetcher())
    .then((result) => {
      if (result !== undefined && result !== null) {
        setCachedData(key, result);
      }
      return result;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
}

/**
 * Non-blocking helper to trigger Next.js 16 Tier A tag revalidation after admin mutations.
 */
export function triggerClientTagRevalidation(tags) {
  if (typeof window === "undefined") return;
  const list = Array.isArray(tags) ? tags : [tags];
  if (list.length === 0) return;
  fetch("/api/revalidate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tags: list }),
  }).catch(() => {});
}
