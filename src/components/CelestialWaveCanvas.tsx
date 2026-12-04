import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMotion';

interface CelestialWaveCanvasProps {
  active?: boolean;
  className?: string;
}

const VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;

void main() {
  float x = v_uv.x * 18.84955 + u_time * 1.55;
  float primary = sin(x) * 0.22 + sin(x * 0.52 - u_time * 0.8) * 0.12;
  float secondary = sin(x * 1.35 + 1.4 - u_time * 0.55) * 0.16;

  float y1 = 0.5 + primary;
  float y2 = 0.5 + secondary;

  float d1 = abs(v_uv.y - y1);
  float d2 = abs(v_uv.y - y2);

  float core1 = 1.0 - smoothstep(0.014, 0.048, d1);
  float halo1 = (1.0 - smoothstep(0.02, 0.22, d1)) * 0.36;
  float core2 = (1.0 - smoothstep(0.014, 0.055, d2)) * 0.52;

  float edgeFade = smoothstep(0.0, 0.16, v_uv.x) * smoothstep(1.0, 0.84, v_uv.x);
  vec3 cyan = vec3(0.38, 0.82, 1.0);
  vec3 gold = vec3(0.91, 0.79, 0.48);

  vec3 col = cyan * (core1 * 1.15 + halo1) + gold * core2;
  float alpha = clamp((core1 + halo1 + core2 * 0.75) * edgeFade, 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
`;

function compileProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  gl.shaderSource(vs, VERTEX_SHADER);
  gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.shaderSource(fs, FRAGMENT_SHADER);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

/**
 * Dual-harmonic celestial starlight wave (cyan + astral gold) anchoring the
 * Hero Telemetry Ledger, with WebGL primary path and lightweight 2D fallback.
 */
export function CelestialWaveCanvas({ active = true, className = '' }: CelestialWaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let disposed = false;
    const startTs = performance.now();

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    });

    if (gl) {
      const program = compileProgram(gl);
      if (program) {
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW
        );

        const posLoc = gl.getAttribLocation(program, 'a_pos');
        const uTime = gl.getUniformLocation(program, 'u_time');

        const resize = () => {
          const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth <= 780 ? 1.5 : 2);
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(1, Math.round(rect.width * dpr));
          const h = Math.max(1, Math.round(rect.height * dpr));
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          gl.viewport(0, 0, w, h);
        };

        const renderFrame = (now: number) => {
          rafId = 0;
          if (disposed || document.visibilityState === 'hidden') return;
          resize();

          const elapsed = reducedMotion ? 1.2 : (now - startTs) * 0.001;
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(program);
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
          gl.uniform1f(uTime, elapsed);
          gl.drawArrays(gl.TRIANGLES, 0, 6);

          if (!reducedMotion) {
            rafId = window.requestAnimationFrame(renderFrame);
          }
        };

        const onVisibility = () => {
          if (document.visibilityState === 'visible' && !rafId && !reducedMotion) {
            rafId = window.requestAnimationFrame(renderFrame);
          }
        };

        renderFrame(startTs);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
          disposed = true;
          if (rafId) window.cancelAnimationFrame(rafId);
          document.removeEventListener('visibilitychange', onVisibility);
          gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
        };
      }
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw2d = (now: number) => {
      rafId = 0;
      if (disposed || document.visibilityState === 'hidden') return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const t = reducedMotion ? 1.2 : (now - startTs) * 0.0015;
      ctx.beginPath();
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const y = h * (0.5 + Math.sin(u * 18.8 + t) * 0.24);
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo(u * w, y);
      }
      ctx.strokeStyle = 'rgba(98, 208, 255, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw2d);
      }
    };

    draw2d(startTs);
    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, reducedMotion]);

  return <canvas ref={canvasRef} className={`azur-wave-canvas ${className}`} aria-hidden="true" />;
}
