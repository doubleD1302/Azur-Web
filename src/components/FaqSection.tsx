import { useState } from 'react';
import { FAQ_ITEMS } from '../data/content';
import { useScrollReveal } from '../hooks/useMotion';

export function FaqSection() {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.04);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="faq"
      ref={ref}
      className={`azur-section azur-faq-section azur-reveal ${
        visible ? 'azur-reveal--visible' : ''
      }`}
    >
      <div className="azur-container">
        <div className="azur-section-head">
          <div className="azur-section-title-row">
            <span className="azur-accent-bar" aria-hidden="true" />
            <h2 className="azur-section-title">CÂU HỎI THƯỜNG GẶP</h2>
            <span className="azur-beam-fill" aria-hidden="true" />
          </div>
          <p className="azur-section-sub">
            Bấm vào từng câu hỏi để xem giải đáp chi tiết về cài đặt, bảo mật VNeID và cập nhật.
          </p>
        </div>

        {/* Open numbered hairline index — zero stacked rectangular card boxes */}
        <div className="azur-faq-index">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openIndex === idx;
            const num = String(idx + 1).padStart(2, '0');
            return (
              <div
                key={idx}
                className={`azur-faq-row azur-reveal-item ${open ? 'azur-faq-row--open' : ''}`}
                style={{ transitionDelay: `${idx * 42}ms` }}
              >
                <button
                  type="button"
                  className="azur-faq-trigger"
                  aria-expanded={open}
                  onClick={() => setOpenIndex(open ? null : idx)}
                >
                  <span className="azur-faq-num" aria-hidden="true">
                    {num}
                  </span>
                  <span className="azur-faq-q">{item.q}</span>
                  <span
                    className={`azur-faq-plus ${open ? 'azur-faq-plus--open' : ''}`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                <div
                  className={`azur-collapse ${open ? 'azur-collapse--open' : ''}`}
                  aria-hidden={!open}
                >
                  <div className="azur-collapse-inner">
                    <div className="azur-faq-answer">{item.a}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
