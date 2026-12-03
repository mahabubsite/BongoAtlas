// Client-Side In-Memory + SessionStorage Route & API Cache with Stale-While-Revalidate + Instant Prefetching

interface CachedResponse<T> {
  data: T;
  expiresAt: number;
  staleUntil: number;
}

const clientCache = new Map<string, CachedResponse<any>>();
const inflightFetches = new Map<string, Promise<any>>();

const DEFAULT_TTL_MS = 300_000; // 5 minutes fresh, 20 minutes stale-while-revalidate
const BOOTSTRAP_STORAGE_KEY = 'bongoatlas_bootstrap_cache_v1';

export function readStoredBootstrap<T>(): T | null {
  try {
    const raw = sessionStorage.getItem(BOOTSTRAP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt: number; data: T };
    // Accept cached bootstrap snapshot up to 15 minutes old for 0ms instant hydration
    if (parsed?.data && Date.now() - parsed.savedAt < 900_000) {
      return parsed.data;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function writeStoredBootstrap<T>(data: T): void {
  try {
    sessionStorage.setItem(
      BOOTSTRAP_STORAGE_KEY,
      JSON.stringify({ savedAt: Date.now(), data })
    );
  } catch {
    // ignore quota errors
  }
}

export function getCachedJsonSync<T>(url: string): T | null {
  const hit = clientCache.get(url);
  if (hit && Date.now() < hit.staleUntil) {
    return hit.data as T;
  }
  return null;
}

export async function fetchCachedJson<T>(url: string, ttlMs = DEFAULT_TTL_MS): Promise<T> {
  const now = Date.now();
  const hit = clientCache.get(url);

  // Fresh cache hit: instant return
  if (hit && now < hit.expiresAt) {
    return hit.data as T;
  }

  // Stale-while-revalidate: return cached data immediately and refresh silently in background
  if (hit && now < hit.staleUntil) {
    if (!inflightFetches.has(url)) {
      const bg = fetch(url)
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as T;
          clientCache.set(url, {
            data,
            expiresAt: Date.now() + ttlMs,
            staleUntil: Date.now() + ttlMs * 4,
          });
          if (url === '/api/bootstrap') writeStoredBootstrap(data);
        })
        .catch(() => {})
        .finally(() => {
          inflightFetches.delete(url);
        });
      inflightFetches.set(url, bg);
    }
    return hit.data as T;
  }

  const inflight = inflightFetches.get(url);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const req = fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `Request failed (${res.status})`);
      }
      const data = (await res.json()) as T;
      clientCache.set(url, {
        data,
        expiresAt: Date.now() + ttlMs,
        staleUntil: Date.now() + ttlMs * 4,
      });
      if (url === '/api/bootstrap') writeStoredBootstrap(data);
      return data;
    })
    .finally(() => {
      inflightFetches.delete(url);
    });

  inflightFetches.set(url, req);
  return req;
}

export function prefetchJson(url: string, ttlMs = DEFAULT_TTL_MS): void {
  const hit = clientCache.get(url);
  if (hit && Date.now() < hit.expiresAt) return;
  if (inflightFetches.has(url)) return;
  void fetchCachedJson(url, ttlMs).catch(() => {});
}

export function invalidateClientCache(prefix?: string): void {
  if (!prefix) {
    clientCache.clear();
    try {
      sessionStorage.removeItem(BOOTSTRAP_STORAGE_KEY);
    } catch {
      // ignore
    }
    return;
  }
  if (prefix.startsWith('/api/bootstrap')) {
    try {
      sessionStorage.removeItem(BOOTSTRAP_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  for (const key of clientCache.keys()) {
    if (key.startsWith(prefix)) clientCache.delete(key);
  }
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}
