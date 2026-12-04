import type { GitHubApiRelease, PortalData, SyncSource } from '../types/release';
import {
  GITHUB_API_RELEASES_URL,
  GITHUB_REPO,
  RAW_NOTICES_URL,
  RAW_OFFICIAL_URL,
  parseAnnouncements,
  parseOfficial,
  parseReleaseList,
} from './releaseParser';

export * from './releaseParser';

const CACHE_KEY = 'azur_px_gh_releases_v2';
const CACHE_TTL_MS = 3 * 60 * 1000;

interface CachedRecord {
  etag: string | null;
  fetchedAt: number;
  releases: GitHubApiRelease[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function readCache(storage: StorageLike | null): CachedRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedRecord;
    if (!parsed || typeof parsed.fetchedAt !== 'number' || !Array.isArray(parsed.releases)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(storage: StorageLike | null, rec: CachedRecord): void {
  try {
    storage?.setItem(CACHE_KEY, JSON.stringify(rec));
  } catch {
    /* quota / private mode */
  }
}

export function detectVisitorPlatform(ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): 'android' | 'ios' | 'desktop' {
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  return 'desktop';
}

export async function loadSnapshot(fetchImpl: typeof fetch = fetch): Promise<PortalData | null> {
  try {
    const res = await fetchImpl('./data/github-snapshot.json', { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = (await res.json()) as PortalData;
    return data && data.latest ? data : null;
  } catch {
    return null;
  }
}

async function fetchJsonSoft(fetchImpl: typeof fetch, url: string): Promise<unknown | null> {
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 10_000);
    try {
      const r = await fetchImpl(url, { cache: 'no-cache', signal: ctl.signal });
      return r.ok ? await r.json() : null;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

/** Merges fresh release list + optional notice/official data onto the baseline snapshot. */
export function buildPortalData(
  releasesRaw: GitHubApiRelease[] | null,
  noticesRaw: unknown,
  officialRaw: unknown,
  baseline: PortalData | null
): PortalData {
  const parsed = releasesRaw ? parseReleaseList(releasesRaw) : [];
  // Keep SHA-256 from the snapshot (it may carry SHA256SUMS data) when the API digest is missing.
  if (baseline) {
    for (const r of parsed) {
      const base = baseline.releases.find((b) => b.tag === r.tag);
      if (!base) continue;
      if (r.apk && !r.apk.sha256 && base.apk?.name === r.apk.name) r.apk.sha256 = base.apk.sha256;
      if (r.pack && !r.pack.sha256 && base.pack?.name === r.pack.name) r.pack.sha256 = base.pack.sha256;
    }
  }
  const releases = parsed.length ? parsed : baseline?.releases ?? [];
  const latest = releases[0] ?? baseline?.latest;
  if (!latest) throw new Error('Không tìm thấy tệp Launcher APK nào trên GitHub Releases.');

  const notices = parseAnnouncements(noticesRaw);
  const official = parseOfficial(officialRaw);

  return {
    schema: 1,
    repository: GITHUB_REPO,
    syncedAt: new Date().toISOString(),
    latest,
    releases,
    announcements: notices.items.length ? notices.items : baseline?.announcements ?? [],
    noticeVersion: notices.version ?? baseline?.noticeVersion ?? null,
    official: official ?? baseline?.official ?? null,
  };
}

export interface SyncResult {
  data: PortalData;
  source: SyncSource;
  checkedAt: string;
}

/**
 * Live sync in the visitor's browser: GitHub Releases API with ETag conditional requests
 * (304 responses do not consume rate limit), plus raw JSON for notices and the official
 * resource version. Falls back to localStorage cache, then to the build-time snapshot.
 */
export async function syncWithGitHub(
  baseline: PortalData | null,
  options: { force?: boolean; fetchImpl?: typeof fetch; storage?: StorageLike | null } = {}
): Promise<SyncResult> {
  const fetchFn = options.fetchImpl ?? fetch;
  const storage = options.storage === undefined ? defaultStorage() : options.storage;
  const cached = readCache(storage);
  const now = Date.now();
  const checkedAt = new Date(now).toISOString();

  const sidecars = Promise.all([fetchJsonSoft(fetchFn, RAW_NOTICES_URL), fetchJsonSoft(fetchFn, RAW_OFFICIAL_URL)]);

  if (!options.force && cached && now - cached.fetchedAt < CACHE_TTL_MS) {
    const [n, o] = await sidecars;
    return { data: buildPortalData(cached.releases, n, o, baseline), source: 'cached', checkedAt: new Date(cached.fetchedAt).toISOString() };
  }

  let releases: GitHubApiRelease[] | null = null;
  let source: SyncSource = 'snapshot';
  let lastError: Error | null = null;

  try {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    if (cached?.etag) headers['If-None-Match'] = cached.etag;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 12_000);
    let res: Response;
    try {
      res = await fetchFn(GITHUB_API_RELEASES_URL, { headers, signal: ctl.signal, cache: 'no-store' });
    } finally {
      clearTimeout(timer);
    }
    if (res.status === 304 && cached) {
      writeCache(storage, { ...cached, fetchedAt: now });
      releases = cached.releases;
      source = 'live';
    } else if (res.ok) {
      const body = (await res.json()) as GitHubApiRelease[];
      if (!Array.isArray(body)) throw new Error('Phản hồi GitHub không hợp lệ.');
      releases = body;
      source = 'live';
      writeCache(storage, { etag: res.headers.get('ETag') ?? res.headers.get('etag'), fetchedAt: now, releases: body });
    } else {
      lastError = new Error(`GitHub API HTTP ${res.status}`);
    }
  } catch (err) {
    lastError = err instanceof Error ? err : new Error(String(err));
  }

  if (!releases && cached) {
    releases = cached.releases;
    source = 'cached';
  }

  const [noticesRaw, officialRaw] = await sidecars;

  if (releases) {
    try {
      const data = buildPortalData(releases, noticesRaw, officialRaw, baseline);
      return { data, source, checkedAt: source === 'cached' && cached ? new Date(cached.fetchedAt).toISOString() : checkedAt };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  if (baseline) {
    return { data: buildPortalData(null, noticesRaw, officialRaw, baseline), source: 'snapshot', checkedAt: baseline.syncedAt };
  }
  throw lastError ?? new Error('Không thể đồng bộ dữ liệu phiên bản từ GitHub.');
}
