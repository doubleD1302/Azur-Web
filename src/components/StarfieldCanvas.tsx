import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMotion';

type StarTone = 'celestial' | 'astral' | 'nebula' | 'starlight';

interface StarMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  depth: number;
  tone: StarTone;
}

/**
 * Pre-renders a soft radial starlight sprite once per tone (zero ctx.shadowBlur).
 * Adds subtle 4-point Polaris cross-rays on 'celestial' and 'astral' sprites.
 */
function createStarSprite(coreRgba: string, midRgba: string, crossRay: boolean): HTMLCanvasElement {
  const size = 36;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const c = off.getContext('2d');
  if (!c) return off;

  const half = size / 2;
  const grad = c.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, coreRgba);
  grad.addColorStop(0.24, midRgba);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  c.fillStyle = grad;
  c.fillRect(0, 0, size, size);

  if (crossRay) {
    c.save();
    c.translate(half, half);
    c.fillStyle = coreRgba;
    c.globalAlpha = 0.65;
    c.beginPath();
    c.ellipse(0, 0, half * 0.82, 0.9, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(0, 0, 0.9, half * 0.82, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  return off;
}

/**
 * Full-viewport Azur Promilia celestial starlight atmosphere.
 * Sprite-cached (zero shadowBlur, zero click explosions), mobile DPR capped,
 * scroll-velocity updraft, visibility pause, and reduced-motion safe.
 */
export function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const sprites: Record<StarTone, HTMLCanvasElement> = {
      celestial: createStarSprite('rgba(232, 250, 255, 1)', 'rgba(78, 196, 255, 0.68)', true),
      astral: createStarSprite('rgba(255, 248, 226, 0.96)', 'rgba(228, 192, 114, 0.56)', true),
      nebula: createStarSprite('rgba(224, 236, 255, 0.9)', 'rgba(116, 158, 255, 0.46)', false),
      starlight: createStarSprite('rgba(244, 248, 255, 0.86)', 'rgba(196, 214, 240, 0.24)', false),
    };

    let width = 0;
    let height = 0;
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;

    const particles: StarMote[] = [];

    const spawn = (randomY: boolean): StarMote => {
      const roll = Math.random();
      const tone: StarTone =
        roll < 0.38
          ? 'celestial'
          : roll < 0.58
            ? 'astral'
            : roll < 0.78
              ? 'nebula'
              : 'starlight';
      const depth = tone === 'starlight' ? 0.38 + Math.random() * 0.42 : 0.65 + Math.random() * 0.85;
      const maxLife = 300 + Math.random() * 360;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 18 + Math.random() * 48,
        vx: (Math.random() - 0.44) * 0.18 * depth,
        vy: -(0.12 + Math.random() * 0.32) * depth,
        size: tone === 'starlight' ? 3.2 + Math.random() * 3.2 : 5 + Math.random() * 7.5,
        alpha: tone === 'starlight' ? 0.14 + Math.random() * 0.24 : 0.2 + Math.random() * 0.44,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife,
        depth,
        tone,
      };
    };

    const resize = () => {
      const isMobile = window.innerWidth <= 780;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = isMobile ? 20 : 40;
      while (particles.length < targetCount) {
        particles.push(spawn(true));
      }
      if (particles.length > targetCount) {
        particles.length = targetCount;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || width <= 0 || height <= 0) return;
      pointerX = (e.clientX / width - 0.5) * 15;
      pointerY = (e.clientY / height - 0.5) * 10;
    };

    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollBoost = Math.max(-5, Math.min(5, scrollBoost + dy * 0.038));
    };

    const draw = () => {
      rafId = 0;
      if (document.visibilityState === 'hidden') return;

      ctx.clearRect(0, 0, width, height);
      scrollBoost *= 0.9;
      smoothPx += (pointerX - smoothPx) * 0.06;
      smoothPy += (pointerY - smoothPy) * 0.06;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx + Math.sin(p.life * 0.016 + i) * 0.12 * p.depth;
        p.y += p.vy - scrollBoost * (0.2 + p.depth * 0.22);

        if (
          p.life >= p.maxLife ||
          p.y < -30 ||
          p.y > height + 90 ||
          p.x < -30 ||
          p.x > width + 30
        ) {
          particles[i] = spawn(false);
          continue;
        }

        const progress = p.life / p.maxLife;
        const fade =
          progress < 0.18
            ? progress / 0.18
            : progress > 0.76
              ? (1 - progress) / 0.24
              : 1;
        const twinkle = 0.8 + 0.2 * Math.sin(p.life * 0.065 + i * 1.9);
        const opacity = p.alpha * fade * twinkle;

        const px = p.x + smoothPx * p.depth;
        const py = p.y + smoothPy * p.depth;
        const r = p.size * (0.86 + 0.14 * twinkle);

        ctx.globalAlpha = opacity;
        ctx.drawImage(sprites[p.tone], px - r, py - r, r * 2, r * 2);
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && !rafId) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    rafId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return <canvas ref={canvasRef} className="azur-starfield-canvas" aria-hidden="true" />;
}
