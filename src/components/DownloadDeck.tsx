import { memo, useRef, useState } from 'react';
import { useScrollReveal, useSectionParallax } from '../hooks/useMotion';
import { copyText } from '../services/clipboard';
import { formatBytes, formatViDate, formatViNumber } from '../services/githubSync';
import type { SyncState } from '../types/release';
import { GameIcon } from './GameIcon';
import { PlatformIcon } from './PlatformIcon';

interface DownloadDeckProps {
  syncState: SyncState;
}

export const DownloadDeck = memo(function DownloadDeck({ syncState }: DownloadDeckProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.04);
  const stageRef = useRef<HTMLElement | null>(null);
  useSectionParallax(stageRef);

  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  const data = syncState.data;
  const latest = data?.latest;
  const apk = latest?.apk;

  const handleCopy = async (value: string) => {
    const ok = await copyText(value);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id="download"
      ref={ref}
      className={`azur-section azur-download-section azur-reveal ${
        visible ? 'azur-reveal--visible' : ''
      }`}
    >
      <div className="azur-container">
        <div className="azur-section-head">
          <div className="azur-section-title-row">
            <span className="azur-accent-bar" aria-hidden="true" />
            <h2 className="azur-section-title">TẢI ỨNG DỤNG VIỆT HÓA</h2>
            <span className="azur-beam-fill" aria-hidden="true" />
          </div>
          <p className="azur-section-sub">
            Bạn chỉ cần tải duy nhất một tệp bên dưới về điện thoại Android và mở lên cài đặt.
          </p>
        </div>

        <article ref={stageRef} className="azur-stage azur-reveal-item">
          <div className="azur-stage-visual">
            <div className="azur-stage-media-frame">
              <div className="azur-stage-parallax">
                <img
                  src="./assets/art/stage-apk.webp"
                  alt="Ứng dụng Azur Promilia Việt Hóa cho Android"
                  className="azur-stage-img"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="azur-stage-media-scrim" aria-hidden="true" />
              <div className="azur-stage-sheen" aria-hidden="true" />

              <div className="azur-stage-float-tags">
                <span className="azur-stage-tag">
                  <PlatformIcon platform="android" size={14} />
                  <span>CHO ĐIỆN THOẠI ANDROID</span>
                </span>
              </div>
            </div>

            <img
              src="./assets/ui/compass-ring.png"
              alt=""
              aria-hidden="true"
              className="azur-stage-ornament"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="azur-stage-info">
            <div className="azur-stage-head">
              <div className="azur-stage-title-row">
                <span className="azur-stage-emblem">
                  <PlatformIcon platform="android" size={22} />
                </span>
                <div>
                  <h3 className="azur-stage-title">Ứng dụng Azur Việt Hóa</h3>
                  <p className="azur-stage-sub">
                    Dùng cho Android 11 trở lên · Đã có sẵn trọn bộ Tiếng Việt bên trong
                  </p>
                </div>
              </div>
              <span className="azur-stage-version">
                {latest ? `v${latest.version}` : '—'}
              </span>
            </div>

            <div className="azur-spec-row">
              <div className="azur-spec-item">
                <span className="azur-spec-k">Dung lượng</span>
                <span className="azur-spec-v">{apk ? formatBytes(apk.size) : '—'}</span>
              </div>
              <div className="azur-spec-item">
                <span className="azur-spec-k">Ngày cập nhật</span>
                <span className="azur-spec-v">
                  {formatViDate(apk?.updatedAt ?? latest?.publishedAt)}
                </span>
              </div>
              <div className="azur-spec-item">
                <span className="azur-spec-k">Lượt tải bản này</span>
                <span className="azur-spec-v">
                  {apk?.downloadCount !== null && apk?.downloadCount !== undefined
                    ? formatViNumber(apk.downloadCount)
                    : '—'}
                </span>
              </div>
            </div>

            <ul className="azur-stage-points">
              <li>
                Cài Tiếng Việt ngay trên điện thoại qua <strong>Wi-Fi</strong>, không cần cắm máy
                tính hay Root máy.
              </li>
              <li>
                Khi có bản dịch mới chỉ cần mở lại ứng dụng bấm <strong>Cập nhật</strong>, không cần
                lên web tải lại.
              </li>
              <li>
                Tự lưu bản dự phòng trước khi cài — có sẵn nút <strong>Về bản gốc</strong> tiếng
                Nhật bất cứ lúc nào.
              </li>
            </ul>

            <div className="azur-stage-actions">
              <a
                href={apk?.downloadUrl ?? '#download'}
                download={apk?.name}
                className="azur-cosmos-btn azur-cosmos-btn--primary azur-btn-shimmer"
                aria-disabled={!apk}
              >
                <span className="azur-cosmos-sigil" aria-hidden="true">
                  <img src="./assets/ui/star-polaris.png" alt="" decoding="async" />
                </span>
                <span className="azur-btn-title">
                  Tải về cho Android{latest ? ` · v${latest.version}` : ''}
                </span>
                <span className="azur-cosmos-orbit" aria-hidden="true" />
                <span className="azur-cosmos-stars" aria-hidden="true" />
              </a>

              <button
                type="button"
                className="azur-hairline-toggle"
                aria-expanded={showDetails}
                onClick={() => setShowDetails((v) => !v)}
              >
                <span>Thông tin tệp tải về</span>
                <span className={`azur-chevron ${showDetails ? 'azur-chevron--open' : ''}`}>
                  ▼
                </span>
              </button>
            </div>

            <div
              className={`azur-collapse ${showDetails ? 'azur-collapse--open' : ''}`}
              aria-hidden={!showDetails}
            >
              <div className="azur-collapse-inner">
                {apk && (
                  <div className="azur-data-drawer">
                    <div className="azur-detail-line">
                      <span className="azur-spec-k">Tên tệp</span>
                      <code className="azur-inline-code">{apk.name}</code>
                    </div>

                    {apk.sha256 && (
                      <div>
                        <div className="azur-spec-k" style={{ marginBottom: 6 }}>
                          Mã kiểm tra tệp gốc (SHA-256)
                        </div>
                        <div className="azur-textbox-field">
                          <code className="azur-hash-code">{apk.sha256}</code>
                          <button
                            type="button"
                            className={`azur-copy-btn ${copied ? 'azur-copy-btn--done' : ''}`}
                            onClick={() => void handleCopy(apk.sha256!)}
                          >
                            <GameIcon name={copied ? 'check' : 'copy'} size={13} />
                            <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
});
