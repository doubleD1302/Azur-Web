import { memo, useState } from 'react';
import { smoothScrollToSection } from '../hooks/useMotion';
import type { PortalData } from '../types/release';
import { GameIcon } from './GameIcon';
import { PlatformIcon } from './PlatformIcon';
import { DEV_SUPPORT_FB_URL, SocialIcon, TRANSLATOR_FB_URL } from './SocialIcon';

interface CompanionWidgetProps {
  data: PortalData | null;
}

export const CompanionWidget = memo(function CompanionWidget({ data }: CompanionWidgetProps) {
  const [open, setOpen] = useState(false);
  const latest = data?.latest;
  const apk = latest?.apk;

  return (
    <div className="azur-companion-dock">
      {open && (
        <div className="azur-companion-card" role="dialog" aria-label="Lối tắt nhanh">
          <div className="azur-companion-head">
            <span className="azur-companion-title">Lối tắt &amp; Hỗ trợ</span>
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
              href={DEV_SUPPORT_FB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="azur-companion-action"
            >
              <span>Dev &amp; Support (Facebook)</span>
              <SocialIcon brand="facebook" size={14} />
            </a>
            <a
              href={TRANSLATOR_FB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="azur-companion-action"
            >
              <span>Dịch giả (Facebook)</span>
              <SocialIcon brand="facebook" size={14} />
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
        title="Lối tắt & Hỗ trợ"
      >
        <img src="./assets/brand/companion.png" alt="Lối tắt Azur Promilia" decoding="async" />
      </button>
    </div>
  );
});
