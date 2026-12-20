#!/usr/bin/env node
/**
 * Builds `public/data/github-snapshot.json` — the offline / rate-limit fallback the site
 * shows before (or instead of) the live GitHub sync in the visitor's browser.
 *
 * Requires Node ≥ 22.18 (native TypeScript type stripping) because it imports the exact
 * same parser the website uses: `src/services/releaseParser.ts`.
 *   GITHUB_TOKEN=... node scripts/sync-github.mjs
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GITHUB_API_RELEASES_URL,
  GITHUB_REPO,
  RAW_NOTICES_URL,
  RAW_OFFICIAL_URL,
  parseAnnouncements,
  parseOfficial,
  parseReleaseList,
  parseShaSums,
} from '../src/services/releaseParser.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = resolve(root, 'public/data/github-snapshot.json');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'azur-viethoa-web-portal-sync',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function getJson(url, h = headers) {
  const res = await fetch(url, { headers: h });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.json();
}

async function getText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': headers['User-Agent'] }, redirect: 'follow' });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.text();
}

async function main() {
  const releasesRaw = await getJson(GITHUB_API_RELEASES_URL);
  if (!Array.isArray(releasesRaw)) throw new Error('GitHub releases response is not an array');

  // Collect SHA256SUMS.txt from every recent release so older entries also carry checksums.
  const sums = {};
  for (const rel of releasesRaw.slice(0, 6)) {
    const sumAsset = (rel.assets || []).find((a) => /^SHA256SUMS\.txt$/i.test(a.name));
    if (!sumAsset) continue;
    try {
      Object.assign(sums, parseShaSums(await getText(sumAsset.browser_download_url)));
    } catch (err) {
      console.warn('  ! SHA256SUMS:', err.message);
    }
  }

  const releases = parseReleaseList(releasesRaw, sums);
  if (!releases.length) throw new Error('No release with a Local ADB APK found');

  const plainHeaders = { 'User-Agent': headers['User-Agent'], 'Cache-Control': 'no-cache' };
  const cb = `?t=${Date.now()}`;
  const [noticesRaw, officialRaw] = await Promise.all([
    getJson(`${RAW_NOTICES_URL}${cb}`, plainHeaders).catch(() => null),
    getJson(`${RAW_OFFICIAL_URL}${cb}`, plainHeaders).catch(() => null),
  ]);
  const notices = parseAnnouncements(noticesRaw);

  let previous = null;
  try {
    previous = JSON.parse(await readFile(outFile, 'utf8'));
  } catch {
    /* first run */
  }

  const snapshot = {
    schema: 1,
    repository: GITHUB_REPO,
    syncedAt: new Date().toISOString(),
    latest: releases[0],
    releases,
    announcements: notices.items.length ? notices.items : previous?.announcements ?? [],
    noticeVersion: notices.version ?? previous?.noticeVersion ?? null,
    official: parseOfficial(officialRaw) ?? previous?.official ?? null,
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
  const l = snapshot.latest;
  console.log(`✔ Snapshot ${l.tag} · APK ${l.apk?.name} · RES ${l.resVersion} · ${releases.length} releases → ${outFile}`);
}

main().catch((err) => {
  console.error('✖ sync-github failed:', err.message);
  process.exit(1);
});
