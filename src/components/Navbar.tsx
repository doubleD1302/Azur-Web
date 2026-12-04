import { useEffect, useState, type MouseEvent } from 'react';
import { smoothScrollToSection } from '../hooks/useMotion';
import { GITHUB_RELEASES_URL } from '../services/githubSync';
import type { SyncState } from '../types/release';
import { GameIcon } from './GameIcon';
import { SocialIcon } from './SocialIcon';

interface NavbarProps {
  syncState: SyncState;
  onRefresh: () => void;
  scrollProgress: number;
  activeSection: string;
}

const NAV_ITEMS = [
  { id: 'download', label: 'Tải về' },
  { id: 'guide', label: 'Cách cài' },
  { id: 'changelog', label: 'Bản mới' },
  { id: 'faq', label: 'Hỏi đáp' },
] as const;

export function Navbar({
  syncState,
  onRefresh,
  scrollProgress,
  activeSection,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    smoothScrollToSection(id);
  };

  const versionLabel = syncState.data?.latest.version
    ? `v${syncState.data.latest.version}`
    : '…';

  const statusText = syncState.syncing ? 'Đang kiểm tra…' : 'Đã cập nhật mới nhất';

  const dotClass = syncState.syncing
    ? 'azur-status-dot--syncing'
    : syncState.source === 'live'
      ? 'azur-status-dot--live'
      : 'azur-status-dot--muted';

  return (
    <header className={`azur-nav ${scrolled ? 'azur-nav--scrolled' : ''}`}>
      <div className="azur-container azur-nav-inner">
        <a
          href="#top"
          onClick={handleNavClick('top')}
          className="azur-brand"
          aria-label="Azur Promilia Việt Hóa"
        >
          <img
            src="./assets/brand/logo-wordmark.png"
            alt="Azur Promilia"
            className="azur-brand-logo"
          />
          <span className="azur-brand-meta">
            <span>Việt Hóa</span>
            <span className="azur-brand-sep" aria-hidden="true" />
            <span className="azur-brand-ver">{versionLabel}</span>
          </span>
        </a>

        <nav className="azur-nav-links" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={handleNavClick(item.id)}
              className={`azur-nav-link ${activeSection === item.id ? 'azur-nav-link--active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="azur-nav-actions">
          <button
            type="button"
            className={`azur-sync-pill ${syncState.syncing ? 'azur-sync-pill--syncing' : ''}`}
            onClick={onRefresh}
            disabled={syncState.syncing}
            title="Kiểm tra phiên bản mới nhất"
          >
            <span className={`azur-status-dot ${dotClass}`} aria-hidden="true" />
            <span>{statusText}</span>
            <GameIcon
              name="refresh"
              size={14}
              className={syncState.syncing ? 'azur-icon-spin' : ''}
            />
          </button>

          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="azur-repo-btn"
            aria-label="Mở trang phát hành trên GitHub"
          >
            <SocialIcon brand="github" size={16} />
            <span className="azur-repo-btn-label">GitHub</span>
          </a>
        </div>
      </div>

      <div className="azur-nav-progress-track" aria-hidden="true">
        {syncState.syncing ? (
          <div className="azur-nav-sync-scan" />
        ) : (
          <div
            className="azur-nav-progress-bar"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        )}
      </div>
    </header>
  );
}
