import { memo } from 'react';

interface CelestialWaveCanvasProps {
  active?: boolean;
  className?: string;
}

/**
 * Pure GPU-composited vector SVG harmonic wave replacing WebGL shader compilation:
 * - Zero WebGL context / VRAM overhead, zero JS rAF callbacks, instant render on weak GPUs.
 * - Gently glides via CSS transform on capable devices, static crisp wave in 'lite' mode.
 */
export const CelestialWaveCanvas = memo(function CelestialWaveCanvas({
  active = true,
  className = '',
}: CelestialWaveCanvasProps) {
  return (
    <div
      className={`azur-wave-svg-wrap ${active ? 'azur-wave-svg-wrap--active' : ''} ${className}`}
      aria-hidden="true"
    >
      <svg
        className="azur-wave-svg"
        viewBox="0 0 480 26"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 13 Q 30 4, 60 13 T 120 13 T 180 13 T 240 13 T 300 13 T 360 13 T 420 13 T 480 13"
          stroke="rgba(132, 227, 255, 0.72)"
          strokeWidth="1.5"
        />
        <path
          d="M0 13 Q 40 21, 80 13 T 160 13 T 240 13 T 320 13 T 400 13 T 480 13"
          stroke="rgba(220, 190, 118, 0.42)"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
});
