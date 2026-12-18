import React, { useEffect, useRef } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { InvitationDetails } from '../../types';

export interface LabInvitationProps {
  expanded?: boolean;
  onToggleExpand?: () => void;
  customData?: Partial<InvitationDetails>;
  startOpen?: boolean;
}

export function getLabFrameClasses(expanded?: boolean): string {
  return expanded
    ? 'w-full h-full max-w-[520px] sm:h-[94vh] sm:rounded-2xl rounded-none'
    : 'w-full h-[610px] rounded-2xl';
}

export const LabControlsBar: React.FC<{
  opened: boolean;
  paused?: boolean;
  muted: boolean;
  expanded?: boolean;
  tone?: 'dark' | 'light';
  onTogglePause?: () => void;
  onToggleMute: () => void;
  onReplay: () => void;
  onToggleExpand?: () => void;
}> = ({
  opened,
  paused = false,
  muted,
  expanded = false,
  tone = 'dark',
  onTogglePause,
  onToggleMute,
  onReplay,
  onToggleExpand,
}) => {
  const btn =
    tone === 'light'
      ? 'w-8 h-8 rounded-full bg-white/80 text-[#3B2616] backdrop-blur-md border border-[#3B2616]/20 flex items-center justify-center hover:bg-white cursor-pointer shadow-sm transition-colors'
      : 'w-8 h-8 rounded-full bg-black/55 text-white backdrop-blur-md border border-white/25 flex items-center justify-center hover:bg-black/80 cursor-pointer transition-colors';

  return (
    <div className="absolute top-3 right-3 z-[60] flex items-center gap-1.5">
      {opened && onTogglePause && (
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={paused ? 'Resume' : 'Pause'}
          title={paused ? 'Resume' : 'Pause'}
          className={btn}
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      )}
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute music' : 'Mute music'}
        title={muted ? 'Unmute' : 'Mute'}
        className={btn}
      >
        {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
      </button>
      {opened && (
        <button
          type="button"
          onClick={onReplay}
          aria-label="Replay opening"
          title="Replay"
          className={btn}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}
      {onToggleExpand && (
        <button
          type="button"
          onClick={onToggleExpand}
          aria-label={expanded ? 'Exit full page' : 'Open full page'}
          title={expanded ? 'Exit Full Page' : 'Full Page'}
          className={btn}
        >
          {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      )}
    </div>
  );
};

export const FairyLightWire: React.FC<{ color?: string; className?: string }> = ({
  color = '#FEF08A',
  className = '',
}) => (
  <svg
    className={`pointer-events-none w-full h-11 ${className}`}
    viewBox="0 0 400 44"
    preserveAspectRatio="none"
    fill="none"
    aria-hidden="true"
  >
    <path d="M0 6 Q100 32 200 9 Q300 32 400 6" stroke={color} strokeOpacity="0.5" strokeWidth="1" />
    {[24, 60, 98, 136, 172, 224, 260, 298, 336, 374].map((x, i) => {
      const y = i === 0 || i === 9 ? 14 : i % 2 === 0 ? 18 : 22;
      return (
        <g key={x}>
          <circle
            cx={x}
            cy={y}
            r="3"
            fill={color}
            className="animate-twinkle-light"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
          <circle cx={x} cy={y} r="7" fill={color} fillOpacity="0.16" />
        </g>
      );
    })}
  </svg>
);

export function useSmoothAutoScroll(
  scrollRef: React.RefObject<HTMLDivElement | null>,
  active: boolean,
  paused: boolean,
  speedPxPerSec = 34,
  delayMs = 1700,
) {
  const posRef = useRef(0);

  useEffect(() => {
    if (!active || paused) return;
    const el = scrollRef.current;
    if (!el) return;

    posRef.current = el.scrollTop;
    let raf = 0;
    let last = performance.now();
    let started = false;

    const timer = window.setTimeout(() => {
      started = true;
      last = performance.now();
      posRef.current = el.scrollTop;
    }, delayMs);

    const step = (now: number) => {
      if (started && el) {
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        const max = Math.max(0, el.scrollHeight - el.clientHeight);
        if (max > 0 && posRef.current < max) {
          posRef.current = Math.min(max, posRef.current + speedPxPerSec * dt);
          el.scrollTop = posRef.current;
        }
      } else {
        last = now;
      }
      raf = window.requestAnimationFrame(step);
    };

    raf = window.requestAnimationFrame(step);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
    };
  }, [scrollRef, active, paused, speedPxPerSec, delayMs]);

  return posRef;
}
