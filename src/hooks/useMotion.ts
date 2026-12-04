import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * Detects constrained hardware (<= 4 CPU cores, <= 4 GB RAM, Save-Data / 2G-3G,
 * or prefers-reduced-motion) so weak phones & integrated-GPU PCs automatically
 * run on the zero-jank 'lite' path.
 */
interface NavigatorPerfHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

let cachedLowEnd: boolean | null = null;
const perfListeners = new Set<(lite: boolean) => void>();

export function detectLowEndHardware(): boolean {
  if (typeof window === 'undefined') return false;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  const nav = window.navigator as NavigatorPerfHints | undefined;
  if (!nav) return false;
  if (nav.connection?.saveData) return true;
  const eff = nav.connection?.effectiveType;
  if (eff === 'slow-2g' || eff === '2g' || eff === '3g') return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) return true;
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) return true;
  return false;
}

function applyPerfDataset(lite: boolean): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.perf = lite ? 'lite' : 'full';
  }
}

export function isLitePerfMode(): boolean {
  if (cachedLowEnd === null) {
    cachedLowEnd = detectLowEndHardware();
    applyPerfDataset(cachedLowEnd);
  }
  return cachedLowEnd;
}

function promoteToLiteMode(): void {
  if (cachedLowEnd === true) return;
  cachedLowEnd = true;
  applyPerfDataset(true);
  for (const fn of perfListeners) fn(true);
}

// One-time lightweight FPS watchdog: if the device struggles (< 36 fps average
// over 24 active frames), automatically switch to lite GPU mode for the session.
let watchdogStarted = false;
function startFpsWatchdog(): void {
  if (watchdogStarted || typeof window === 'undefined' || isLitePerfMode()) return;
  watchdogStarted = true;

  let samples = 0;
  let slowFrames = 0;
  let last = performance.now();

  const probe = (now: number) => {
    if (cachedLowEnd) return;
    const dt = now - last;
    last = now;
    if (document.visibilityState === 'visible' && dt > 4 && dt < 220) {
      samples += 1;
      if (dt > 28) slowFrames += 1;
      if (samples >= 24) {
        if (slowFrames >= 9) promoteToLiteMode();
        return;
      }
    }
    window.requestAnimationFrame(probe);
  };

  window.requestAnimationFrame(probe);
}

export function useLitePerfMode(): boolean {
  const [lite, setLite] = useState(() => isLitePerfMode());

  useEffect(() => {
    startFpsWatchdog();
    const onChange = (next: boolean) => setLite(next);
    perfListeners.add(onChange);

    let media: MediaQueryList | null = null;
    const onMotionChange = () => {
      if (media?.matches) promoteToLiteMode();
    };
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      media = window.matchMedia('(prefers-reduced-motion: reduce)');
      media.addEventListener('change', onMotionChange);
    }

    return () => {
      perfListeners.delete(onChange);
      media?.removeEventListener('change', onMotionChange);
    };
  }, []);

  return lite;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/* ==================== SMOOTH SECTION JUMP ==================== */
let activeScrollCancel: (() => void) | null = null;

export function smoothScrollToSection(id: string): void {
  if (typeof window === 'undefined') return;
  if (activeScrollCancel) {
    activeScrollCancel();
    activeScrollCancel = null;
  }

  const targetY = (() => {
    if (id === 'top') return 0;
    const el = document.getElementById(id);
    if (!el) return 0;
    const navOffset = window.innerWidth <= 780 ? 64 : 74;
    return Math.max(0, el.getBoundingClientRect().top + window.scrollY - navOffset);
  })();

  if (isLitePerfMode()) {
    window.scrollTo(0, targetY);
    return;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 4) return;

  const duration = Math.min(680, Math.max(320, Math.abs(distance) * 0.34));
  const startTime = performance.now();
  let rafId = 0;

  const cancel = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchstart', cancel);
    window.removeEventListener('keydown', cancel);
    activeScrollCancel = null;
  };

  activeScrollCancel = cancel;
  window.addEventListener('wheel', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });
  window.addEventListener('keydown', cancel, { passive: true });

  const step = (now: number) => {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - t, 4);
    window.scrollTo(0, startY + distance * eased);
    if (t < 1) {
      rafId = window.requestAnimationFrame(step);
    } else {
      cancel();
    }
  };

  rafId = window.requestAnimationFrame(step);
}

