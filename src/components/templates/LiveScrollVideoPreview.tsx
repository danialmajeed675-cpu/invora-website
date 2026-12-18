import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, MapPin, Play, VolumeX } from 'lucide-react';
import type { InvitationDetails, InvitationTemplate } from '../../types';
import { getTemplateSceneConfig, type OpeningMechanism } from '../../utils/melaArtworks';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';

interface LiveScrollVideoPreviewProps {
  template: InvitationTemplate;
  details: InvitationDetails;
  sceneOverlay: React.ReactNode;
  coupleTitle: React.ReactNode;
  photoElement?: React.ReactNode;
  contrastInk: string;
}

type ReelScene = 'doors' | 'names' | 'details';

const REEL_CYCLE_MS = 12800;

function hashTemplateId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

const OpeningEmblem: React.FC<{ openingStyle: OpeningMechanism; accent: string }> = ({
  openingStyle,
  accent,
}) => {
  if (openingStyle === 'rose-pluck') {
    return (
      <svg className="w-12 h-12 drop-shadow-md animate-float-slow" viewBox="0 0 64 64" fill="none">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="32"
            cy="20"
            rx="10"
            ry="14"
            fill="#E11D48"
            fillOpacity="0.92"
            stroke="#FDA4AF"
            strokeWidth="1"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="7" fill="#9F1239" stroke={accent} strokeWidth="1.4" />
        <circle cx="32" cy="32" r="3" fill="#FDE68A" />
      </svg>
    );
  }

  if (openingStyle === 'diya-circle') {
    return (
      <svg className="w-14 h-12 drop-shadow-md" viewBox="0 0 72 56" fill="none">
        <path
          d="M36 6C30 16 28 22 36 28C44 22 42 16 36 6Z"
          fill="#FDE047"
          className="animate-candle-flicker"
        />
        <ellipse cx="36" cy="33" rx="22" ry="8" fill="#B45309" stroke={accent} strokeWidth="1.8" />
        <path d="M14 33C18 46 54 46 58 33" fill="#92400E" stroke={accent} strokeWidth="1.6" />
        <ellipse cx="36" cy="31" rx="14" ry="4" fill="#F59E0B" fillOpacity="0.65" />
      </svg>
    );
  }

  if (openingStyle === 'balloon-pop') {
    return (
      <svg className="w-14 h-14 drop-shadow-md animate-float-slow" viewBox="0 0 64 64" fill="none">
        <ellipse cx="22" cy="24" rx="11" ry="14" fill="#F472B6" fillOpacity="0.92" />
        <ellipse cx="42" cy="26" rx="10" ry="13" fill="#38BDF8" fillOpacity="0.9" />
        <ellipse cx="32" cy="18" rx="12" ry="15" fill={accent} fillOpacity="0.95" />
        <path d="M22 38L32 56M42 39L32 56M32 33L32 56" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.2" />
      </svg>
    );
  }

  if (openingStyle === 'lantern-sky') {
    return (
      <svg className="w-12 h-14 drop-shadow-md animate-float-slow" viewBox="0 0 56 64" fill="none">
        <path
          d="M16 14C16 7 40 7 40 14L44 42C44 48 12 48 12 42L16 14Z"
          fill="#F59E0B"
          fillOpacity="0.88"
          stroke="#FEF08A"
          strokeWidth="1.6"
        />
        <ellipse cx="28" cy="40" rx="8" ry="6" fill="#FEF08A" className="animate-candle-flicker" />
      </svg>
    );
  }

  if (openingStyle === 'firework-launch') {
    return (
      <svg className="w-12 h-12 drop-shadow-md" viewBox="0 0 64 64" fill="none">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="32"
            y1="10"
            x2="32"
            y2="24"
            stroke={deg % 90 === 0 ? accent : '#FFFFFF'}
            strokeWidth="2.4"
            strokeLinecap="round"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="5" fill="#FEF08A" className="animate-candle-flicker" />
      </svg>
    );
  }

  if (openingStyle === 'ring-constellation') {
    return (
      <svg className="w-14 h-12 drop-shadow-md" viewBox="0 0 72 56" fill="none">
        <circle cx="29" cy="31" r="14" stroke={accent} strokeWidth="3.2" />
        <circle cx="44" cy="31" r="14" stroke="#F9A8D4" strokeWidth="3.2" />
        <polygon points="44,8 50,15 44,21 38,15" fill="#FFFFFF" stroke="#F9A8D4" strokeWidth="1.2" />
      </svg>
    );
  }

  if (openingStyle === 'wax-seal') {
    return (
      <div
        className="w-12 h-12 rounded-full border-2 flex items-center justify-center shadow-lg"
        style={{
          background: 'radial-gradient(circle at 35% 30%, #DC2626 0%, #881337 100%)',
          borderColor: accent,
        }}
      >
        <span className="font-display text-sm font-bold tracking-wider" style={{ color: accent }}>
          IN
        </span>
      </div>
    );
  }

  return (
    <svg className="w-12 h-12 animate-spin-slow drop-shadow-md" viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="24" stroke={accent} strokeWidth="1.6" strokeDasharray="4 4" />
      <rect
        x="16"
        y="16"
        width="32"
        height="32"
        stroke={accent}
        strokeWidth="1.5"
        fill={accent}
        fillOpacity="0.16"
      />
      <rect
        x="16"
        y="16"
        width="32"
        height="32"
        stroke={accent}
        strokeWidth="1.5"
        transform="rotate(45 32 32)"
        fill={accent}
        fillOpacity="0.16"
      />
      <circle cx="32" cy="32" r="6" fill={accent} />
    </svg>
  );
};

