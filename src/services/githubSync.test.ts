import { describe, expect, it } from 'vitest';
import type { GitHubApiRelease, PortalData } from '../types/release';
import {
  buildPortalData,
  compareSemver,
  detectVisitorPlatform,
  extractDigestSha256,
  formatBytes,
  isTrustedDownloadUrl,
  parseAnnouncements,
  parseNoteBlocks,
  parseRelease,
  parseReleaseList,
  parseShaSums,
  syncWithGitHub,
  tokenizeInline,
  type StorageLike,
} from './githubSync';

const DL = 'https://github.com/Airbone2107/AzurPromiliaVietnameseTranslation/releases/download';
const SHA = 'c0d27b635d8ac252b897738dfa73591e0501449e5032756ee637120bc207009c';

function rel(tag: string, extra: Partial<GitHubApiRelease> = {}): GitHubApiRelease {
  const v = tag.replace(/^v/, '');
  return {
    tag_name: tag,
    name: v,
    html_url: `https://github.com/Airbone2107/AzurPromiliaVietnameseTranslation/releases/tag/${tag}`,
    published_at: '2026-12-03T21:14:19Z',
    body: '- **Mới:** thêm `pageSatiety`',
    assets: [
      { name: `AzurPromilia-LocalADB-v${v}.apk`, size: 67847128, download_count: 5, browser_download_url: `${DL}/${tag}/AzurPromilia-LocalADB-v${v}.apk`, digest: `sha256:${SHA}` },
      { name: 'AzurPromilia-Android-RES3330234.azurvh', size: 51311931, download_count: 2, browser_download_url: `${DL}/${tag}/AzurPromilia-Android-RES3330234.azurvh` },
      { name: 'SHA256SUMS.txt', size: 208, browser_download_url: `${DL}/${tag}/SHA256SUMS.txt` },
    ],
    ...extra,
  };
}

function memStorage(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
}

function jsonRes(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(status === 304 ? null : JSON.stringify(body), { status, headers });
}

describe('release parsing', () => {
  it('compares versions numerically', () => {
    expect(compareSemver('1.1.10.0', '1.1.9.9')).toBeGreaterThan(0);
    expect(compareSemver('v1.1.1.2', '1.1.1.2')).toBe(0);
  });

  it('extracts sha256 digests strictly', () => {
    expect(extractDigestSha256(`sha256:${SHA.toUpperCase()}`)).toBe(SHA);
    expect(extractDigestSha256('md5:abc')).toBeNull();
  });

  it('only trusts release download URLs from the official repository', () => {
    expect(isTrustedDownloadUrl(`${DL}/v1/x.apk`)).toBe(true);
    expect(isTrustedDownloadUrl('https://evil.example/x.apk')).toBe(false);
    expect(isTrustedDownloadUrl('https://github.com/someone/else/releases/download/v1/x.apk')).toBe(false);
  });

  it('parses apk, pack, RES and downloads', () => {
    const r = parseRelease(rel('v1.1.1.2'))!;
    expect(r.version).toBe('1.1.1.2');
    expect(r.apk?.name).toBe('AzurPromilia-LocalADB-v1.1.1.2.apk');
    expect(r.apk?.sha256).toBe(SHA);
    expect(r.pack?.name).toMatch(/RES3330234/);
    expect(r.resVersion).toBe('3330234');
    expect(r.totalDownloads).toBe(7);
  });

  it('ignores untrusted assets and drafts', () => {
    const bad = rel('v9.9.9.9', {
      assets: [{ name: 'AzurPromilia-LocalADB-v9.9.9.9.apk', size: 1, browser_download_url: 'https://evil.example/a.apk' }],
    });
    expect(parseRelease(bad)).toBeNull();
    expect(parseRelease(rel('v1.0.0.0', { draft: true }))).toBeNull();
  });

  it('sorts newest first and skips prereleases', () => {
    const list = parseReleaseList([rel('v1.1.0.1'), rel('v1.2.0.0', { prerelease: true }), rel('v1.1.1.2')]);
    expect(list.map((r) => r.version)).toEqual(['1.1.1.2', '1.1.0.1']);
  });

  it('fills sha256 from SHA256SUMS', () => {
    const sums = parseShaSums(`${SHA}  AzurPromilia-Android-RES3330234.azurvh\n`);
    const r = parseRelease(rel('v1.1.1.2'), sums)!;
    expect(r.pack?.sha256).toBe(SHA);
  });

  it('parses announcements defensively', () => {
    const out = parseAnnouncements({ version: '1.1.1.2', announcements: [{ id: 'A', title: 'T', body: 'B', platforms: ['android', 3] }, null] });
    expect(out.version).toBe('1.1.1.2');
    expect(out.items).toHaveLength(1);
    expect(out.items[0].platforms).toEqual(['android']);
    expect(parseAnnouncements('junk').items).toEqual([]);
  });
});

