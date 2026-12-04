/**
 * Pure release parsing helpers — zero runtime imports so the Node snapshot script
 * (`scripts/sync-github.mjs`, Node ≥ 22.18 type stripping) can import this file directly.
 */
import type {
  Announcement,
  GitHubApiAsset,
  GitHubApiRelease,
  OfficialGameInfo,
  ReleaseAsset,
  ReleaseEntry,
} from '../types/release';

export const GH_OWNER = 'Airbone2107';
export const GH_REPO = 'AzurPromiliaVietnameseTranslation';
export const GITHUB_REPO = `${GH_OWNER}/${GH_REPO}`;
export const GH_BRANCH = 'main';
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`;
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const GITHUB_API_RELEASES_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=12`;
export const RAW_NOTICES_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/${GH_BRANCH}/launcher/notifications.json`;
export const RAW_OFFICIAL_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/${GH_BRANCH}/launcher/official_android.json`;
export const ALLOWED_DOWNLOAD_PREFIX = `https://github.com/${GITHUB_REPO}/releases/download/`;

export const APK_PATTERN = /^AzurPromilia-LocalADB-v?([\d.]+)\.apk$/i;
export const PACK_PATTERN = /^AzurPromilia-Android-RES(\d+)\.azurvh$/i;

export function compareSemver(a: string, b: string): number {
  const pa = String(a).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function extractDigestSha256(digest?: string | null): string | null {
  if (!digest) return null;
  const match = String(digest).match(/^sha256:([a-fA-F0-9]{64})$/);
  return match ? match[1].toLowerCase() : null;
}

export function isTrustedDownloadUrl(url: unknown): url is string {
  return typeof url === 'string' && url.startsWith(ALLOWED_DOWNLOAD_PREFIX);
}

export function isSafeHttpsUrl(url?: string | null): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    return new URL(url.trim()).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Parses `SHA256SUMS.txt` lines (`<hex>  <file>` or `<hex> *<file>`). */
export function parseShaSums(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of String(text || '').split(/\r?\n/)) {
    const m = raw.trim().match(/^([a-fA-F0-9]{64})\s+\*?(.+)$/);
    if (m) out[m[2].trim()] = m[1].toLowerCase();
  }
  return out;
}

function toAsset(a: GitHubApiAsset, sums?: Record<string, string>): ReleaseAsset {
  return {
    name: a.name,
    size: Number.isFinite(a.size) ? a.size : 0,
    downloadUrl: a.browser_download_url,
    sha256: extractDigestSha256(a.digest) ?? sums?.[a.name] ?? null,
    downloadCount: typeof a.download_count === 'number' ? a.download_count : null,
    updatedAt: a.updated_at ?? null,
  };
}

/**
 * Converts one GitHub API release into a portal entry. Returns `null` when the release
 * is a draft or has no trusted Local ADB APK asset.
 */
export function parseRelease(
  release: GitHubApiRelease,
  shaSums?: Record<string, string>
): ReleaseEntry | null {
  if (!release || release.draft) return null;
  const assets = (Array.isArray(release.assets) ? release.assets : []).filter(
    (a) => a && typeof a.name === 'string' && isTrustedDownloadUrl(a.browser_download_url)
  );

  const apkCandidates = assets
    .map((a) => ({ a, m: a.name.match(APK_PATTERN) }))
    .filter((x): x is { a: GitHubApiAsset; m: RegExpMatchArray } => Boolean(x.m))
    .sort((x, y) => compareSemver(y.m[1], x.m[1]));
  const apkRaw = apkCandidates[0]?.a ?? null;
  if (!apkRaw) return null;

  const packRaw = assets.find((a) => PACK_PATTERN.test(a.name)) ?? null;
  const tag = String(release.tag_name || '').trim() || `v${apkCandidates[0].m[1]}`;
  const version = tag.replace(/^v/i, '') || apkCandidates[0].m[1];

  let resVersion: string | null = null;
  if (packRaw) resVersion = packRaw.name.match(PACK_PATTERN)?.[1] ?? null;
  if (!resVersion && release.body) {
    const m = release.body.match(/RES\s*`?(\d{6,})`?/i);
    if (m) resVersion = m[1];
  }

  const apk = toAsset(apkRaw, shaSums);
  const pack = packRaw ? toAsset(packRaw, shaSums) : null;
  const totalDownloads = assets.reduce(
    (sum, a) => sum + (/\.(apk|azurvh)$/i.test(a.name) ? a.download_count ?? 0 : 0),
    0
  );

  return {
    tag,
    version,
    name: (release.name || '').trim() || version,
    htmlUrl: isSafeHttpsUrl(release.html_url) ? (release.html_url as string) : `${GITHUB_RELEASES_URL}/tag/${tag}`,
    publishedAt: release.published_at ?? null,
    body: typeof release.body === 'string' ? release.body : '',
    resVersion,
    apk,
    pack,
    totalDownloads,
  };
}