export const LiveScrollVideoPreview: React.FC<LiveScrollVideoPreviewProps> = ({
  template,
  details,
  sceneOverlay,
  coupleTitle,
  photoElement,
  contrastInk,
}) => {
  const { palette } = template;
  const scene = useMemo(() => getTemplateSceneConfig(template, details), [template, details]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [inView, setInView] = useState(false);
  const [particlesArmed, setParticlesArmed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Reel state: cycles doors -> names -> details automatically while scrolled into view
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [reelScene, setReelScene] = useState<ReelScene>('names');
  const [cycleKey, setCycleKey] = useState(0);

  const isPlaying = inView && tabVisible && !reducedMotion;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);

    return () => {
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting && entry.intersectionRatio >= 0.25);
      },
      { threshold: [0, 0.25, 0.5], rootMargin: '40px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Arm particle canvas slightly after entering view so fast scrolling stays silky smooth
  useEffect(() => {
    if (!isPlaying) {
      setParticlesArmed(false);
      return;
    }
    const timer = window.setTimeout(() => setParticlesArmed(true), 160);
    return () => window.clearTimeout(timer);
  }, [isPlaying]);

  // Auto-playing silent mini-video choreography loop
  useEffect(() => {
    if (!isPlaying) {
      setDoorsOpen(true);
      setReelScene('names');
      return;
    }

    const timers: number[] = [];
    const stagger = (hashTemplateId(template.id) % 4) * 140;

    const runCycle = () => {
      setCycleKey((k) => k + 1);
      setDoorsOpen(false);
      setReelScene('doors');

      timers.push(
        window.setTimeout(() => {
          setDoorsOpen(true);
        }, 1500),
      );
      timers.push(
        window.setTimeout(() => {
          setReelScene('names');
        }, 3100),
      );
      timers.push(
        window.setTimeout(() => {
          setReelScene('details');
        }, 8200),
      );
    };

    const startTimer = window.setTimeout(() => {
      runCycle();
    }, stagger);
    timers.push(startTimer);

    const interval = window.setInterval(runCycle, REEL_CYCLE_MS);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(interval);
    };
  }, [isPlaying, template.id]);

  const curtainBg = palette.bg || '#3B0A16';

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-xl border-2 min-h-[340px] flex flex-col justify-between shadow-md bg-[#090608] text-white group"
      style={{ borderColor: palette.accent }}
    >
      {/* Full-Bleed Occasion-Authentic Video Backdrop (Ken Burns active only when in view) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={scene.artworkSrc}
          alt=""
          loading="lazy"
          className={`w-full h-full object-cover animate-ken-burns ${
            isPlaying ? '' : 'animate-ken-burns-paused'
          }`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,5,8,0.44) 0%, rgba(8,5,8,0.08) 40%, rgba(8,5,8,0.88) 100%)',
          }}
        />
      </div>

      {/* Live Canvas Particle Reel (fireworks, lanterns, petals, confetti — active only when scrolled in view) */}
      {particlesArmed && (
        <div className="pointer-events-none absolute inset-0 z-[4]" aria-hidden="true">
          <MelaParticleCanvas mode={scene.particleMode} active={isPlaying} paused={!isPlaying} />
        </div>
      )}

      {/* Occasion Swaying Garlands / Lanterns Overlay */}
      <div className={isPlaying ? '' : 'opacity-85'}>{sceneOverlay}</div>

      {/* Animated Parting Doors / Curtains Intro (plays & loops silently on scroll) */}
      <div
        className={`pointer-events-none absolute inset-0 z-[12] flex transition-opacity duration-700 ${
          isPlaying && !doorsOpen
            ? 'opacity-100'
            : isPlaying
              ? 'opacity-0 delay-[1050ms]'
              : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <div
          className="w-1/2 h-full border-r transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            background: `linear-gradient(135deg, ${curtainBg} 0%, #0D070A 100%)`,
            borderColor: `${palette.accent}66`,
            transform: doorsOpen ? 'translateX(-102%)' : 'translateX(0%)',
          }}
        />
        <div
          className="w-1/2 h-full border-l transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            background: `linear-gradient(225deg, ${curtainBg} 0%, #0D070A 100%)`,
            borderColor: `${palette.accent}66`,
            transform: doorsOpen ? 'translateX(102%)' : 'translateX(0%)',
          }}
        />

        {/* Center Opening Emblem */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center gap-2 transition-all duration-[900ms] ease-out ${
            doorsOpen ? 'opacity-0 scale-115' : 'opacity-100 scale-100'
          }`}
        >
          <OpeningEmblem openingStyle={scene.openingStyle} accent={palette.accent} />
          <div
            className="text-[10px] uppercase tracking-[0.22em] font-semibold px-3 py-1 rounded-full border bg-black/40 backdrop-blur-sm"
            style={{ color: palette.accent, borderColor: `${palette.accent}66` }}
          >
            {scene.suiteLabel}
          </div>
        </div>
      </div>

      {/* Top Bar: Auto-Play Live Badge + Portrait */}
      <div className="relative z-[15] p-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] uppercase tracking-[0.14em] font-bold shadow-sm"
            style={{ backgroundColor: palette.accent, color: contrastInk }}
          >
            {isPlaying ? (
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            ) : (
              <Play className="w-2.5 h-2.5 fill-current" />
            )}
            {scene.badgeLabel}
          </span>
          {isPlaying && (
            <span
              className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-black/45 border border-white/20 text-white/85 backdrop-blur-sm"
              title="Tap card to watch with sound"
            >
              <VolumeX className="w-3 h-3" />
            </span>
          )}
        </div>
        {photoElement}
      </div>

      {/* Bottom Glassmorphic Title Plate — Alternates between Couple Names and Event Details */}
      <div className="relative z-[15] p-3">
        <div
          key={isPlaying ? `${cycleKey}-${reelScene}` : 'static'}
          className={`rounded-xl border px-3.5 py-3 text-center backdrop-blur-[5px] ${
            isPlaying ? 'animate-compact-scene-fade' : ''
          }`}
          style={{
            backgroundColor: 'rgba(10, 6, 10, 0.58)',
            borderColor: `${palette.accent}78`,
          }}
        >
          {reelScene === 'details' && isPlaying ? (
            <div className="space-y-1.5 py-0.5">
              <div
                className="text-[10px] uppercase tracking-[0.2em] font-semibold"
                style={{ color: palette.accent }}
              >
                Save the Date
              </div>
              <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-white">
                <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: palette.accent }} />
                <span>{details.eventDate}</span>
                {details.eventTime && (
                  <span className="text-white/75 font-normal text-xs">· {details.eventTime}</span>
                )}
              </div>
              <div className="flex items-center justify-center gap-1.5 text-xs text-white/85 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: palette.accent }} />
                <span className="truncate">{details.venueName}</span>
              </div>
            </div>
          ) : (
            <>
              <div
                className="text-[10px] uppercase tracking-[0.2em] font-semibold"
                style={{ color: palette.accent }}
              >
                {details.milestoneYears || details.eventTitle}
              </div>
              {coupleTitle}
              <div className="mt-1.5 text-[11px] text-white/80 truncate">
                {details.eventDate} · {details.venueName}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Live Reel Progress Bar */}
      {isPlaying && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15 z-[20]"
          aria-hidden="true"
        >
          <div
            key={`bar-${cycleKey}`}
            className="h-full w-full animate-reel-progress"
            style={{ backgroundColor: palette.accent }}
          />
        </div>
      )}
    </div>
  );
};