/* ==================== SCROLL REVEAL ==================== */
export function useScrollReveal<T extends HTMLElement>(threshold = 0.04) {
  const lite = useLitePerfMode();
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(lite);

  useEffect(() => {
    if (lite) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || visible) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: Math.min(0.06, threshold), rootMargin: '80px 0px -8px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, visible, lite]);

  return { ref, visible };
}

/* ==================== ZERO-RERENDER COALESCED SCROLL COORDINATOR ==================== */
interface ParallaxTarget {
  el: HTMLElement;
  onlyReadingProgress: boolean;
  onProgress?: (readingP: number) => void;
}

interface ScrollSnapshot {
  scrollY: number;
  innerHeight: number;
  maxScroll: number;
}

type MetricsSubscriber = (snap: ScrollSnapshot) => void;

const parallaxTargets = new Set<ParallaxTarget>();
const metricsSubscribers = new Set<MetricsSubscriber>();
let coordinatorRaf = 0;
let coordinatorBound = false;
let cachedScrollHeight = 1;
let cachedInnerHeight = 1;
let layoutDirty = true;

function markLayoutDirty() {
  layoutDirty = true;
  scheduleCoordinator();
}

function runCoalescedFrame() {
  coordinatorRaf = 0;
  if (typeof window === 'undefined') return;

  if (layoutDirty) {
    cachedInnerHeight = window.innerHeight || 1;
    cachedScrollHeight = document.documentElement.scrollHeight || cachedInnerHeight;
    layoutDirty = false;
  }

  const vh = cachedInnerHeight;
  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, cachedScrollHeight - vh);
  const skipBgParallax = isLitePerfMode() || window.innerWidth <= 780;

  const measured: Array<{
    target: ParallaxTarget;
    shift: number;
    readingP: number;
    writeParallax: boolean;
  }> = [];

  for (const target of parallaxTargets) {
    if (skipBgParallax && !target.onlyReadingProgress) continue;
    const rect = target.el.getBoundingClientRect();
    // Skip off-screen elements completely
    if (rect.bottom < -120 || rect.top > vh + 120) continue;

    const total = vh + rect.height;
    const clamped = total > 0 ? Math.min(1, Math.max(0, (vh - rect.top) / total)) : 0;
    const shift = (clamped - 0.5) * 2;
    const readingP = Math.min(
      1,
      Math.max(0, (vh * 0.62 - rect.top) / Math.max(1, rect.height * 0.78))
    );
    measured.push({
      target,
      shift,
      readingP,
      writeParallax: !skipBgParallax && !target.onlyReadingProgress,
    });
  }

  for (let i = 0; i < measured.length; i++) {
    const item = measured[i];
    const style = item.target.el.style;
    if (item.writeParallax) {
      style.setProperty('--sec-shift', item.shift.toFixed(3));
    }
    if (item.target.onlyReadingProgress) {
      style.setProperty('--sec-read', item.readingP.toFixed(3));
      item.target.onProgress?.(item.readingP);
    }
  }

  const snap: ScrollSnapshot = { scrollY, innerHeight: vh, maxScroll };
  for (const sub of metricsSubscribers) {
    sub(snap);
  }
}

function scheduleCoordinator() {
  if (!coordinatorRaf && typeof window !== 'undefined') {
    coordinatorRaf = window.requestAnimationFrame(runCoalescedFrame);
  }
}

let bodyResizeObserver: ResizeObserver | null = null;

function ensureCoordinatorBound() {
  if (coordinatorBound || typeof window === 'undefined') return;
  coordinatorBound = true;
  layoutDirty = true;
  window.addEventListener('scroll', scheduleCoordinator, { passive: true });
  window.addEventListener('resize', markLayoutDirty, { passive: true });
  if (typeof ResizeObserver !== 'undefined' && document.body) {
    bodyResizeObserver = new ResizeObserver(() => {
      layoutDirty = true;
      scheduleCoordinator();
    });
    bodyResizeObserver.observe(document.body);
  }
}

