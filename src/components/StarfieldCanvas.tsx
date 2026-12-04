import { memo, useEffect, useRef } from 'react';
import { useLitePerfMode, usePrefersReducedMotion } from '../hooks/useMotion';

type StarTone = 'celestial' | 'astral' | 'starlight';

interface StarMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  tone: StarTone;
}

function createStarSprite(coreRgba: string, midRgba: string): HTMLCanvasElement {
  const size = 24;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const c = off.getContext('2d');
  if (!c) return off;

  const half = size / 2;
  const grad = c.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, coreRgba);
  grad.addColorStop(0.28, midRgba);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  c.fillStyle = grad;
  c.fillRect(0, 0, size, size);
  return off;
}

/**
 * Ultra-lightweight Azur Promilia starfield:
 * - On weak devices ('lite' tier): renders ONE static starlight frame (0% ongoing CPU/GPU).
 * - On capable devices ('full' tier): DPR=1, 30 FPS cap, auto-sleeps when user is idle
 *   for >4s so reading the page consumes 0% background battery/GPU.
 */
export const StarfieldCanvas = memo(function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const liteMode = useLitePerfMode();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const sprites: Record<StarTone, HTMLCanvasElement> = {
      celestial: createStarSprite('rgba(232, 250, 255, 0.95)', 'rgba(78, 196, 255, 0.58)'),
      astral: createStarSprite('rgba(255, 248, 226, 0.92)', 'rgba(228, 192, 114, 0.48)'),
      starlight: createStarSprite('rgba(244, 248, 255, 0.82)', 'rgba(196, 214, 240, 0.2)'),
    };

    let width = 0;
    let height = 0;
    const particles: StarMote[] = [];

    const spawn = (randomY: boolean): StarMote => {
      const roll = Math.random();
      const tone: StarTone = roll < 0.44 ? 'celestial' : roll < 0.68 ? 'astral' : 'starlight';
      const maxLife = 320 + Math.random() * 320;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 16 + Math.random() * 36,
        vx: (Math.random() - 0.45) * 0.16,
        vy: -(0.14 + Math.random() * 0.28),
        size: tone === 'starlight' ? 3 + Math.random() * 2.5 : 4.5 + Math.random() * 5.5,
        alpha: tone === 'starlight' ? 0.18 + Math.random() * 0.22 : 0.24 + Math.random() * 0.36,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife,
        tone,
      };
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.globalAlpha = p.alpha;
        ctx.drawImage(sprites[p.tone], p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      // DPR = 1 saves 75% GPU fill-rate on 2x/3x phone screens with zero visible loss on soft glow sprites
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = width;
      canvas.height = height;

      const isMobile = width <= 780;
      const targetCount = liteMode ? (isMobile ? 10 : 18) : isMobile ? 12 : 22;
      while (particles.length < targetCount) {
        particles.push(spawn(true));
      }
      if (particles.length > targetCount) {
        particles.length = targetCount;
      }

      if (liteMode) {
        drawStatic();
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Weak devices stop right here: 1 crisp static draw, 0 ongoing rAF loops!
    if (liteMode) {
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let rafId = 0;
    let lastDraw = 0;
    let lastActivity = performance.now();

    const wake = () => {
      lastActivity = performance.now();
      if (!rafId && document.visibilityState === 'visible') {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const loop = (now: number) => {
      rafId = 0;
      if (document.visibilityState === 'hidden') return;

      // Auto-sleep after 4.5s of user inactivity so idle reading uses 0% CPU/GPU
      if (now - lastActivity > 4500) return;

      // Cap to ~30 FPS (32ms) so 120Hz/144Hz screens don't burn 4x fill-rate
      if (now - lastDraw < 32) {
        rafId = window.requestAnimationFrame(loop);
        return;
      }
      lastDraw = now;

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += 1.6;
        p.x += p.vx;
        p.y += p.vy;

        if (p.life >= p.maxLife || p.y < -20 || p.x < -20 || p.x > width + 20) {
          particles[i] = spawn(false);
          continue;
        }

        const progress = p.life / p.maxLife;
        const fade =
          progress < 0.18
            ? progress / 0.18
            : progress > 0.78
              ? (1 - progress) / 0.22
              : 1;
        ctx.globalAlpha = p.alpha * fade;
        ctx.drawImage(sprites[p.tone], p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('pointermove', wake, { passive: true });
    document.addEventListener('visibilitychange', wake);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointermove', wake);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [reducedMotion, liteMode]);

  if (reducedMotion) return null;

  return <canvas ref={canvasRef} className="azur-starfield-canvas" aria-hidden="true" />;
});
