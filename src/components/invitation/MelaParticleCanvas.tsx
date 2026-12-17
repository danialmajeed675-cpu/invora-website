import React, { useEffect, useRef } from 'react';
import type { ParticleEffectMode } from '../../utils/melaArtworks';

interface MelaParticleCanvasProps {
  mode: ParticleEffectMode;
  active: boolean;
  paused?: boolean;
  burstKey?: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  gravity: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface DriftParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  wobblePhase: number;
  alpha: number;
  color: string;
  kind: 'petal' | 'bokeh' | 'lantern' | 'star' | 'ember' | 'confetti';
}

const FIREWORK_COLORS = ['#FDE047', '#FBBF24', '#FB7185', '#FDE68A', '#38BDF8', '#FFFFFF'];
const MARIGOLD_COLORS = ['#F97316', '#FACC15', '#EC4899', '#FB923C', '#FDE047'];
const SHADI_ROSE_COLORS = ['#E11D48', '#FB7185', '#F43F5E', '#FDE047', '#FBBF24'];
const CONFETTI_COLORS = ['#FDE047', '#F472B6', '#38BDF8', '#FBBF24', '#FFFFFF', '#FB7185'];
const JASMINE_COLORS = ['#FFFFFF', '#FFF1F2', '#FDA4AF', '#FEF9C3', '#FDE68A'];
const ANNIVERSARY_COLORS = ['#FDE68A', '#FBBF24', '#FDA4AF', '#FFF1F2', '#FFFFFF'];

