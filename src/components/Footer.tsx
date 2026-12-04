import { useRef, type MouseEvent } from 'react';
import { smoothScrollToSection, useSectionParallax } from '../hooks/useMotion';
import { formatBytes, GITHUB_RELEASES_URL, GITHUB_REPO_URL } from '../services/githubSync';
import type { PortalData } from '../types/release';
import { GameIcon } from './GameIcon';
import { PlatformIcon } from './PlatformIcon';
import { SocialIcon } from './SocialIcon';

interface FooterProps {
  data: PortalData | null;
}

export function Footer({ data }: FooterProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  useSectionParallax(footerRef);

  const jump = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    smoothScrollToSection(id);
  };

  const latest = data?.latest;
  const apk = latest?.apk;

  return (
    <footer ref={footerRef} className="azur-footer">
      <div className="azur-footer-art" aria-hidden="true" />
      <div className="azur-footer-veil" aria-hidden="true" />
      <img
        src="./assets/ui/astrolabe-arc.png"
        alt=""
        aria-hidden="true"
        className="azur-footer-astrolabe"
      />

      <div className="azur-container azur-footer-shell">
        <div className="azur-footer-ornament" aria-hidden="true">
          <span className="azur-footer-ornament-line" />
          <img
            src="./assets/ui/star-polaris.png"
            alt=""
            className="azur-footer-ornament-mark"
          />
          <span className="azur-footer-ornament-line azur-footer-ornament-line--right" />
        </div>

        <div className="azur-footer-grid">
          <div className="azur-footer-col azur-footer-col--brand">
            <img
              src="./assets/brand/logo-wordmark.png"
              alt="Azur Promilia"
              className="azur-footer-logo"
            />
            <p className="azur-footer-lead">
              Trang tải chính thức ứng dụng cài Tiếng Việt cộng đồng cho người chơi Azur Promilia
              trên điện thoại Android.
            </p>
            <div className="azur-footer-ver-line">
              <span className="azur-footer-ver-accent">
                Phiên bản {latest ? `v${latest.version}` : '—'}
              </span>
              {apk && (
                <>
                  <span className="azur-ledger-dot" aria-hidden="true" />
                  <span>{formatBytes(apk.size)}</span>
                </>
              )}
              <span className="azur-ledger-dot" aria-hidden="true" />
              <span>Android 11+</span>
            </div>
          </div>

          <nav className="azur-footer-col" aria-label="Điều hướng chân trang">
            <h3 className="azur-footer-heading">Các mục chính</h3>
            <ul className="azur-footer-list">
              <li>
                <a href="#top" onClick={jump('top')} className="azur-footer-nav-link">
                  <GameIcon name="home" size={14} className="azur-footer-link-icon" />
                  <span>Đầu trang</span>
                </a>
              </li>
              <li>
                <a href="#download" onClick={jump('download')} className="azur-footer-nav-link">
                  <GameIcon name="download" size={14} className="azur-footer-link-icon" />
                  <span>Tải ứng dụng</span>
                </a>
              </li>
              <li>
                <a href="#guide" onClick={jump('guide')} className="azur-footer-nav-link">
                  <GameIcon name="guide" size={14} className="azur-footer-link-icon" />
                  <span>Cách cài đặt</span>
                </a>
              </li>
              <li>
                <a href="#changelog" onClick={jump('changelog')} className="azur-footer-nav-link">
                  <GameIcon name="notice" size={14} className="azur-footer-link-icon" />
                  <span>Có gì mới</span>
                </a>
              </li>
              <li>
                <a href="#faq" onClick={jump('faq')} className="azur-footer-nav-link">
                  <GameIcon name="info" size={14} className="azur-footer-link-icon" />
                  <span>Hỏi đáp</span>
                </a>
              </li>
            </ul>
          </nav>

          <div className="azur-footer-col">
            <h3 className="azur-footer-heading">Tải nhanh</h3>
            <ul className="azur-footer-list">
              <li>
                <a
                  href={apk?.downloadUrl ?? '#download'}
                  download={apk?.name}
                  className="azur-footer-nav-link"
                >
                  <PlatformIcon platform="android" size={14} className="azur-footer-link-icon" />
                  <span>Ứng dụng Android {latest ? `(v${latest.version})` : ''}</span>
                </a>
              </li>
              <li>
                <a href="#guide" onClick={jump('guide')} className="azur-footer-nav-link">
                  <GameIcon name="shield" size={14} className="azur-footer-link-icon" />
                  <span>Xem 5 bước cài đặt</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="azur-footer-col">
            <h3 className="azur-footer-heading">Hỗ trợ &amp; Góp ý</h3>
            <ul className="azur-footer-list">
              <li>
                <a
                  href={latest?.htmlUrl ?? GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="azur-footer-nav-link azur-footer-nav-link--brand"
                >
                  <SocialIcon brand="github" size={15} className="azur-footer-link-icon" />
                  <span>Trang phát hành GitHub</span>
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB_REPO_URL}/issues`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="azur-footer-nav-link azur-footer-nav-link--brand"
                >
                  <SocialIcon brand="issues" size={15} className="azur-footer-link-icon" />
                  <span>Báo lỗi / Góp ý bản dịch</span>
                </a>
              </li>
            </ul>
            <p className="azur-footer-note">
              Có bản dịch mới chỉ cần mở ứng dụng bấm cập nhật, không phải tải lại từ đầu.
            </p>
          </div>
        </div>

        <div className="azur-footer-bottom">
          <p className="azur-footer-disclaimer">
            Dự án dịch Tiếng Việt phi lợi nhuận do cộng đồng thực hiện. Không trực thuộc Manjuu hay
            Yostar. Hình ảnh và tài nguyên trò chơi thuộc bản quyền ©Manjuu Co., Ltd. / ©Yostar,
            Inc.
          </p>
          <a href="#top" onClick={jump('top')} className="azur-footer-top-btn">
            <span>Về đầu trang</span>
            <span className="azur-footer-top-arrow" aria-hidden="true">
              ↑
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
