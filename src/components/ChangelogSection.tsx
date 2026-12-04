import { memo, useState } from 'react';
import { useScrollReveal, useSectionParallax } from '../hooks/useMotion';
import {
  formatViDate,
  GITHUB_RELEASES_URL,
  parseNoteBlocks,
} from '../services/githubSync';
import type { SyncState } from '../types/release';
import { SafeText } from './SafeText';
import { DEV_SUPPORT_FB_URL, SocialIcon, TRANSLATOR_FB_URL } from './SocialIcon';

interface ChangelogSectionProps {
  syncState: SyncState;
}

function humanizeText(raw: string): string {
  let s = raw;
  s = s.replace(/Android Local ADB Launcher đồng bộ PC/gi, 'Bản cập nhật ứng dụng Việt hóa');
  s = s.replace(/\(`?\d{2}\/\d{2}\/\d{4}\s*#\d+`?\s*·?\s*RES\s*`?\d+`?\)/gi, '');
  s = s.replace(/\(RES\s*`?\d+`?\)/gi, '');
  s = s.replace(/RES\s*`?\d{6,}`?/gi, 'phiên bản game mới nhất');
  s = s.replace(/\(`?sdf_a00`?\/`?sdf_b00`?\)/gi, '');
  s = s.replace(/xử lý đồng nhất bảng sdf_a00\/sdf_b00 không trộn font,?\s*/gi, '');
  s = s.replace(/\(thêm[^)]*page[A-Za-z]+[^)]*\)/gi, '(căn chỉnh gọn đẹp, không tràn chữ)');
  s = s.replace(
    /Bổ sung đủ\s+(\d+)\s*prefab bố cục( giao diện| UI)?/gi,
    'Căn chỉnh đầy đủ $1 khung giao diện trong game'
  );
  s = s.replace(/\b(\d+)\s*prefab bố cục( giao diện| UI)?/gi, 'căn chỉnh $1 khung giao diện trong game');
  s = s.replace(/Tối ưu gói `?\.\w+`? in-place giảm dung lượng APK xuống/gi, 'Thu gọn dung lượng bộ cài chỉ còn');
  s = s.replace(/Tối ưu gói \.\w+ in-place nhẹ gọn hơn/gi, 'Thu gọn dung lượng bộ cài nhẹ hơn');
  s = s.replace(/\bMiB\b/g, 'MB');
  s = s.replace(
    /chuỗi dịch\s*\((\d[\d.]*)\s*dòng thoại 130%\)/gi,
    'dòng dịch Tiếng Việt ($1 câu thoại cốt truyện cỡ chữ rõ dễ đọc)'
  );
  s = s.replace(/chuỗi dịch\s*\(thoại 130%\)/gi, 'dòng dịch Tiếng Việt (cỡ chữ thoại rõ dễ đọc)');
  s = s.replace(/\d[\d./]*\s*chữ tĩnh UI/gi, 'toàn bộ chữ trên menu giao diện');
  s = s.replace(/4 bộ font UVN Vân( đồng nhất| chuẩn Android)?/gi, 'phông chữ Tiếng Việt đồng bộ');
  s = s.replace(
    /hỗ trợ cài\s*&\s*khôi phục gốc \d+ tệp đảo ngược 2 chiều/gi,
    'hỗ trợ cài đặt và quay về bản tiếng Nhật gốc an toàn'
  );
  s = s.replace(
    /hỗ trợ( cài( đặt)?\s*(và|&)\s*)?khôi phục( bản)? gốc( \d+ tệp)?( đảo ngược)? 2 chiều an toàn/gi,
    'hỗ trợ quay về bản tiếng Nhật gốc bất cứ lúc nào'
  );
  s = s.replace(/Sửa lỗi `?E-VER-CHANGED`?,?\s*/gi, 'Tự nhận diện khi game vừa cập nhật phiên bản mới, ');
  s = s.replace(/Local ADB/gi, 'kết nối không dây');
  s = s.replace(/\s{2,}/g, ' ').replace(/\s+([,.:;])/g, '$1');
  return s.trim();
}