/** Parses a list of releases, dropping prereleases/drafts, newest version first. */
export function parseReleaseList(
  list: GitHubApiRelease[],
  shaSums?: Record<string, string>
): ReleaseEntry[] {
  const stable = (Array.isArray(list) ? list : []).filter((r) => r && !r.draft && !r.prerelease);
  return stable
    .map((r) => parseRelease(r, shaSums))
    .filter((r): r is ReleaseEntry => r !== null)
    .sort((a, b) => compareSemver(b.version, a.version));
}

export function parseAnnouncements(raw: unknown): { version: string | null; items: Announcement[] } {
  if (!raw || typeof raw !== 'object') return { version: null, items: [] };
  const obj = raw as { version?: unknown; announcements?: unknown };
  const items = Array.isArray(obj.announcements) ? obj.announcements : [];
  return {
    version: typeof obj.version === 'string' ? obj.version : null,
    items: items
      .filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === 'object')
      .map((x, i) => ({
        id: typeof x.id === 'string' ? x.id : `notice-${i}`,
        title: typeof x.title === 'string' ? x.title : 'Thông báo',
        date: typeof x.date === 'string' ? x.date : null,
        body: typeof x.body === 'string' ? x.body : '',
        platforms: Array.isArray(x.platforms) ? x.platforms.filter((p): p is string => typeof p === 'string') : [],
      }))
      .slice(0, 12),
  };
}

export function parseOfficial(raw: unknown): OfficialGameInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  return {
    gamePackage: typeof o.game_package === 'string' ? o.game_package : 'com.Yostar.AzurpromiliaJP',
    clientVersion: typeof o.client_game_version === 'string' ? o.client_game_version : null,
    resourceVersion: typeof o.resource_version === 'string' ? o.resource_version : null,
  };
}

/* ------------------------------ Safe text rendering ------------------------------ */

export type InlineToken =
  | { type: 'text'; text: string }
  | { type: 'strong'; text: string }
  | { type: 'em'; text: string }
  | { type: 'code'; text: string }
  | { type: 'link'; label: string; href: string };

/**
 * Tokenizes a single line of Markdown-ish text into safe tokens (bold, inline code,
 * https links). No HTML is ever produced, so release notes cannot inject markup.
 */
export function tokenizeInline(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|(https:\/\/[^\s<>()]+[^\s<>().,;!?])|\*([^*\s][^*]*?)\*/g;
  let last = 0;
  for (const m of String(input || '').matchAll(re)) {
    const start = m.index ?? 0;
    if (start > last) tokens.push({ type: 'text', text: input.slice(last, start) });
    if (m[1] !== undefined) tokens.push({ type: 'strong', text: m[1] });
    else if (m[2] !== undefined) tokens.push({ type: 'code', text: m[2] });
    else if (m[3] !== undefined && m[4] !== undefined) {
      tokens.push(isSafeHttpsUrl(m[4]) ? { type: 'link', label: m[3], href: m[4] } : { type: 'text', text: m[3] });
    } else if (m[5] !== undefined) {
      tokens.push({ type: 'link', label: m[5], href: m[5] });
    } else if (m[6] !== undefined) {
      tokens.push({ type: 'em', text: m[6] });
    }
    last = start + m[0].length;
  }
  if (last < input.length) tokens.push({ type: 'text', text: input.slice(last) });
  return tokens;
}

export interface NoteBlock {
  kind: 'p' | 'li' | 'h';
  text: string;
}

export function parseNoteBlocks(body: string): NoteBlock[] {
  return String(body || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line): NoteBlock => {
      if (/^#{1,6}\s+/.test(line)) return { kind: 'h', text: line.replace(/^#{1,6}\s+/, '') };
      if (/^[-*•]\s+/.test(line)) return { kind: 'li', text: line.replace(/^[-*•]\s+/, '') };
      return { kind: 'p', text: line };
    });
}

/* ------------------------------ Formatting ------------------------------ */

export function formatBytes(bytes: number | null | undefined): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return '—';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1).replace('.', ',')} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatViNumber(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('vi-VN').format(value);
}

export function formatViDate(iso: string | null | undefined, withTime = false): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(d);
}

export function relativeViTime(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return '';
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return '';
  const diff = Math.max(0, now - t);
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'vừa xong';
  if (min < 60) return `${min} phút trước`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} ngày trước`;
  return formatViDate(iso);
}
