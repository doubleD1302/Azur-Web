import { memo, useEffect, useRef, type MouseEvent } from 'react';
import {
  smoothScrollToSection,
  useLitePerfMode,
  useSectionParallax,
} from '../hooks/useMotion';
import { formatBytes, formatViDate } from '../services/githubSync';
import type { SyncState } from '../types/release';
import { CelestialWaveCanvas } from './CelestialWaveCanvas';
import { GameIcon } from './GameIcon';

interface HeroSectionProps {
  syncState: SyncState;
  revealed: boolean;
}

export const HeroSection = memo(function HeroSection({
  syncState,
  revealed,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const liteMode = useLitePerfMode();
  useSectionParallax(heroRef);

  const data = syncState.data;
  const latest = data?.latest;
  const apk = latest?.apk;

  // Desktop mouse parallax disabled automatically on weak devices & touch screens
  useEffect(() => {
    if (liteMode) return;
    const el = heroRef.current;
    if (!el) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const animate = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      el.style.setProperty('--hero-px', currentX.toFixed(3));
      el.style.setProperty('--hero-py', currentY.toFixed(3));

      if (Math.abs(targetX - currentX) > 0.004 || Math.abs(targetY - currentY) > 0.004) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      schedule();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [liteMode]);

  const jumpTo = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    smoothScrollToSection(id);
  };

  return (
    <section
      id="top"
      ref={heroRef}
      className={`azur-hero ${revealed ? 'azur-hero--revealed' : ''}`}
    >
      <div className="azur-hero-backdrop" aria-hidden="true">
        <div className="azur-hero-sky-layer">
          <img
            src="./assets/art/hero-keyart.webp"
            alt=""
            className="azur-hero-sky"
            decoding="async"
          />
        </div>
        <div className="azur-hero-scrim" />
        <div className="azur-hero-cosmos-glow" />
        <img
          src="./assets/ui/compass-ring.png"
          alt=""
          className="azur-hero-compass"
          decoding="async"
        />

        <div className="azur-hero-focal-wrap">
          <img
            src="./assets/art/hero-focal.webp"
            alt=""
            className="azur-hero-focal"
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <div className="azur-hero-bottom-fade" />
      </div>

      <div className="azur-container azur-hero-content">
        <div className="azur-hero-copy">
          <div className="azur-hero-kicker azur-enter azur-enter--1">
            <img
              src="./assets/ui/star-polaris.png"
              alt=""
              aria-hidden="true"
              className="azur-hero-kicker-mark"
              decoding="async"
            />
            <span>Bản dịch Tiếng Việt dành cho Android</span>
          </div>

          <h1 className="azur-hero-title azur-enter azur-enter--1">
            VIỆT HÓA
            <span className="azur-hero-title-accent">AZUR PROMILIA</span>
          </h1>

          <p className="azur-hero-lead azur-enter azur-enter--2">
            Ứng dụng cài Tiếng Việt cho Azur Promilia ngay trên điện thoại Android. Không cần cắm
            máy tính, không cần Root máy — tải về làm theo vài bước đơn giản là vào chơi ngay.
          </p>

          <div className="azur-hero-actions azur-enter azur-enter--3">
            <a
              href={apk?.downloadUrl ?? '#download'}
              download={apk?.name}
              className="azur-cosmos-btn azur-cosmos-btn--primary azur-btn-shimmer"
            >
              <span className="azur-cosmos-sigil" aria-hidden="true">
                <img src="./assets/ui/star-polaris.png" alt="" decoding="async" />
              </span>
              <span className="azur-btn-meta">
                <span className="azur-btn-title">Tải ứng dụng Việt hóa</span>
                <span className="azur-btn-sub">
                  {latest && apk
                    ? `Bản v${latest.version} · ${formatBytes(apk.size)}`
                    : 'Đang lấy link tải mới nhất…'}
                </span>
              </span>
              <span className="azur-cosmos-orbit" aria-hidden="true" />
              <span className="azur-cosmos-stars" aria-hidden="true" />
            </a>

            <a
              href="#guide"
              onClick={jumpTo('guide')}
              className="azur-cosmos-btn azur-cosmos-btn--site"
            >
              <GameIcon name="guide" size={18} />
              <span className="azur-btn-meta">
                <span className="azur-btn-title">Xem cách cài đặt</span>
                <span className="azur-btn-sub">5 bước dễ làm trên điện thoại</span>
              </span>
              <span className="azur-cosmos-stars" aria-hidden="true" />
            </a>
          </div>

          <div className="azur-starlight-ribbon azur-enter azur-enter--4">
            <GameIcon name="shield" size={16} className="azur-starlight-ribbon-icon" />
            <span>
              Cài xong ứng dụng sẽ <strong>tự tắt chế độ gỡ lỗi</strong> để bạn mở VNeID và Ngân
              hàng bình thường.
            </span>
          </div>
        </div>
      </div>

      <div className="azur-container">
        <div
          className="azur-ledger azur-enter azur-enter--5"
          role="region"
          aria-label="Thông tin nhanh về bản Việt hóa"
        >
          <div className="azur-ledger-grid">
            <div className="azur-ledger-cell">
              <div className="azur-ledger-top">
                <span className="azur-ledger-index">01</span>
                <span className="azur-ledger-label">Phiên bản mới nhất</span>
              </div>
              <div className="azur-ledger-value azur-ledger-value--accent">
                {latest ? `v${latest.version}` : '—'}
              </div>
              <div className="azur-ledger-meta">
                <span>Cập nhật {formatViDate(latest?.publishedAt ?? apk?.updatedAt)}</span>
              </div>
            </div>

            <div className="azur-ledger-cell">
              <div className="azur-ledger-top">
                <span className="azur-ledger-index">02</span>
                <span className="azur-ledger-label">Thiết bị hỗ trợ</span>
              </div>
              <div className="azur-ledger-value">Android 11+</div>
              <div className="azur-ledger-meta">
                <span>Dành cho game bản tiếng Nhật</span>
              </div>
            </div>

            <div className="azur-ledger-cell">
              <div className="azur-ledger-top">
                <span className="azur-ledger-index">03</span>
                <span className="azur-ledger-label">Nội dung đã dịch</span>
              </div>
              <div className="azur-ledger-value">Đầy đủ 100%</div>
              <div className="azur-ledger-bar" aria-hidden="true">
                <span className="azur-ledger-bar-primary" style={{ width: '76%' }} />
                <span className="azur-ledger-bar-secondary" style={{ width: '24%' }} />
              </div>
              <div className="azur-ledger-meta">
                <span>Cốt truyện, hội thoại &amp; giao diện</span>
              </div>
            </div>

            <div className="azur-ledger-cell">
              <div className="azur-ledger-top">
                <span className="azur-ledger-index">04</span>
                <span className="azur-ledger-label">Tự động cập nhật</span>
              </div>
              <div className="azur-ledger-value">
                <span
                  className={`azur-hud-beacon ${
                    syncState.source === 'live'
                      ? 'azur-hud-beacon--live'
                      : 'azur-hud-beacon--muted'
                  }`}
                  aria-hidden="true"
                />
                <span>Ngay trong app</span>
              </div>
              <div className="azur-ledger-meta">
                <span>Có bản mới không cần tải lại tệp</span>
              </div>
              <div className="azur-ledger-wave-bar" aria-hidden="true">
                <CelestialWaveCanvas active={revealed} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