function maybeUnbindCoordinator() {
  if (
    coordinatorBound &&
    parallaxTargets.size === 0 &&
    metricsSubscribers.size === 0 &&
    typeof window !== 'undefined'
  ) {
    coordinatorBound = false;
    if (coordinatorRaf) {
      window.cancelAnimationFrame(coordinatorRaf);
      coordinatorRaf = 0;
    }
    window.removeEventListener('scroll', scheduleCoordinator);
    window.removeEventListener('resize', markLayoutDirty);
    bodyResizeObserver?.disconnect();
    bodyResizeObserver = null;
  }
}

export function useSectionParallax(
  ref: RefObject<HTMLElement | null>,
  onProgress?: (progress: number) => void,
  resetKey?: string | number
): void {
  const lite = useLitePerfMode();
  const callbackRef = useRef(onProgress);
  callbackRef.current = onProgress;
  const hasReadingCallback = Boolean(onProgress);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (lite && !hasReadingCallback) {
      el.style.setProperty('--sec-shift', '0');
      return;
    }

    const record: ParallaxTarget = {
      el,
      onlyReadingProgress: hasReadingCallback,
      onProgress: hasReadingCallback ? (p) => callbackRef.current?.(p) : undefined,
    };
    parallaxTargets.add(record);
    ensureCoordinatorBound();
    scheduleCoordinator();

    return () => {
      parallaxTargets.delete(record);
      maybeUnbindCoordinator();
    };
  }, [ref, lite, hasReadingCallback, resetKey]);
}

/**
 * Tracks active section ID and updates the Navbar scroll progress bar + scrolled class
 * directly via DOM refs — ZERO React re-renders during continuous scrolling!
 */
export function useScrollMetrics(
  sectionIds: readonly string[],
  progressBarRef: RefObject<HTMLDivElement | null>,
  navHeaderRef: RefObject<HTMLElement | null>
) {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? 'top');
  const idsRef = useRef(sectionIds);
  idsRef.current = sectionIds;

  useEffect(() => {
    let sectionOffsets: Array<{ id: string; top: number }> = [];
    let offsetsDirty = true;
    let lastScrolledClass = false;

    const recomputeOffsets = () => {
      const sy = window.scrollY;
      sectionOffsets = [];
      for (const id of idsRef.current) {
        if (id === 'top') {
          sectionOffsets.push({ id: 'top', top: 0 });
          continue;
        }
        const el = document.getElementById(id);
        if (el) {
          sectionOffsets.push({ id, top: el.getBoundingClientRect().top + sy });
        }
      }
      offsetsDirty = false;
    };

    const onResize = () => {
      offsetsDirty = true;
    };
    window.addEventListener('resize', onResize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      ro = new ResizeObserver(() => {
        offsetsDirty = true;
      });
      ro.observe(document.body);
    }

    const subscriber: MetricsSubscriber = ({ scrollY, innerHeight, maxScroll }) => {
      if (offsetsDirty || sectionOffsets.length === 0) {
        recomputeOffsets();
      }

      // Direct GPU transform write on progress bar — 0 React re-renders!
      const bar = progressBarRef.current;
      if (bar) {
        const p = Math.min(1, Math.max(0, scrollY / maxScroll));
        bar.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // Direct class toggle on header — 0 React re-renders!
      const nav = navHeaderRef.current;
      const isScrolled = scrollY > 24;
      if (nav && isScrolled !== lastScrolledClass) {
        lastScrolledClass = isScrolled;
        nav.classList.toggle('azur-nav--scrolled', isScrolled);
      }

      const threshold = scrollY + innerHeight * 0.34;
      let current = idsRef.current[0] ?? 'top';
      for (let i = 0; i < sectionOffsets.length; i++) {
        if (sectionOffsets[i].top <= threshold) {
          current = sectionOffsets[i].id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    metricsSubscribers.add(subscriber);
    ensureCoordinatorBound();
    scheduleCoordinator();

    return () => {
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      metricsSubscribers.delete(subscriber);
      maybeUnbindCoordinator();
    };
  }, [progressBarRef, navHeaderRef]);

  return activeId;
}
