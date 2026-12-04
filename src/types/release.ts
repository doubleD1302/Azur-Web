export interface ReleaseAsset {
  name: string;
  size: number;
  downloadUrl: string;
  sha256: string | null;
  downloadCount: number | null;
  updatedAt: string | null;
}

export interface ReleaseEntry {
  tag: string;
  version: string;
  name: string;
  htmlUrl: string;
  publishedAt: string | null;
  body: string;
  resVersion: string | null;
  apk: ReleaseAsset | null;
  pack: ReleaseAsset | null;
  totalDownloads: number;
}

export interface Announcement {
  id: string;
  title: string;
  date: string | null;
  body: string;
  platforms: string[];
}

export interface OfficialGameInfo {
  gamePackage: string;
  clientVersion: string | null;
  resourceVersion: string | null;
}

export interface PortalData {
  schema: 1;
  repository: string;
  syncedAt: string;
  latest: ReleaseEntry;
  releases: ReleaseEntry[];
  announcements: Announcement[];
  noticeVersion: string | null;
  official: OfficialGameInfo | null;
}

export type SyncSource = 'live' | 'cached' | 'snapshot';

export interface SyncState {
  status: 'loading' | 'ready' | 'error';
  source: SyncSource;
  syncing: boolean;
  data: PortalData | null;
  lastCheckedAt: string | null;
  errorMessage: string | null;
}

export interface GitHubApiAsset {
  name: string;
  size: number;
  download_count?: number;
  updated_at?: string;
  browser_download_url: string;
  digest?: string | null;
}

export interface GitHubApiRelease {
  tag_name: string;
  name?: string | null;
  html_url?: string;
  published_at?: string | null;
  body?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  assets?: GitHubApiAsset[];
}