describe('safe text', () => {
  it('tokenizes bold, code and only https links', () => {
    const t = tokenizeInline('**Mới** `code` [x](javascript:alert(1)) [ok](https://a.b/c) <b>');
    expect(t.find((x) => x.type === 'strong')).toEqual({ type: 'strong', text: 'Mới' });
    expect(t.find((x) => x.type === 'code')).toEqual({ type: 'code', text: 'code' });
    expect(t.filter((x) => x.type === 'link')).toEqual([{ type: 'link', label: 'ok', href: 'https://a.b/c' }]);
    expect(t.some((x) => x.type === 'text' && x.text.includes('<b>'))).toBe(true);
  });

  it('splits note blocks', () => {
    expect(parseNoteBlocks('## Tiêu đề\n- a\n\ntext').map((b) => b.kind)).toEqual(['h', 'li', 'p']);
  });

  it('formats bytes in Vietnamese style', () => {
    expect(formatBytes(67847128)).toBe('64,7 MB');
    expect(formatBytes(0)).toBe('—');
  });

  it('detects platforms', () => {
    expect(detectVisitorPlatform('Mozilla/5.0 (Linux; Android 14)')).toBe('android');
    expect(detectVisitorPlatform('Mozilla/5.0 (iPhone)')).toBe('ios');
    expect(detectVisitorPlatform('Mozilla/5.0 (Windows NT 10.0)')).toBe('desktop');
  });
});

describe('syncWithGitHub', () => {
  const baseline: PortalData = buildPortalData([rel('v1.1.0.1')], null, null, null);

  it('uses live data and stores ETag', async () => {
    const storage = memStorage();
    const fetchImpl = (async (url: string) => {
      if (String(url).includes('api.github.com')) return jsonRes([rel('v1.1.1.2')], 200, { ETag: 'W/"abc"' });
      if (String(url).includes('notifications')) return jsonRes({ version: '1.1.1.2', announcements: [{ id: 'X', title: 'Hi', body: 'B' }] });
      return jsonRes({ game_package: 'com.Yostar.AzurpromiliaJP', resource_version: '3330234' });
    }) as typeof fetch;
    const r = await syncWithGitHub(baseline, { fetchImpl, storage, force: true });
    expect(r.source).toBe('live');
    expect(r.data.latest.version).toBe('1.1.1.2');
    expect(r.data.announcements[0].id).toBe('X');
    expect(r.data.official?.resourceVersion).toBe('3330234');
    expect(storage.map.get('azur_px_gh_releases_v2')).toContain('W/\\"abc\\"');
  });

  it('honours 304 Not Modified with cached releases', async () => {
    const storage = memStorage();
    storage.setItem('azur_px_gh_releases_v2', JSON.stringify({ etag: 'e1', fetchedAt: 0, releases: [rel('v1.1.1.2')] }));
    let sentEtag = '';
    const fetchImpl = (async (url: string, init?: RequestInit) => {
      if (String(url).includes('api.github.com')) {
        sentEtag = (init?.headers as Record<string, string>)['If-None-Match'];
        return jsonRes(null, 304);
      }
      return jsonRes(null, 404);
    }) as typeof fetch;
    const r = await syncWithGitHub(baseline, { fetchImpl, storage });
    expect(sentEtag).toBe('e1');
    expect(r.source).toBe('live');
    expect(r.data.latest.version).toBe('1.1.1.2');
  });

  it('falls back to the snapshot when offline', async () => {
    const fetchImpl = (async () => {
      throw new Error('offline');
    }) as typeof fetch;
    const r = await syncWithGitHub(baseline, { fetchImpl, storage: memStorage() });
    expect(r.source).toBe('snapshot');
    expect(r.data.latest.version).toBe('1.1.0.1');
  });

  it('throws when nothing is available', async () => {
    const fetchImpl = (async () => jsonRes({}, 500)) as typeof fetch;
    await expect(syncWithGitHub(null, { fetchImpl, storage: memStorage() })).rejects.toThrow();
  });
});
