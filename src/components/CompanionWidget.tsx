import { useState } from 'react';
import { smoothScrollToSection } from '../hooks/useMotion';
import { GITHUB_REPO_URL } from '../services/githubSync';
import type { PortalData } from '../types/release';
import { GameIcon } from './GameIcon';
import { PlatformIcon } from './PlatformIcon';
import { SocialIcon } from './SocialIcon';

interface CompanionWidgetProps {
  data: PortalData | null;
}

export function CompanionWidget({ data }: CompanionWidgetProps) {
  const [open, setOpen] = useState(false);
  const latest = data?.latest;
  const apk = latest?.apk;

  return (
    <div className="azur-companion-dock">
      {open && (
        <div className="azur-companion-card" role="dialog" aria-label="Lối tắt nhanh">
          <div className="azur-companion-head">
            <span className="azur-companion-title">Lối tắt nhanh</span>
            <button
              type="button"
              className="azur-companion-close"
              aria-label="Đóng lối tắt"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>
          <div className="azur-companion-actions">
            {apk && (
              <a
                href={apk.downloadUrl}
                download={apk.name}
                className="azur-companion-action"
              >
                <span>Tải về cho Android (v{latest.version})</span>
                <PlatformIcon platform="android" size={16} />
              </a>
            )}
            <a
              href="#guide"
              className="azur-companion-action"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                smoothScrollToSection('guide');
              }}
            >
              <span>Xem cách cài đặt</span>
              <GameIcon name="guide" size={14} />
            </a>
            <a
              href="#faq"
              className="azur-companion-action"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                smoothScrollToSection('faq');
              }}
            >
              <span>Câu hỏi thường gặp</span>
              <GameIcon name="info" size={14} />
            </a>
            <a
              href={`${GITHUB_REPO_URL}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className="azur-companion-action"
            >
              <span>Báo lỗi / Góp ý</span>
              <SocialIcon brand="issues" size={15} />
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        className="azur-companion-fab"
        aria-label={open ? 'Đóng lối tắt nhanh' : 'Mở lối tắt nhanh'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        title="Lối tắt nhanh"
      >
        <img src="./assets/brand/companion.png" alt="Lối tắt Azur Promilia" />
      </button>
    </div>
  );
}