export const ChangelogSection = memo(function ChangelogSection({
  syncState,
}: ChangelogSectionProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.04);
  useSectionParallax(ref);
  const [activeTab, setActiveTab] = useState<'changes' | 'notices'>('changes');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = syncState.data;
  const releases = data?.releases ?? (data?.latest ? [data.latest] : []);
  const currentRelease =
    releases[Math.min(selectedIdx, Math.max(0, releases.length - 1))] ?? data?.latest;
  const blocks = parseNoteBlocks(currentRelease?.body ?? '');
  const announcements = (data?.announcements ?? []).slice(0, 3);
  const displayVer = currentRelease?.version ?? '1.1.1.2';

  const introBlocks = blocks.filter((b) => b.kind !== 'li');
  const bulletBlocks = blocks.filter((b) => b.kind === 'li');

  return (
    <section
      id="changelog"
      ref={ref}
      className={`azur-section azur-changelog-section azur-reveal ${
        visible ? 'azur-reveal--visible' : ''
      }`}
    >
      <div className="azur-changelog-bg" aria-hidden="true" />
      <div className="azur-changelog-veil" aria-hidden="true" />
      <span className="azur-changelog-ghost-ver" aria-hidden="true">
        v{displayVer}
      </span>

      <div className="azur-container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="azur-section-head">
          <div className="azur-section-title-row">
            <span className="azur-accent-bar" aria-hidden="true" />
            <h2 className="azur-section-title">CÓ GÌ MỚI TRONG BẢN NÀY</h2>
            <span className="azur-beam-fill" aria-hidden="true" />
          </div>
          <p className="azur-section-sub">
            Tóm tắt những điểm nâng cấp mới nhất của bản dịch Tiếng Việt.
          </p>
        </div>

        <div className="azur-changelog-split">
          <article className="azur-release-editorial azur-reveal-item">
            <div
              className="azur-editorial-tabs"
              role="tablist"
              aria-label="Xem nội dung bản mới hoặc thông báo"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'changes'}
                className={`azur-editorial-tab ${
                  activeTab === 'changes' ? 'azur-editorial-tab--active' : ''
                }`}
                onClick={() => setActiveTab('changes')}
              >
                Điểm mới bản {data?.latest ? `v${data.latest.version}` : ''}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'notices'}
                className={`azur-editorial-tab ${
                  activeTab === 'notices' ? 'azur-editorial-tab--active' : ''
                }`}
                onClick={() => setActiveTab('notices')}
              >
                Thông báo từ nhóm dịch
              </button>
            </div>

            {activeTab === 'changes' ? (
              <div key="changes" className="azur-tab-panel azur-tab-fade" role="tabpanel">
                {releases.length > 1 && (
                  <div className="azur-release-switcher" aria-label="Chọn phiên bản để xem">
                    {releases.slice(0, 4).map((rel, idx) => (
                      <button
                        key={rel.tag}
                        type="button"
                        className={`azur-ver-chip ${
                          idx === selectedIdx ? 'azur-ver-chip--active' : ''
                        }`}
                        onClick={() => setSelectedIdx(idx)}
                      >
                        Bản v{rel.version}
                      </button>
                    ))}
                  </div>
                )}

                <div className="azur-release-meta">
                  <span className="azur-meta-accent">Phiên bản v{displayVer}</span>
                  <span className="azur-ledger-dot" aria-hidden="true" />
                  <span className="azur-meta-muted">
                    Cập nhật ngày {formatViDate(currentRelease?.publishedAt)}
                  </span>
                </div>

                {introBlocks.map((b, i) => (
                  <p key={i} className="azur-release-intro">
                    <SafeText text={humanizeText(b.text)} />
                  </p>
                ))}

                {bulletBlocks.length > 0 && (
                  <ul className="azur-release-bullets">
                    {bulletBlocks.map((b, i) => (
                      <li key={i} className="azur-release-bullet">
                        <SafeText text={humanizeText(b.text)} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div key="notices" className="azur-tab-panel azur-tab-fade" role="tabpanel">
                <div className="azur-notices-list">
                  {announcements.length > 0 ? (
                    announcements.map((item) => (
                      <div key={item.id} className="azur-notice-entry">
                        <div className="azur-release-meta">
                          <span className="azur-meta-accent">{humanizeText(item.title)}</span>
                          {item.date && (
                            <>
                              <span className="azur-ledger-dot" aria-hidden="true" />
                              <span className="azur-meta-muted">{formatViDate(item.date)}</span>
                            </>
                          )}
                        </div>
                        <p className="azur-notice-body">
                          <SafeText text={humanizeText(item.body)} />
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="azur-notice-body">
                      Hiện chưa có thông báo mới. Bạn có thể nhắn trực tiếp qua Facebook bên cạnh nếu
                      cần hỗ trợ.
                    </p>
                  )}
                </div>
              </div>
            )}
          </article>

          <aside
            className="azur-support-rail azur-reveal-item"
            style={{ transitionDelay: '110ms' }}
          >
            <img
              src="./assets/ui/pammy-news.png"
              alt=""
              aria-hidden="true"
              className="azur-support-emblem"
              loading="lazy"
              decoding="async"
            />
            <span className="azur-support-kicker">Nhóm thực hiện &amp; Hỗ trợ</span>
            <h3 className="azur-support-title">Cần hỗ trợ cài đặt hoặc góp ý bản dịch?</h3>
            <p className="azur-support-desc">
              Gặp khó khăn lúc cài đặt, báo lỗi ứng dụng hoặc góp ý câu thoại dịch thuật — bạn có
              thể nhắn trực tiếp qua Facebook bên dưới.
            </p>
            <div className="azur-support-stack">
              <a
                href={DEV_SUPPORT_FB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="azur-capsule-link azur-capsule-link--accent"
              >
                <SocialIcon brand="facebook" size={16} />
                <span>Dev &amp; Support · Facebook</span>
              </a>
              <a
                href={TRANSLATOR_FB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="azur-capsule-link azur-capsule-link--astral"
              >
                <SocialIcon brand="facebook" size={16} />
                <span>Dịch giả · Facebook</span>
              </a>
              <a
                href={currentRelease?.htmlUrl ?? GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="azur-capsule-link"
              >
                <SocialIcon brand="github" size={16} />
                <span>Xem trang phát hành GitHub</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
});
