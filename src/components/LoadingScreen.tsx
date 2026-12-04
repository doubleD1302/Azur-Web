import { memo, useEffect, useRef, useState } from 'react';
import { useLitePerfMode, usePrefersReducedMotion } from '../hooks/useMotion';

export interface LoadingProgressInput {
  fontsReady: boolean;
  heroArtReady: boolean;
  dataReady: boolean;
}

export function computeLoadingTarget(input: LoadingProgressInput): number {
  let pct = 14;
  if (input.fontsReady) pct += 22;
  if (input.heroArtReady) pct += 32;
  if (input.dataReady) pct += 32;
  return Math.min(100, pct);
}

export function describeLoadingStage(input: LoadingProgressInput): string {
  if (!input.heroArtReady || !input.fontsReady) {
    return 'Đang nạp giao diện & phông chữ…';
  }
  if (!input.dataReady) {
    return 'Đang kiểm tra phiên bản từ GitHub…';
  }
  return 'Sẵn sàng';
}

interface LoadingScreenProps {
  fontsReady: boolean;
  heroArtReady: boolean;
  dataReady: boolean;
  onFinished: () => void;
}

const EXIT_REVEAL_MS = 320;
const EXIT_TOTAL_MS = 760;

export const LoadingScreen = memo(function LoadingScreen({
  fontsReady,
  heroArtReady,
  dataReady,
  onFinished,
}: LoadingScreenProps) {
  const reducedMotion = usePrefersReducedMotion();
  const liteMode = useLitePerfMode();
  const fastExit = reducedMotion || liteMode;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [displayPct, setDisplayPct] = useState(fastExit ? 100 : 12);
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>('loading');
  const [minHoldPassed, setMinHoldPassed] = useState(fastExit);
  const [safetyUnlocked, setSafetyUnlocked] = useState(false);

  const allReady = (fontsReady && heroArtReady && dataReady) || safetyUnlocked;
  const targetPct = allReady
    ? 100
    : computeLoadingTarget({ fontsReady, heroArtReady, dataReady });
  const stageText = allReady
    ? displayPct >= 99
      ? 'Sẵn sàng'
      : 'Đang mở trang…'
    : describeLoadingStage({ fontsReady, heroArtReady, dataReady });

  useEffect(() => {
    if (phase !== 'loading') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [phase]);

  useEffect(() => {
    const maxTimer = window.setTimeout(() => {
      setSafetyUnlocked(true);
      setDisplayPct(100);
    }, 1800);
    return () => window.clearTimeout(maxTimer);
  }, []);

  useEffect(() => {
    if (fastExit) {
      setMinHoldPassed(true);
      return;
    }
    const minTimer = window.setTimeout(() => setMinHoldPassed(true), 380);
    return () => window.clearTimeout(minTimer);
  }, [fastExit]);

  useEffect(() => {
    if (fastExit) return;
    const el = rootRef.current;
    if (!el) return;
    const update = () => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const dy = -0.2 * h;
      const angle = (Math.atan2(dy, w) * 180) / Math.PI;
      const len = Math.sqrt(w * w + dy * dy) + 4;
      el.style.setProperty('--cut-angle', `${angle.toFixed(3)}deg`);
      el.style.setProperty('--cut-len', `${len.toFixed(1)}px`);
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, [fastExit]);

  useEffect(() => {
    if (fastExit) {
      setDisplayPct(100);
      return;
    }
    let rafId = 0;
    const tick = () => {
      setDisplayPct((prev) => {
        if (prev >= targetPct) return prev;
        const delta = Math.max(1.8, (targetPct - prev) * 0.2);
        const next = Math.min(targetPct, prev + delta);
        if (next < targetPct) rafId = window.requestAnimationFrame(tick);
        return next;
      });
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [targetPct, fastExit]);

  useEffect(() => {
    if (phase !== 'loading') return;
    if (allReady && minHoldPassed && displayPct >= 99.2) {
      setDisplayPct(100);
      setPhase('exiting');
    }
  }, [allReady, minHoldPassed, displayPct, phase]);

  useEffect(() => {
    if (phase !== 'exiting') return;
    const revealMs = fastExit ? 0 : EXIT_REVEAL_MS;
    const totalMs = fastExit ? 120 : EXIT_TOTAL_MS;
    const revealTimer = window.setTimeout(() => onFinished(), revealMs);
    const doneTimer = window.setTimeout(() => setPhase('done'), totalMs);
    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase, fastExit, onFinished]);

  if (phase === 'done') return null;

  const roundedPct = Math.round(displayPct);

  return (
    <div
      ref={rootRef}
      className={`azur-loader ${allReady ? 'azur-loader--ready' : ''} ${
        phase === 'exiting' ? 'azur-loader--exiting' : ''
      } ${fastExit ? 'azur-loader--lite' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Đang tải trang ${roundedPct}%`}
      data-testid="azur-loading-screen"
    >
      <div className="azur-loader-half azur-loader-half--top" aria-hidden="true" />
      <div className="azur-loader-half azur-loader-half--bottom" aria-hidden="true" />

      <div className="azur-loader-core">
        <img
          src="./assets/brand/logo-full.webp"
          alt="Azur Promilia"
          className="azur-loader-logo"
          decoding="async"
        />

        <div className="azur-loader-meter">
          <div className="azur-loader-track" aria-hidden="true">
            <div
              className="azur-loader-fill"
              style={{ transform: `scaleX(${displayPct / 100})` }}
            />
          </div>
          <div className="azur-loader-row">
            <span className="azur-loader-stage">{stageText}</span>
            <span className="azur-loader-pct">{String(roundedPct).padStart(3, '0')}</span>
          </div>
        </div>
      </div>

      {!fastExit && <div className="azur-loader-slash" aria-hidden="true" />}
    </div>
  );
});