export const MelaParticleCanvas: React.FC<MelaParticleCanvasProps> = ({
  mode,
  active,
  paused = false,
  burstKey = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const extraBurstRef = useRef(0);
  useEffect(() => {
    if (burstKey > 0) {
      extraBurstRef.current += 1;
    }
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame = 0;
    let width = 360;
    let height = 640;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 280);
      height = Math.max(rect.height, 400);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const sparks: SparkParticle[] = [];
    const rockets: Rocket[] = [];
    const drifters: DriftParticle[] = [];

    const spawnFireworkBurst = (bx: number, by: number, count = 34, mainColor?: string) => {
      const palette = [
        mainColor || FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        '#FFFFFF',
        '#FDE047',
      ];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 1.3 + Math.random() * 3.4;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: 1.5 + Math.random() * 2.1,
          color: palette[i % palette.length],
          gravity: 0.042,
        });
      }
    };

    const launchRocket = () => {
      rockets.push({
        x: width * (0.18 + Math.random() * 0.64),
        y: height * 0.92,
        vy: -(5.8 + Math.random() * 2.6),
        targetY: height * (0.14 + Math.random() * 0.26),
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        trail: [],
      });
    };

    const seedDrifters = () => {
      drifters.length = 0;
      if (mode === 'mehndi-marigold') {
        for (let i = 0; i < 36; i++) {
          const isEmber = i % 4 === 0;
          drifters.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.65,
            vy: isEmber ? -(0.4 + Math.random() * 0.8) : 0.65 + Math.random() * 1.15,
            size: isEmber ? 2 + Math.random() * 2.2 : 4.5 + Math.random() * 5,
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.045,
            wobblePhase: Math.random() * Math.PI * 2,
            alpha: 0.55 + Math.random() * 0.4,
            color: MARIGOLD_COLORS[i % MARIGOLD_COLORS.length],
            kind: isEmber ? 'ember' : 'petal',
          });
        }
      } else if (mode === 'shadi-royal') {
        for (let i = 0; i < 34; i++) {
          const kind = i % 3 === 0 ? 'bokeh' : i % 5 === 0 ? 'star' : 'petal';
          drifters.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.4) * 0.4,
            vy: kind === 'bokeh' ? -(0.2 + Math.random() * 0.4) : 0.55 + Math.random() * 0.85,
            size: kind === 'bokeh' ? 2.2 + Math.random() * 3.5 : 4 + Math.random() * 4.2,
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.035,
            wobblePhase: Math.random() * Math.PI * 2,
            alpha: 0.45 + Math.random() * 0.45,
            color:
              kind === 'petal'
                ? SHADI_ROSE_COLORS[i % SHADI_ROSE_COLORS.length]
                : '#FDE68A',
            kind,
          });
        }
      } else if (mode === 'birthday-confetti') {
        for (let i = 0; i < 42; i++) {
          const isConfetti = i % 3 !== 0;
          drifters.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.75,
            vy: isConfetti ? 0.9 + Math.random() * 1.4 : -(0.25 + Math.random() * 0.5),
            size: isConfetti ? 4 + Math.random() * 4.5 : 2.5 + Math.random() * 3,
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.08,
            wobblePhase: Math.random() * Math.PI * 2,
            alpha: 0.65 + Math.random() * 0.35,
            color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            kind: isConfetti ? 'confetti' : 'star',
          });
        }
      } else if (mode === 'engagement-jasmine') {
        for (let i = 0; i < 34; i++) {
          const kind = i % 3 === 0 ? 'star' : i % 4 === 0 ? 'bokeh' : 'petal';
          drifters.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.38,
            vy: kind === 'bokeh' ? -(0.2 + Math.random() * 0.4) : 0.45 + Math.random() * 0.75,
            size: kind === 'star' ? 3 + Math.random() * 3.5 : 4 + Math.random() * 4,
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.03,
            wobblePhase: Math.random() * Math.PI * 2,
            alpha: 0.5 + Math.random() * 0.42,
            color: JASMINE_COLORS[i % JASMINE_COLORS.length],
            kind,
          });
        }
      } else if (mode === 'anniversary-candles') {
        for (let i = 0; i < 36; i++) {
          const isPetal = i % 3 === 0;
          const isStar = i % 4 === 0;
          drifters.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.28,
            vy: isPetal ? 0.4 + Math.random() * 0.7 : -(0.25 + Math.random() * 0.5),
            size: isPetal ? 4 + Math.random() * 4 : 2 + Math.random() * 3.4,
            rotation: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 0.025,
            wobblePhase: Math.random() * Math.PI * 2,
            alpha: 0.45 + Math.random() * 0.5,
            color: ANNIVERSARY_COLORS[i % ANNIVERSARY_COLORS.length],
            kind: isPetal ? 'petal' : isStar ? 'star' : 'bokeh',
          });
        }
      } else if (mode === 'sky-lanterns') {
        for (let i = 0; i < 24; i++) {
          const isLantern = i < 9;
          drifters.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.25,
            vy: isLantern ? -(0.35 + Math.random() * 0.55) : -(0.2 + Math.random() * 0.45),
            size: isLantern ? 9 + Math.random() * 7 : 1.5 + Math.random() * 2.5,
            rotation: 0,
            vr: 0,
            wobblePhase: Math.random() * Math.PI * 2,
            alpha: isLantern ? 0.72 + Math.random() * 0.25 : 0.4 + Math.random() * 0.5,
            color: isLantern ? '#FDBA74' : '#FEF08A',
            kind: isLantern ? 'lantern' : 'ember',
          });
        }
      } else if (mode === 'starry-fireworks') {
        for (let i = 0; i < 28; i++) {
          drifters.push({
            x: Math.random() * width,
            y: Math.random() * (height * 0.72),
            vx: 0,
            vy: 0,
            size: 1.4 + Math.random() * 2.4,
            rotation: 0,
            vr: 0,
            wobblePhase: Math.random() * Math.PI * 2,
            alpha: 0.3 + Math.random() * 0.65,
            color: '#FFFBEB',
            kind: 'star',
          });
        }
      }
    };

    seedDrifters();

    if (mode === 'starry-fireworks') {
      spawnFireworkBurst(width * 0.28, height * 0.24, 34, '#FDE047');
      spawnFireworkBurst(width * 0.74, height * 0.2, 30, '#FB7185');
    } else if (mode === 'birthday-confetti') {
      spawnFireworkBurst(width * 0.5, height * 0.26, 28, '#F472B6');
    } else if (mode === 'shadi-royal' || mode === 'engagement-jasmine') {
      spawnFireworkBurst(width * 0.5, height * 0.34, 22, '#FDE68A');
    }

    let frameTick = 0;
    let lastBurstHandled = extraBurstRef.current;

    const tick = () => {
      animFrame = window.requestAnimationFrame(tick);
      if (pausedRef.current) return;

      frameTick += 1;
      ctx.clearRect(0, 0, width, height);

      if (extraBurstRef.current !== lastBurstHandled) {
        lastBurstHandled = extraBurstRef.current;
        if (mode === 'starry-fireworks') {
          launchRocket();
          launchRocket();
          spawnFireworkBurst(width * 0.5, height * 0.28, 42, '#FDE047');
        } else if (mode === 'birthday-confetti') {
          spawnFireworkBurst(width * 0.14, height * 0.78, 30, '#F472B6');
          spawnFireworkBurst(width * 0.86, height * 0.78, 30, '#38BDF8');
          spawnFireworkBurst(width * 0.5, height * 0.4, 34, '#FDE047');
        } else if (mode === 'mehndi-marigold') {
          spawnFireworkBurst(width * 0.25, height * 0.42, 28, '#F97316');
          spawnFireworkBurst(width * 0.75, height * 0.42, 28, '#EC4899');
        } else {
          spawnFireworkBurst(width * 0.5, height * 0.42, 42, '#FEF08A');
        }
      }

      if (mode === 'starry-fireworks' && frameTick % 72 === 0) {
        launchRocket();
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();
        r.y += r.vy;
        r.vy *= 0.985;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.globalAlpha = (t / r.trail.length) * 0.75;
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.2) {
          spawnFireworkBurst(r.x, r.y, 34, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += s.gravity;
        s.vx *= 0.982;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < drifters.length; i++) {
        const d = drifters[i];
        d.wobblePhase += 0.035;
        d.x += d.vx + Math.sin(d.wobblePhase) * (d.kind === 'petal' || d.kind === 'confetti' ? 0.55 : 0.18);
        d.y += d.vy;
        d.rotation += d.vr;

        if (d.vy > 0 && d.y > height + 24) {
          d.y = -18;
          d.x = Math.random() * width;
        } else if (d.vy < 0 && d.y < -30) {
          d.y = height + 24;
          d.x = Math.random() * width;
        }
        if (d.x > width + 24) d.x = -18;
        if (d.x < -24) d.x = width + 18;

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rotation);

        if (d.kind === 'confetti') {
          ctx.globalAlpha = d.alpha;
          ctx.fillStyle = d.color;
          const flip = Math.cos(d.wobblePhase * 1.4);
          ctx.fillRect(-d.size * 0.65, -d.size * 0.32 * flip, d.size * 1.3, Math.max(1.5, d.size * 0.64));
        } else if (d.kind === 'petal') {
          ctx.globalAlpha = d.alpha;
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, d.size, d.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.kind === 'lantern') {
          const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, d.size * 1.9);
          glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
          glow.addColorStop(0.45, 'rgba(251, 146, 60, 0.35)');
          glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.globalAlpha = d.alpha;
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, d.size * 1.9, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FB923C';
          ctx.beginPath();
          ctx.moveTo(-d.size * 0.45, -d.size * 0.65);
          ctx.lineTo(d.size * 0.45, -d.size * 0.65);
          ctx.lineTo(d.size * 0.34, d.size * 0.52);
          ctx.lineTo(-d.size * 0.34, d.size * 0.52);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#FEF9C3';
          ctx.beginPath();
          ctx.arc(0, d.size * 0.2, d.size * 0.22, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.kind === 'star') {
          const pulse = 0.4 + 0.6 * Math.abs(Math.sin(d.wobblePhase * 1.1));
          ctx.globalAlpha = d.alpha * pulse;
          ctx.fillStyle = d.color;
          const r = d.size;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.6);
          ctx.lineTo(r * 0.35, -r * 0.35);
          ctx.lineTo(r * 1.6, 0);
          ctx.lineTo(r * 0.35, r * 0.35);
          ctx.lineTo(0, r * 1.6);
          ctx.lineTo(-r * 0.35, r * 0.35);
          ctx.lineTo(-r * 1.6, 0);
          ctx.lineTo(-r * 0.35, -r * 0.35);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.globalAlpha = d.alpha * (0.65 + 0.35 * Math.sin(d.wobblePhase));
          const rad = ctx.createRadialGradient(0, 0, 0.2, 0, 0, d.size * 2.1);
          rad.addColorStop(0, '#FFFFFF');
          rad.addColorStop(0.4, d.color);
          rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = rad;
          ctx.beginPath();
          ctx.arc(0, 0, d.size * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    animFrame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animFrame);
      ro?.disconnect();
    };
  }, [mode, active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
    />
  );
};
