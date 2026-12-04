import { memo, useCallback, useRef, useState } from 'react';
import { ANDROID_GUIDE_STEPS, COMMON_TROUBLES, OEM_NOTES } from '../data/content';
import { useScrollReveal, useSectionParallax } from '../hooks/useMotion';
import { GameIcon } from './GameIcon';
import { SafeText } from './SafeText';

export const GuideSection = memo(function GuideSection() {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.04);
  const timelineRef = useRef<HTMLOListElement | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [showOem, setShowOem] = useState(false);
  const [showTroubles, setShowTroubles] = useState(false);

  const handleTimelineProgress = useCallback((progress: number) => {
    const nextIdx = Math.min(
      ANDROID_GUIDE_STEPS.length - 1,
      Math.floor(progress * ANDROID_GUIDE_STEPS.length)
    );
    setActiveStepIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  }, []);

  useSectionParallax(timelineRef, handleTimelineProgress);

  return (
    <section
      id="guide"
      ref={ref}
      className={`azur-section azur-guide-section azur-reveal ${
        visible ? 'azur-reveal--visible' : ''
      }`}
    >
      <div className="azur-container">
        <div className="azur-section-head">
          <div className="azur-section-title-row">
            <span className="azur-accent-bar" aria-hidden="true" />
            <h2 className="azur-section-title">CÁCH CÀI TIẾNG VIỆT</h2>
            <span className="azur-beam-fill" aria-hidden="true" />
          </div>
          <p className="azur-section-sub">
            Chỉ mất khoảng 2 phút cho lần đầu tiên. Từ những lần cập nhật sau bạn chỉ cần bấm 1 nút.
          </p>
        </div>

        <ol ref={timelineRef} className="azur-timeline">
          <span className="azur-timeline-rail" aria-hidden="true">
            <span className="azur-timeline-rail-fill" />
          </span>

          {ANDROID_GUIDE_STEPS.map((step, idx) => {
            const lit = idx <= activeStepIdx;
            return (
              <li
                key={step.num}
                className={`azur-timeline-row azur-reveal-item ${
                  lit ? 'azur-timeline-row--active' : ''
                }`}
                style={{ transitionDelay: `${idx * 60}ms` }}
              >
                <div className={`azur-step-ring ${lit ? 'azur-step-ring--active' : ''}`}>
                  <span>{step.num}</span>
                </div>
                <div className="azur-timeline-body">
                  <h3 className="azur-step-title">{step.title}</h3>
                  <ul className="azur-step-bullets">
                    {step.bullets.map((line, i) => (
                      <li key={i}>
                        <SafeText text={line} />
                      </li>
                    ))}
                  </ul>
                  {step.note && (
                    <p className="azur-step-note">
                      <strong>Mẹo nhỏ:</strong> <SafeText text={step.note} />
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="azur-guide-drawers">
          <div className="azur-oem-drawer">
            <button
              type="button"
              className="azur-oem-toggle"
              aria-expanded={showOem}
              onClick={() => setShowOem((v) => !v)}
            >
              <span className="azur-oem-toggle-label">
                <GameIcon name="warning" size={16} className="azur-icon-astral" />
                <span>Lưu ý thêm nếu bạn dùng máy Xiaomi, OPPO, Realme hoặc Samsung</span>
              </span>
              <span className={`azur-chevron ${showOem ? 'azur-chevron--open' : ''}`}>▼</span>
            </button>

            <div
              className={`azur-collapse ${showOem ? 'azur-collapse--open' : ''}`}
              aria-hidden={!showOem}
            >
              <div className="azur-collapse-inner">
                <div className="azur-oem-ledger" aria-label="Lưu ý theo từng hãng điện thoại">
                  {OEM_NOTES.map((item) => (
                    <div key={item.oem} className="azur-oem-entry">
                      <div className="azur-oem-head">
                        <span className="azur-oem-name">{item.oem}</span>
                        <span className="azur-oem-os">{item.os}</span>
                      </div>
                      <p className="azur-oem-tip">
                        <SafeText text={item.tip} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="azur-oem-drawer azur-oem-drawer--cyan">
            <button
              type="button"
              className="azur-oem-toggle azur-oem-toggle--cyan"
              aria-expanded={showTroubles}
              onClick={() => setShowTroubles((v) => !v)}
            >
              <span className="azur-oem-toggle-label">
                <GameIcon name="info" size={16} className="azur-icon-cyan" />
                <span>Cách xử lý nhanh nếu gặp vướng mắc lúc cài đặt</span>
              </span>
              <span className={`azur-chevron ${showTroubles ? 'azur-chevron--open' : ''}`}>▼</span>
            </button>

            <div
              className={`azur-collapse ${showTroubles ? 'azur-collapse--open' : ''}`}
              aria-hidden={!showTroubles}
            >
              <div className="azur-collapse-inner">
                <div className="azur-oem-ledger" aria-label="Cách xử lý nhanh khi gặp vướng mắc">
                  {COMMON_TROUBLES.map((item, idx) => (
                    <div key={idx} className="azur-oem-entry azur-oem-entry--cyan">
                      <div className="azur-oem-head">
                        <span className="azur-error-title">{item.title}</span>
                      </div>
                      <p className="azur-oem-tip">
                        <SafeText text={item.fix} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
