import { useCallback, useEffect, useRef, useState } from 'react';
import { ChangelogSection } from './components/ChangelogSection';
import { CompanionWidget } from './components/CompanionWidget';
import { DownloadDeck } from './components/DownloadDeck';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { GuideSection } from './components/GuideSection';
import { HeroSection } from './components/HeroSection';
import { LoadingScreen } from './components/LoadingScreen';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { isLitePerfMode, useScrollMetrics } from './hooks/useMotion';
import { loadSnapshot, syncWithGitHub } from './services/githubSync';
import type { PortalData, SyncState } from './types/release';

const SECTION_IDS = ['top', 'download', 'guide', 'changelog', 'faq'] as const;

export function App() {
  const baselineRef = useRef<PortalData | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const navHeaderRef = useRef<HTMLElement | null>(null);
  const activeId = useScrollMetrics(SECTION_IDS, progressBarRef, navHeaderRef);

  const [fontsReady, setFontsReady] = useState(() => isLitePerfMode());
  const [heroArtReady, setHeroArtReady] = useState(() => isLitePerfMode());
  const [introFinished, setIntroFinished] = useState(false);

  const [syncState, setSyncState] = useState<SyncState>({
    status: 'loading',
    source: 'snapshot',
    syncing: true,
    data: null,
    lastCheckedAt: null,
    errorMessage: null,
  });

  useEffect(() => {
    if (isLitePerfMode()) {
      setFontsReady(true);
      setHeroArtReady(true);
      return;
    }

    let active = true;
    if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (active) setFontsReady(true);
      });
    } else {
      setFontsReady(true);
    }

    const heroImg = new Image();
    heroImg.onload = () => {
      if (active) setHeroArtReady(true);
    };
    heroImg.onerror = () => {
      if (active) setHeroArtReady(true);
    };
    heroImg.src = './assets/art/hero-focal.webp';

    return () => {
      active = false;
    };
  }, []);

  const runSync = useCallback(async (force: boolean) => {
    setSyncState((prev) => ({ ...prev, syncing: true, errorMessage: null }));
    try {
      let baseline = baselineRef.current;
      if (!baseline) {
        baseline = await loadSnapshot();
        baselineRef.current = baseline;
        if (baseline) {
          const initialData = baseline;
          setSyncState((prev) => ({
            ...prev,
            status: 'ready',
            data: prev.data ?? initialData,
            lastCheckedAt: prev.lastCheckedAt ?? initialData.syncedAt,
          }));
        }
      }

      const result = await syncWithGitHub(baseline, { force });
      setSyncState({
        status: 'ready',
        source: result.source,
        syncing: false,
        data: result.data,
        lastCheckedAt: result.checkedAt,
        errorMessage: null,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kiểm tra phiên bản mới.';
      setSyncState((prev) => ({
        ...prev,
        status: prev.data ? 'ready' : 'error',
        syncing: false,
        errorMessage: msg,
      }));
    }
  }, []);

  useEffect(() => {
    void runSync(false);
  }, [runSync]);

  const handleRefresh = useCallback(() => {
    void runSync(true);
  }, [runSync]);

  const handleLoaderFinished = useCallback(() => {
    setIntroFinished(true);
  }, []);

  const dataReady = syncState.status === 'ready' || syncState.status === 'error';

  return (
    <>
      <LoadingScreen
        fontsReady={fontsReady}
        heroArtReady={heroArtReady}
        dataReady={dataReady}
        onFinished={handleLoaderFinished}
      />

      <StarfieldCanvas />

      <Navbar
        syncState={syncState}
        onRefresh={handleRefresh}
        activeSection={activeId}
        progressBarRef={progressBarRef}
        headerRef={navHeaderRef}
      />

      <main className="azur-page-flow">
        <HeroSection syncState={syncState} revealed={introFinished} />
        <DownloadDeck syncState={syncState} />
        <GuideSection />
        <ChangelogSection syncState={syncState} />
        <FaqSection />
      </main>

      <Footer data={syncState.data} />
      <CompanionWidget data={syncState.data} />
      <MobileBottomNav activeSection={activeId} />
    </>
  );
}

export default App;
