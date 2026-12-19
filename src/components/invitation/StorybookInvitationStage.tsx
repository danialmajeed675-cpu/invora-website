import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Maximize2,
  MessageCircle,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ExperienceSettings,
  InvitationDetails,
  InvitationTemplate,
} from '../../types';
import { isSafeExternalUrl, normalizeWhatsappHref } from '../../utils/api';
import { musicEngine } from '../../utils/musicEngine';
import { getTemplateArtwork } from '../../utils/melaArtworks';
import { MelaParticleCanvas } from './MelaParticleCanvas';
import waltzGardenArt from '../../assets/images/story_waltz_garden_1797616920821.jpg';
import mehndiCourtyardArt from '../../assets/images/mela_mehndi_courtyard_1797507034695.jpg';
import firdausYasmeenArt from '../../assets/images/sig_firdaus_yasmeen_1797615573668.jpg';
import neelamShahiArt from '../../assets/images/sig_neelam_shahi_1797615597127.jpg';

export type StorybookMode =
  | 'floral-scroll' // #1 Envelope -> scenic art -> auto-scrolling floral long story card
  | 'multi-event' // #2 Floral envelope -> arched wall frame -> auto-scrolling Dholki -> Nikkah -> Walima with matching worlds
  | 'rose-waltz' // #3 Blooming rose -> scalloped die-cut card -> twirling couple waltz -> gliding details card
  | 'ink-monogram' // #4 Emerald floral envelope -> initials monogram (S & U) -> live typewriter calligraphy ink
  | 'grand-doors'; // #5 Sculpted 3D double doors -> golden light beam -> courtyard zoom auto-scroll

export function getStorybookMode(
  template: Pick<InvitationTemplate, 'id' | 'designVariant'>,
): StorybookMode | null {
  const key = template.designVariant || template.id;
  if (key === 'wed-burgundy-manor') return 'floral-scroll';
  if (key === 'wed-sandstone-darbar') return 'multi-event';
  if (key === 'eng-kamal-sarovar') return 'rose-waltz';
  if (key === 'wed-bagh-e-motia') return 'ink-monogram';
  if (key === 'wed-neel-parda') return 'grand-doors';
  return null;
}

interface StorybookInvitationStageProps {
  mode: StorybookMode;
  template: InvitationTemplate;
  details: InvitationDetails;
  experience?: ExperienceSettings;
  showMusicControls?: boolean;
  startOpened?: boolean;
  fullPage?: boolean;
  onToggleExpand?: () => void;
}

function getInitials(details: InvitationDetails): { first: string; second: string } {
  const a = (details.brideName || 'A').trim().charAt(0).toUpperCase() || 'A';
  const b = (details.groomName || 'H').trim().charAt(0).toUpperCase() || 'H';
  return { first: a, second: b };
}

function getCoupleLine(details: InvitationDetails): string {
  if (details.brideName && details.groomName) {
    return `${details.brideName} & ${details.groomName}`;
  }
  return details.celebrantName || details.brideName || 'Beloved Celebration';
}

function ActionLinks({ details, accent }: { details: InvitationDetails; accent: string }) {
  const hasMap = isSafeExternalUrl(details.googleMapsUrl);
  const hasWa = Boolean(details.contactWhatsapp && details.contactWhatsapp.trim().length >= 7);
  if (!hasMap && !hasWa) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-3">
      {hasMap && (
        <a
          href={details.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg shadow-md transition-transform hover:-translate-y-0.5 text-[#1B1105]"
          style={{ backgroundColor: accent }}
        >
          <MapPin className="w-3.5 h-3.5" />
          Open Google Maps
        </a>
      )}
      {hasWa && (
        <a
          href={normalizeWhatsappHref(
            details.contactWhatsapp,
            `Assalam-o-Alaikum, responding regarding ${details.eventTitle}`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-white/35 text-white hover:bg-white/10 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp RSVP
        </a>
      )}
    </div>
  );
}

/* Side floral corner accent SVG for the scrolling cards */
const FloralCorner: React.FC<{ className?: string; color: string; leafColor?: string }> = ({
  className = '',
  color,
  leafColor = '#6EE7B7',
}) => (
  <svg className={className} viewBox="0 0 96 96" fill="none" aria-hidden="true">
    <path
      d="M8 88C16 56 36 28 84 12"
      stroke={leafColor}
      strokeWidth="2"
      strokeOpacity="0.65"
    />
    <ellipse cx="26" cy="54" rx="10" ry="5" transform="rotate(-38 26 54)" fill={leafColor} fillOpacity="0.45" />
    <ellipse cx="48" cy="34" rx="11" ry="5" transform="rotate(-22 48 34)" fill={leafColor} fillOpacity="0.42" />
    {[
      { cx: 22, cy: 26, r: 9 },
      { cx: 38, cy: 18, r: 7 },
      { cx: 18, cy: 46, r: 7 },
    ].map((f, i) => (
      <g key={i}>
        <circle cx={f.cx} cy={f.cy} r={f.r} fill={color} fillOpacity="0.88" />
        <circle cx={f.cx} cy={f.cy} r={f.r * 0.42} fill="#FEF3C7" />
      </g>
    ))}
  </svg>
);

/* Reusable Luxury Wax-Stamp Envelope Cover (used cleanly by #1, #2, #4) */
const LuxuryEnvelopeCover: React.FC<{
  bgTop: string;
  bgBody: string;
  flapColor: string;
  accent: string;
  floralColor: string;
  leafColor?: string;
  hasHeavyFlorals?: boolean;
  initials: string;
  subtitle: string;
  ctaLabel: string;
  opened: boolean;
  onOpen: () => void;
}> = ({
  bgTop,
  bgBody,
  flapColor,
  accent,
  floralColor,
  leafColor = '#86EFAC',
  hasHeavyFlorals = false,
  initials,
  subtitle,
  ctaLabel,
  opened,
  onOpen,
}) => (
  <div
    className={`absolute inset-0 z-30 flex flex-col items-center justify-center p-5 transition-opacity duration-700 ${
      opened ? 'opacity-0 pointer-events-none delay-700' : 'opacity-100'
    }`}
    style={{
      background: `radial-gradient(circle at 50% 42%, ${bgTop} 0%, #090608 100%)`,
    }}
  >
    <div
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onOpen();
      }}
      className="story-3d-stage relative w-full max-w-[330px] aspect-[4/3] cursor-pointer select-none group"
    >
      {/* Envelope Body */}
      <div
        className="absolute inset-0 rounded-xl shadow-[0_28px_70px_rgba(0,0,0,0.65)] border overflow-hidden"
        style={{
          background: `linear-gradient(160deg, ${bgBody} 0%, #0B080A 140%)`,
          borderColor: `${accent}88`,
        }}
      >
        {/* Inner diagonal crease lines */}
        <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 400 300" preserveAspectRatio="none">
          <polygon points="0,300 200,150 400,300" fill="#000000" fillOpacity="0.22" stroke={accent} strokeWidth="1" />
          <polygon points="0,0 185,155 0,300" fill="#FFFFFF" fillOpacity="0.04" stroke={accent} strokeWidth="0.8" />
          <polygon points="400,0 215,155 400,300" fill="#FFFFFF" fillOpacity="0.04" stroke={accent} strokeWidth="0.8" />
        </svg>

        {/* Subtle bottom hairline greeting */}
        <div
          className="absolute bottom-4 inset-x-4 text-center text-[10px] uppercase tracking-[0.26em] font-semibold"
          style={{ color: `${accent}DD` }}
        >
          {subtitle}
        </div>
      </div>

      {/* Florals adorning the envelope */}
      {hasHeavyFlorals && (
        <>
          <FloralCorner className="absolute -top-6 -left-5 w-28 h-28 pointer-events-none z-20" color={floralColor} leafColor={leafColor} />
          <FloralCorner className="absolute -top-6 -right-5 w-28 h-28 -scale-x-100 pointer-events-none z-20" color={floralColor} leafColor={leafColor} />
          <FloralCorner className="absolute -bottom-5 -left-4 w-24 h-24 -scale-y-100 pointer-events-none z-20" color={floralColor} leafColor={leafColor} />
          <FloralCorner className="absolute -bottom-5 -right-4 w-24 h-24 -scale-x-100 -scale-y-100 pointer-events-none z-20" color={floralColor} leafColor={leafColor} />
        </>
      )}

      {/* 3D Animated Top Flap */}
      <div
        className={`story-flap-3d absolute inset-x-0 top-0 h-[56%] z-10 ${opened ? 'is-open' : ''}`}
      >
        <svg className="w-full h-full drop-shadow-xl" viewBox="0 0 400 170" preserveAspectRatio="none">
          <path
            d="M0 0 H400 L200 166 Z"
            fill={flapColor}
            stroke={accent}
            strokeWidth="2"
          />
          <path
            d="M22 6 H378 L200 150 Z"
            fill="none"
            stroke={accent}
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      {/* Center Wax Seal Stamp */}
      <div
        className={`absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-700 ${
          opened ? 'opacity-0 scale-150 rotate-12' : 'opacity-100 scale-100 group-hover:scale-105'
        }`}
      >
        <div
          className="w-16 h-16 rounded-full border-2 flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.65)] animate-video-glow"
          style={{
            background: `radial-gradient(circle at 35% 28%, ${accent} 0%, #8C6226 65%, #4A300C 100%)`,
            borderColor: '#FFF7D6',
          }}
        >
          <span className="font-display text-lg font-bold tracking-wider text-[#261604]">
            {initials}
          </span>
        </div>
      </div>
    </div>

    <button
      type="button"
      onClick={onOpen}
      className={`mt-9 px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.22em] font-semibold border transition-all cursor-pointer shadow-lg ${
        opened ? 'opacity-0 translate-y-3' : 'opacity-100 hover:scale-105'
      }`}
      style={{
        backgroundColor: 'rgba(15,10,12,0.72)',
        borderColor: accent,
        color: accent,
      }}
    >
      {ctaLabel}
    </button>
  </div>
);

/* Refined, poised editorial couple silhouette (standing gracefully still — zero awkward spinning) */
const TwirlingCoupleScene: React.FC<{ accent: string }> = ({ accent }) => (
  <div className="relative w-56 h-56 flex items-end justify-center">
    {/* Soft Golden Spotlight Floor Halo */}
    <div
      className="absolute bottom-2 left-1/2 -translate-x-1/2 w-44 h-12 rounded-full blur-md animate-storybook-spotlight"
      style={{
        background: `radial-gradient(ellipse at center, ${accent}CC 0%, transparent 74%)`,
      }}
    />

    {/* Delicate Golden Rim Arch Halo behind the couple */}
    <svg
      className="absolute inset-x-0 bottom-4 mx-auto w-48 h-48 opacity-65 pointer-events-none"
      viewBox="0 0 200 200"
      fill="none"
    >
      <circle cx="100" cy="100" r="76" stroke={accent} strokeWidth="0.9" strokeDasharray="3 6" />
      <circle cx="100" cy="100" r="62" stroke={accent} strokeWidth="0.6" strokeOpacity="0.45" />
    </svg>

    {/* Refined Bride & Groom Silhouette Standing Side-by-Side Holding Hands */}
    <svg
      className="relative z-10 w-44 h-52 drop-shadow-[0_10px_28px_rgba(253,224,71,0.32)]"
      viewBox="0 0 200 220"
      fill="none"
    >
      <defs>
        <linearGradient id="groomCoat" x1="68" y1="54" x2="68" y2="206" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2D1022" />
          <stop offset="1" stopColor="#12040D" />
        </linearGradient>
        <linearGradient id="brideLehenga" x1="132" y1="62" x2="132" y2="208" gradientUnits="userSpaceOnUse">
          <stop stopColor="#831843" />
          <stop offset="1" stopColor="#2A0618" />
        </linearGradient>
      </defs>

      {/* Groom */}
      <circle cx="74" cy="40" r="13.5" fill="#1F0816" stroke={accent} strokeWidth="1.4" />
      <path
        d="M54 62 C62 55 86 55 94 64 L96 144 L80 146 L76 198 L64 198 L62 146 L50 144 Z"
        fill="url(#groomCoat)"
        stroke={accent}
        strokeWidth="1.3"
      />
      {/* Groom arm gently holding bride's hand */}
      <path d="M90 82 L106 112" stroke={accent} strokeWidth="4.2" strokeLinecap="round" strokeOpacity="0.88" />
      {/* Gold pocket square & sherwani buttons */}
      <line x1="74" y1="64" x2="74" y2="122" stroke={accent} strokeWidth="1.2" strokeOpacity="0.65" />

      {/* Bride */}
      <circle cx="126" cy="48" r="12.5" fill="#3B0D24" stroke="#FBCFE8" strokeWidth="1.4" />
      {/* Graceful veil / dupatta flowing behind her */}
      <path
        d="M126 36 C152 44 170 76 162 126 C158 148 150 166 144 182"
        stroke="#FBCFE8"
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Fitted choli */}
      <path
        d="M114 68 C120 62 132 62 138 69 L142 98 L112 98 Z"
        fill="#581134"
        stroke="#FBCFE8"
        strokeWidth="1.2"
      />
      {/* Bride hand meeting groom's */}
      <path d="M116 80 L106 112" stroke="#FBCFE8" strokeWidth="3.6" strokeLinecap="round" strokeOpacity="0.9" />
      {/* Poised floor-length lehenga */}
      <path
        d="M112 96 C98 134 90 172 90 202 C118 210 148 210 172 200 C166 168 154 130 142 96 Z"
        fill="url(#brideLehenga)"
        stroke={accent}
        strokeWidth="1.4"
      />
      {/* Delicate gold zari hem border */}
      <path
        d="M94 188 C122 197 148 197 168 188"
        stroke={accent}
        strokeWidth="1.8"
        strokeOpacity="0.88"
      />
      <path
        d="M97 174 C122 182 146 182 164 174"
        stroke={accent}
        strokeWidth="0.9"
        strokeDasharray="3 4"
        strokeOpacity="0.7"
      />

      {/* Soft glowing heart sparkle between clasped hands */}
      <circle cx="106" cy="112" r="3.4" fill="#FEF3C7" />
      <circle cx="106" cy="112" r="8" fill={accent} fillOpacity="0.22" />
    </svg>
  </div>
);

export const StorybookInvitationStage: React.FC<StorybookInvitationStageProps> = ({
  mode,
  template,
  details,
  experience,
  showMusicControls = true,
  startOpened = false,
  fullPage = false,
  onToggleExpand,
}) => {
  const accent = template.palette.accent || '#E8C684';
  const allowMusic = (experience?.enableMusicControls ?? true) && showMusicControls;
  const defaultVol = experience?.defaultMusicVolume ?? 0.32;
  const baseArtwork = getTemplateArtwork(template);
  const { first: initA, second: initB } = getInitials(details);

  const [opened, setOpened] = useState(startOpened);
  const [paused, setPaused] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // Scroll containers for auto-scrolling storybook films (#1, #2, #5)
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollPosRef = useRef<number>(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  // #3 Rose-Waltz stage progression: 'bud' -> 'blooming' -> 'card' -> 'waltz' -> 'details'
  const [rosePhase, setRosePhase] = useState<'bud' | 'blooming' | 'card' | 'waltz' | 'details'>(
    startOpened ? 'details' : 'bud',
  );

  // #4 Ink-Monogram stage progression: 'envelope' -> 'monogram' -> 'writing'
  const [inkPhase, setInkPhase] = useState<'envelope' | 'monogram' | 'writing'>(
    startOpened ? 'writing' : 'envelope',
  );
  const [typedChars, setTypedChars] = useState(0);

  const timersRef = useRef<number[]>([]);
  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setOpened(startOpened);
    setPaused(false);
    setRosePhase(startOpened ? 'details' : 'bud');
    setInkPhase(startOpened ? 'writing' : 'envelope');
    setTypedChars(0);
    setActiveChapter(0);
    scrollPosRef.current = 0;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [template.id, mode, startOpened]);

  useEffect(() => {
    if (!isExpanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isExpanded]);

  useEffect(() => {
    return () => {
      clearTimers();
      musicEngine.stop();
    };
  }, []);

  const inkLines = useMemo(
    () => [
      { label: 'overline', text: 'Bismillah-ir-Rahman-ir-Rahim' },
      { label: 'title', text: 'With the blessings of our families,' },
      { label: 'names', text: getCoupleLine(details) },
      { label: 'subtitle', text: `invite you to their ${details.eventTitle}` },
      { label: 'message', text: details.message },
      { label: 'date', text: `${details.eventDate}  ·  ${details.eventTime}` },
      { label: 'venue', text: `${details.venueName} — ${details.venueAddress}` },
    ],
    [details],
  );
  const totalInkLength = useMemo(
    () => inkLines.reduce((sum, l) => sum + l.text.length, 0),
    [inkLines],
  );

  const startMusicIfAllowed = () => {
    if (allowMusic && !musicPlaying && !muted) {
      musicEngine.playUnlockFlourish(template.category);
      musicEngine.start(template.musicPreset || template.category, defaultVol);
      musicEngine.setMuted(false);
      setMusicPlaying(true);
    }
  };

  const handleOpen = () => {
    if (opened) return;
    clearTimers();
    startMusicIfAllowed();
    setOpened(true);
    setPaused(false);

    if (mode === 'rose-waltz') {
      setRosePhase('blooming');
      timersRef.current.push(window.setTimeout(() => setRosePhase('card'), 1450));
      timersRef.current.push(window.setTimeout(() => setRosePhase('waltz'), 4800));
      timersRef.current.push(window.setTimeout(() => setRosePhase('details'), 8200));
    }

    if (mode === 'ink-monogram') {
      setInkPhase('monogram');
      setTypedChars(0);
      timersRef.current.push(
        window.setTimeout(() => {
          setInkPhase('writing');
        }, 2900),
      );
    }
  };

  const handleReplay = () => {
    clearTimers();
    setOpened(false);
    setPaused(false);
    setRosePhase('bud');
    setInkPhase('envelope');
    setTypedChars(0);
    setActiveChapter(0);
    scrollPosRef.current = 0;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  // Smooth float-accumulated auto-scroll loop for 'floral-scroll', 'multi-event', and 'grand-doors'
  useEffect(() => {
    if (!opened || paused) return;
    if (mode !== 'floral-scroll' && mode !== 'multi-event' && mode !== 'grand-doors') return;

    const el = scrollRef.current;
    if (!el) return;

    scrollPosRef.current = el.scrollTop;
    let raf = 0;
    let last = performance.now();
    let started = false;
    const delayTimer = window.setTimeout(() => {
      started = true;
      last = performance.now();
      scrollPosRef.current = el.scrollTop;
    }, mode === 'grand-doors' ? 1900 : 1200);

    const speedPxPerSec = mode === 'multi-event' ? 44 : 38;

    const step = (now: number) => {
      if (started && el) {
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
        if (maxScroll > 0 && scrollPosRef.current < maxScroll) {
          scrollPosRef.current = Math.min(maxScroll, scrollPosRef.current + speedPxPerSec * dt);
          el.scrollTop = scrollPosRef.current;
        }
        const ratio = maxScroll > 0 ? el.scrollTop / maxScroll : 0;
        if (mode === 'multi-event') {
          setActiveChapter(ratio < 0.34 ? 0 : ratio < 0.68 ? 1 : 2);
        }
      } else {
        last = now;
      }
      raf = window.requestAnimationFrame(step);
    };

    raf = window.requestAnimationFrame(step);
    return () => {
      window.clearTimeout(delayTimer);
      window.cancelAnimationFrame(raf);
    };
  }, [opened, paused, mode, isExpanded]);

  // Live letter-by-letter calligraphy writing timer for 'ink-monogram'
  useEffect(() => {
    if (mode !== 'ink-monogram' || inkPhase !== 'writing' || paused) return;
    if (typedChars >= totalInkLength) return;

    const timer = window.setTimeout(() => {
      setTypedChars((c) => Math.min(totalInkLength, c + 1));
    }, 34);
    return () => window.clearTimeout(timer);
  }, [mode, inkPhase, typedChars, totalInkLength, paused]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    musicEngine.setMuted(next);
    if (!musicPlaying && allowMusic && !next) {
      musicEngine.start(template.musicPreset || template.category, defaultVol);
      setMusicPlaying(true);
    }
  };

  // Multi-event matched chapter backgrounds for Story #2
  const multiEventChapters = useMemo(
    () => [
      {
        title: 'Dholki & Mehndi',
        subtitle: 'Colours, Marigolds & Dhol Beats',
        date: 'Evening Before Nikkah · 7:30 PM',
        venue: `${details.venueName} — Courtyard Lawn`,
        note: 'Festive Mustard, Emerald & Orange Theme',
        artwork: mehndiCourtyardArt,
        tint: 'rgba(66, 28, 6, 0.58)',
        accent: '#FACC15',
        particleMode: 'mehndi-marigold' as const,
      },
      {
        title: 'Nikkah Ceremony',
        subtitle: 'Bismillah-ir-Rahman-ir-Rahim',
        date: `${details.eventDate} · 1:00 PM`,
        venue: `${details.venueName} — Jasmine Pavilion`,
        note: 'Ivory, White & Champagne Gold Attire',
        artwork: firdausYasmeenArt,
        tint: 'rgba(13, 42, 32, 0.62)',
        accent: '#EFE2B5',
        particleMode: 'engagement-jasmine' as const,
      },
      {
        title: 'Grand Walima',
        subtitle: 'Reception Under Chandeliers',
        date: `${details.eventDate} · ${details.eventTime}`,
        venue: `${details.venueName} — ${details.venueAddress}`,
        note: details.additionalDetails || 'Formal Evening Reception',
        artwork: neelamShahiArt,
        tint: 'rgba(8, 17, 41, 0.62)',
        accent: '#E9C46A',
        particleMode: 'shadi-royal' as const,
      },
    ],
    [details],
  );

  // Helper to slice typed characters across inkLines for Story #4
  let cursorBudget = typedChars;
  const renderedInkLines = inkLines.map((line) => {
    const visible = line.text.slice(0, Math.max(0, cursorBudget));
    const isCurrent = cursorBudget >= 0 && cursorBudget < line.text.length && inkPhase === 'writing';
    cursorBudget -= line.text.length;
    return { ...line, visible, isCurrent };
  });

  const effectiveExpanded = isExpanded || fullPage;
  const frameClass = effectiveExpanded
    ? 'w-full h-full max-w-[540px] max-h-screen sm:rounded-2xl rounded-none sm:h-[94vh]'
    : 'w-full max-w-[420px] h-[640px] rounded-2xl';

  return (
    <div
      className={
        isExpanded && !fullPage
          ? 'fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center sm:p-4 p-0'
          : fullPage
            ? 'w-full h-full flex flex-col items-center justify-center sm:p-4 p-0'
            : 'flex flex-col items-center'
      }
    >
      {/* Main 9:16 Interactive Storybook Viewport */}
      <div
        className={`relative mx-auto overflow-hidden border-2 shadow-[0_28px_80px_rgba(0,0,0,0.55)] bg-[#090608] text-white ${frameClass}`}
        style={{ borderColor: effectiveExpanded ? `${accent}88` : `${accent}AA` }}
      >
        {/* Top Floating Controls */}
        <div className="absolute top-3 left-3 right-3 z-40 flex items-center justify-between gap-2 pointer-events-none">
          <div
            className="px-2.5 py-1 rounded-full text-[10px] uppercase tracking-[0.16em] font-semibold bg-black/55 backdrop-blur-md border pointer-events-auto"
            style={{ color: accent, borderColor: `${accent}55` }}
          >
            {mode === 'floral-scroll' && 'Floral Scroll Film'}
            {mode === 'multi-event' && 'Multi-Event Story'}
            {mode === 'rose-waltz' && 'Rose & Waltz Film'}
            {mode === 'ink-monogram' && 'Ink Monogram Scroll'}
            {mode === 'grand-doors' && 'Royal Double Doors'}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {opened && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume' : 'Pause'}
                className="w-8 h-8 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white hover:bg-black/75 cursor-pointer"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            )}
            {allowMusic && (
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute music' : 'Mute music'}
                className="w-8 h-8 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white hover:bg-black/75 cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            )}
            {opened && (
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay invitation"
                className="w-8 h-8 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white hover:bg-black/75 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            {(!fullPage || onToggleExpand) && (
              <button
                type="button"
                onClick={() => {
                  if (fullPage && onToggleExpand) {
                    onToggleExpand();
                  } else {
                    setIsExpanded((v) => !v);
                  }
                }}
                aria-label={effectiveExpanded ? 'Exit full page' : 'Open full page'}
                title={effectiveExpanded ? 'Exit full page' : 'Open full page'}
                className="w-8 h-8 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white hover:bg-black/75 cursor-pointer"
              >
                {effectiveExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>

        {/* =======================================================
            STORY #1: Envelope -> Scenic Artwork -> Auto-Scrolling Floral Card
           ======================================================= */}
        {mode === 'floral-scroll' && (
          <>
            <LuxuryEnvelopeCover
              bgTop="#5A1629"
              bgBody="#3B0D1C"
              flapColor="#4B1124"
              accent={accent}
              floralColor="#FDA4AF"
              initials={`${initA}&${initB}`}
              subtitle="Tap the seal to open"
              ctaLabel="Break Wax Seal"
              opened={opened}
              onOpen={handleOpen}
            />

            {/* Scenic background */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <img
                src={baseArtwork}
                alt=""
                className={`w-full h-full object-cover animate-ken-burns ${paused ? 'animate-ken-burns-paused' : ''}`}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(28,8,14,0.45) 0%, rgba(28,8,14,0.28) 40%, rgba(22,6,11,0.88) 100%)',
                }}
              />
            </div>

            {opened && (
              <MelaParticleCanvas mode="shadi-royal" active={opened} paused={paused} />
            )}

            {/* Auto-scrolling floral long invitation */}
            <div
              ref={scrollRef}
              onWheel={() => setPaused(true)}
              onTouchStart={() => setPaused(true)}
              className="relative z-20 h-full overflow-y-auto px-5 pt-20 pb-24 space-y-6"
              style={{ scrollbarWidth: 'none' }}
            >
              {/* Scene 1: Scenic Window Reveal */}
              <div className="min-h-[380px] flex flex-col items-center justify-end text-center pb-4">
                <div
                  className="text-[11px] uppercase tracking-[0.26em] font-semibold"
                  style={{ color: accent }}
                >
                  Bismillah-ir-Rahman-ir-Rahim
                </div>
                <h2 className="font-display text-5xl font-semibold mt-2 drop-shadow-lg leading-tight">
                  {getCoupleLine(details)}
                </h2>
                <p className="mt-2 text-xs text-white/85 tracking-widest uppercase">
                  {details.eventTitle}
                </p>
              </div>

              {/* Scene 2: Floral-bordered Invitation Letter */}
              <div
                className="relative rounded-2xl border p-6 text-center backdrop-blur-md shadow-2xl overflow-hidden"
                style={{
                  backgroundColor: 'rgba(42, 10, 20, 0.78)',
                  borderColor: `${accent}88`,
                }}
              >
                <FloralCorner className="absolute -top-3 -left-3 w-20 h-20 opacity-90" color="#FDA4AF" />
                <FloralCorner className="absolute -top-3 -right-3 w-20 h-20 -scale-x-100 opacity-90" color="#FDA4AF" />
                <FloralCorner className="absolute -bottom-3 -left-3 w-20 h-20 -scale-y-100 opacity-85" color="#F9A8D4" />
                <FloralCorner className="absolute -bottom-3 -right-3 w-20 h-20 -scale-x-100 -scale-y-100 opacity-85" color="#F9A8D4" />

                <Sparkles className="w-5 h-5 mx-auto mb-3" style={{ color: accent }} />
                <p className="font-display text-xl italic leading-relaxed text-white/95">
                  “{details.message}”
                </p>
              </div>

              {/* Scene 3: Timing & Venue */}
              <div
                className="rounded-2xl border p-6 text-center backdrop-blur-md space-y-4 shadow-2xl"
                style={{
                  backgroundColor: 'rgba(30, 8, 15, 0.84)',
                  borderColor: `${accent}88`,
                }}
              >
                <div className="text-[10px] uppercase tracking-[0.24em] font-semibold" style={{ color: accent }}>
                  When &amp; Where
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-center gap-2 text-base font-semibold">
                    <Calendar className="w-4 h-4" style={{ color: accent }} />
                    <span>{details.eventDate}</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm text-white/85">
                    <Clock className="w-4 h-4" style={{ color: accent }} />
                    <span>{details.eventTime}</span>
                  </div>
                </div>
                <div className="h-px w-24 mx-auto" style={{ backgroundColor: `${accent}55` }} />
                <div>
                  <div className="font-display text-2xl font-semibold">{details.venueName}</div>
                  <div className="text-xs text-white/80 mt-1">{details.venueAddress}</div>
                </div>
                <ActionLinks details={details} accent={accent} />
              </div>
            </div>
          </>
        )}

        {/* =======================================================
            STORY #2: Floral Envelope -> Arched Wall Frame -> Multi-Event Auto-Scroll
           ======================================================= */}
        {mode === 'multi-event' && (
          <>
            <LuxuryEnvelopeCover
              bgTop="#7C3419"
              bgBody="#52200E"
              flapColor="#672A13"
              accent={accent}
              floralColor="#FDBA74"
              leafColor="#FDE68A"
              hasHeavyFlorals
              initials={`${initA}&${initB}`}
              subtitle="Floral Wedding Suite"
              ctaLabel="Open Floral Envelope"
              opened={opened}
              onOpen={handleOpen}
            />

            {/* Dynamically cross-faded background world matching the active function chapter! */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {multiEventChapters.map((ch, idx) => (
                <img
                  key={ch.title}
                  src={ch.artwork}
                  alt=""
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] animate-ken-burns ${
                    paused ? 'animate-ken-burns-paused' : ''
                  } ${activeChapter === idx ? 'opacity-100' : 'opacity-0'}`}
                />
              ))}
              <div
                className="absolute inset-0 transition-colors duration-[1200ms]"
                style={{ backgroundColor: multiEventChapters[activeChapter].tint }}
              />
            </div>

            {opened && (
              <MelaParticleCanvas
                mode={multiEventChapters[activeChapter].particleMode}
                active={opened}
                paused={paused}
              />
            )}

            <div
              ref={scrollRef}
              onWheel={() => setPaused(true)}
              onTouchStart={() => setPaused(true)}
              className="relative z-20 h-full overflow-y-auto px-5 pt-20 pb-28 space-y-10"
              style={{ scrollbarWidth: 'none' }}
            >
              {/* Arched Carved Wall Frame Hero */}
              <div className="flex flex-col items-center justify-center min-h-[400px]">
                <div
                  className="w-full max-w-[300px] rounded-t-[150px] rounded-b-2xl border-2 px-6 pt-12 pb-8 text-center backdrop-blur-md shadow-2xl"
                  style={{
                    backgroundColor: 'rgba(32, 12, 6, 0.72)',
                    borderColor: accent,
                    boxShadow: `inset 0 0 28px ${accent}22, 0 20px 45px rgba(0,0,0,0.55)`,
                  }}
                >
                  <div className="text-[10px] uppercase tracking-[0.26em] font-semibold" style={{ color: accent }}>
                    Wedding Celebrations
                  </div>
                  <div className="font-display text-4xl font-semibold mt-3 leading-tight">
                    {details.brideName || 'Zoya'}
                    <span className="block text-xl italic font-normal my-1" style={{ color: accent }}>
                      weds
                    </span>
                    {details.groomName || 'Hamza'}
                  </div>
                  <p className="mt-4 text-xs text-white/85 leading-relaxed">
                    Scroll gently to explore Dholki, Nikkah &amp; Walima
                  </p>
                </div>
              </div>

              {/* Function Chapters (each automatically swaps the surrounding scene!) */}
              {multiEventChapters.map((ch, idx) => (
                <div key={ch.title} className="min-h-[380px] flex items-center justify-center">
                  <div
                    className="relative w-full rounded-t-[120px] rounded-b-2xl border-2 px-6 pt-10 pb-7 text-center backdrop-blur-md shadow-2xl"
                    style={{
                      backgroundColor: 'rgba(12, 8, 10, 0.72)',
                      borderColor: ch.accent,
                    }}
                  >
                    <div
                      className="text-[10px] uppercase tracking-[0.24em] font-bold"
                      style={{ color: ch.accent }}
                    >
                      Chapter 0{idx + 1} · {ch.subtitle}
                    </div>
                    <h3 className="font-display text-4xl font-semibold mt-2">{ch.title}</h3>
                    <div className="h-px w-20 mx-auto my-4" style={{ backgroundColor: `${ch.accent}77` }} />
                    <div className="text-sm font-semibold text-white">{ch.date}</div>
                    <div className="text-xs text-white/85 mt-1.5">{ch.venue}</div>
                    <div className="text-[11px] italic mt-3" style={{ color: ch.accent }}>
                      {ch.note}
                    </div>
                    {idx === 2 && <ActionLinks details={details} accent={ch.accent} />}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* =======================================================
            STORY #3: Blooming Rose -> Die-Cut Scalloped Card -> Twirling Couple -> Sliding Details
           ======================================================= */}
        {mode === 'rose-waltz' && (
          <>
            {/* Romantic twilight rose-garden gazebo backdrop */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <img
                src={waltzGardenArt}
                alt=""
                className={`w-full h-full object-cover animate-ken-burns ${paused ? 'animate-ken-burns-paused' : ''}`}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    rosePhase === 'bud' || rosePhase === 'blooming'
                      ? 'radial-gradient(circle at 50% 50%, rgba(76,12,38,0.82) 0%, rgba(22,4,12,0.96) 100%)'
                      : 'linear-gradient(180deg, rgba(24,6,18,0.38) 0%, rgba(24,6,18,0.18) 52%, rgba(20,5,14,0.84) 100%)',
                }}
              />
            </div>

            {(rosePhase === 'waltz' || rosePhase === 'details' || rosePhase === 'blooming') && (
              <MelaParticleCanvas mode="engagement-jasmine" active paused={paused} />
            )}

            {/* Phase 1 & 2: Blooming Layered Velvet Rose */}
            {(rosePhase === 'bud' || rosePhase === 'blooming') && (
              <div
                onClick={handleOpen}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleOpen();
                }}
                className="relative z-30 h-full flex flex-col items-center justify-center cursor-pointer select-none"
              >
                <div className="relative w-56 h-56 flex items-center justify-center">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
                    <div
                      key={deg}
                      className="absolute w-24 h-36 rounded-[50%] border origin-bottom transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] shadow-lg"
                      style={{
                        background:
                          idx % 2 === 0
                            ? 'radial-gradient(circle at 50% 25%, #FB7185 0%, #9F1239 75%, #4C0519 100%)'
                            : 'radial-gradient(circle at 50% 25%, #F43F5E 0%, #881337 80%, #3F0718 100%)',
                        borderColor: '#FECDD355',
                        transform:
                          rosePhase === 'blooming'
                            ? `rotate(${deg}deg) translateY(-92px) scale(1.18)`
                            : `rotate(${deg}deg) translateY(-10px) scale(0.88)`,
                        opacity: rosePhase === 'blooming' ? 0 : 1,
                      }}
                    />
                  ))}
                  {/* Glowing golden heart inside the rose */}
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-1000 ${
                      rosePhase === 'blooming' ? 'scale-150 opacity-0' : 'scale-100 animate-video-glow'
                    }`}
                    style={{
                      background: `radial-gradient(circle, #FEF3C7 0%, ${accent} 100%)`,
                      borderColor: '#FFFFFF',
                    }}
                  >
                    <span className="font-display text-lg font-bold text-[#4C0519]">
                      {initA}&amp;{initB}
                    </span>
                  </div>
                </div>

                {rosePhase === 'bud' && (
                  <button
                    type="button"
                    onClick={handleOpen}
                    className="mt-6 px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.22em] font-semibold border bg-black/50 backdrop-blur-sm cursor-pointer hover:scale-105 transition-transform"
                    style={{ borderColor: accent, color: '#FFE4E6' }}
                  >
                    Tap Rose to Bloom
                  </button>
                )}
              </div>
            )}

            {/* Phase 3: Die-Cut Scalloped Keepsake Page emerging from inside the rose */}
            {rosePhase === 'card' && (
              <div className="relative z-25 h-full flex items-center justify-center p-6">
                <div
                  className="animate-storybook-scallop relative w-full max-w-[310px] rounded-t-[130px] rounded-b-[42px] border-2 px-7 py-14 text-center shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
                  style={{
                    background: 'linear-gradient(175deg, #FFF7F9 0%, #FDE8EE 100%)',
                    borderColor: accent,
                    color: '#4C0519',
                  }}
                >
                  <div className="text-[10px] uppercase tracking-[0.28em] font-semibold text-[#9F1239]">
                    A Celebration of Love
                  </div>
                  <h2 className="font-display text-4xl font-semibold mt-4 leading-tight">
                    {getCoupleLine(details)}
                  </h2>
                  <div className="h-px w-20 mx-auto my-4 bg-[#E11D48]/35" />
                  <p className="text-xs leading-relaxed text-[#6E1A32]">
                    {details.eventTitle}
                  </p>
                </div>
              </div>
            )}

            {/* Phase 4 & 5: Twirling Romantic Couple + Gliding Wedding Details Card */}
            {(rosePhase === 'waltz' || rosePhase === 'details') && (
              <div className="relative z-25 h-full flex flex-col items-center justify-between pt-16 pb-4 px-4">
                <div className="text-center">
                  <div
                    className="text-[10px] uppercase tracking-[0.26em] font-semibold"
                    style={{ color: accent }}
                  >
                    Forever Begins Here
                  </div>
                  <h2 className="font-display text-4xl font-semibold drop-shadow-lg mt-1">
                    {getCoupleLine(details)}
                  </h2>
                </div>

                {/* Live Rotating Couple Waltz */}
                <div className="flex-1 flex items-center justify-center">
                  <TwirlingCoupleScene accent={accent} />
                </div>

                {/* Gliding Bottom Wedding Details Card */}
                {rosePhase === 'details' && (
                  <div
                    className="animate-storybook-glide-up w-full rounded-2xl border p-5 text-center backdrop-blur-md shadow-2xl"
                    style={{
                      backgroundColor: 'rgba(34, 8, 22, 0.84)',
                      borderColor: `${accent}AA`,
                    }}
                  >
                    <div className="text-[10px] uppercase tracking-[0.22em] font-semibold" style={{ color: accent }}>
                      {details.eventTitle}
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-white">
                      {details.eventDate} · {details.eventTime}
                    </div>
                    <div className="mt-1 text-xs text-white/80">
                      {details.venueName} — {details.venueAddress}
                    </div>
                    <ActionLinks details={details} accent={accent} />
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* =======================================================
            STORY #4: Green Floral Envelope -> Initials Monogram (A & H) -> Live Ink Calligraphy Writing
           ======================================================= */}
        {mode === 'ink-monogram' && (
          <>
            <LuxuryEnvelopeCover
              bgTop="#14533D"
              bgBody="#0B3325"
              flapColor="#104432"
              accent={accent}
              floralColor="#FEF3C7"
              leafColor="#86EFAC"
              hasHeavyFlorals
              initials={`${initA}&${initB}`}
              subtitle="Botanical Keepsake"
              ctaLabel="Open Emerald Envelope"
              opened={opened}
              onOpen={handleOpen}
            />

            {/* Soft botanical sunlit parchment backdrop */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <img
                src={baseArtwork}
                alt=""
                className={`w-full h-full object-cover animate-ken-burns ${paused ? 'animate-ken-burns-paused' : ''}`}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(180deg, rgba(10,32,24,0.68) 0%, rgba(10,28,22,0.82) 100%)',
                }}
              />
            </div>

            {inkPhase === 'monogram' && (
              <div className="relative z-25 h-full flex flex-col items-center justify-center p-6 animate-storybook-scallop">
                <div
                  className="w-48 h-48 rounded-full border-2 flex flex-col items-center justify-center shadow-[0_0_60px_rgba(239,226,181,0.28)]"
                  style={{
                    borderColor: accent,
                    background: 'radial-gradient(circle, rgba(23,59,45,0.92) 0%, rgba(9,24,18,0.96) 100%)',
                  }}
                >
                  <div className="font-display text-6xl font-semibold tracking-wider" style={{ color: accent }}>
                    {initA} <span className="text-3xl italic font-normal text-white/85">&amp;</span> {initB}
                  </div>
                </div>
                <p className="mt-5 text-[11px] uppercase tracking-[0.28em] text-white/80">
                  A Timeless Union
                </p>
              </div>
            )}

            {inkPhase === 'writing' && (
              <div className="relative z-25 h-full flex flex-col items-center justify-center p-6 text-center">
                <div
                  className="w-full rounded-2xl border p-6 backdrop-blur-md shadow-2xl space-y-3"
                  style={{
                    backgroundColor: 'rgba(12, 34, 25, 0.84)',
                    borderColor: `${accent}88`,
                  }}
                >
                  {renderedInkLines.map((line) => {
                    if (!line.visible && !line.isCurrent) return null;
                    const caret = line.isCurrent ? (
                      <span
                        className="inline-block w-[2px] h-[1em] ml-0.5 align-middle animate-ink-caret"
                        style={{ backgroundColor: accent }}
                      />
                    ) : null;

                    if (line.label === 'overline') {
                      return (
                        <div
                          key={line.label}
                          className="text-[10px] uppercase tracking-[0.24em] font-semibold"
                          style={{ color: accent }}
                        >
                          {line.visible}
                          {caret}
                        </div>
                      );
                    }
                    if (line.label === 'names') {
                      return (
                        <h2 key={line.label} className="font-display text-4xl font-semibold text-white pt-1">
                          {line.visible}
                          {caret}
                        </h2>
                      );
                    }
                    if (line.label === 'message') {
                      return (
                        <p key={line.label} className="font-display text-lg italic leading-relaxed text-white/90 pt-1">
                          {line.visible}
                          {caret}
                        </p>
                      );
                    }
                    if (line.label === 'date') {
                      return (
                        <div key={line.label} className="text-sm font-semibold pt-2" style={{ color: accent }}>
                          {line.visible}
                          {caret}
                        </div>
                      );
                    }
                    return (
                      <div key={line.label} className="text-xs text-white/85">
                        {line.visible}
                        {caret}
                      </div>
                    );
                  })}

                  {typedChars >= totalInkLength && (
                    <div className="pt-2 animate-compact-scene-fade">
                      <ActionLinks details={details} accent={accent} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* =======================================================
            STORY #5: Sculpted 3D Royal Double Doors -> Golden Light -> Courtyard Zoom Scroll
           ======================================================= */}
        {mode === 'grand-doors' && (
          <>
            {/* Grand Sapphire Ballroom Interior */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <img
                src={baseArtwork}
                alt=""
                className={`w-full h-full object-cover transition-transform duration-[2600ms] ease-out ${
                  opened ? 'scale-105' : 'scale-100'
                }`}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(8,17,41,0.38) 0%, rgba(8,17,41,0.22) 45%, rgba(6,12,30,0.88) 100%)',
                }}
              />
            </div>

            {opened && <MelaParticleCanvas mode="shadi-royal" active paused={paused} />}

            {/* Golden Sunlight Seam Spill */}
            {opened && (
              <div
                className="animate-seam-beam pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-25"
                style={{
                  background: `radial-gradient(ellipse at center, #FFFDF5 0%, ${accent}EE 42%, transparent 78%)`,
                }}
              />
            )}

            {/* 3D Perspective Royal Double Doors */}
            <div
              className={`story-3d-stage absolute inset-0 z-30 flex transition-opacity duration-700 ${
                opened ? 'pointer-events-none opacity-0 delay-[1600ms]' : 'opacity-100'
              }`}
              onClick={handleOpen}
            >
              {/* Left Carved Door */}
              <div
                className={`story-door-3d-left w-1/2 h-full border-r-2 relative flex items-center justify-end pr-4 cursor-pointer ${
                  opened ? 'is-open' : ''
                }`}
                style={{
                  background: 'linear-gradient(160deg, #132554 0%, #09132E 65%, #050A18 100%)',
                  borderColor: accent,
                }}
              >
                <div
                  className="absolute inset-4 border pointer-events-none"
                  style={{ borderColor: `${accent}44` }}
                />
                {/* Left Brass Ring Knocker */}
                <div
                  className="w-8 h-8 rounded-full border-4 shadow-lg"
                  style={{ borderColor: accent }}
                />
              </div>

              {/* Right Carved Door */}
              <div
                className={`story-door-3d-right w-1/2 h-full border-l-2 relative flex items-center justify-start pl-4 cursor-pointer ${
                  opened ? 'is-open' : ''
                }`}
                style={{
                  background: 'linear-gradient(200deg, #132554 0%, #09132E 65%, #050A18 100%)',
                  borderColor: accent,
                }}
              >
                <div
                  className="absolute inset-4 border pointer-events-none"
                  style={{ borderColor: `${accent}44` }}
                />
                {/* Right Brass Ring Knocker */}
                <div
                  className="w-8 h-8 rounded-full border-4 shadow-lg"
                  style={{ borderColor: accent }}
                />
              </div>

              {!opened && (
                <div className="pointer-events-none absolute inset-x-0 bottom-14 flex flex-col items-center gap-3 z-40">
                  <div
                    className="text-[11px] uppercase tracking-[0.26em] font-semibold px-4 py-1.5 rounded-full bg-black/55 border backdrop-blur-sm"
                    style={{ color: accent, borderColor: `${accent}77` }}
                  >
                    Tap Doors to Enter
                  </div>
                </div>
              )}
            </div>

            {/* Scrolling Interior Invitation */}
            <div
              ref={scrollRef}
              onWheel={() => setPaused(true)}
              onTouchStart={() => setPaused(true)}
              className="relative z-20 h-full overflow-y-auto px-5 pt-24 pb-24 space-y-8"
              style={{ scrollbarWidth: 'none' }}
            >
              <div className="min-h-[340px] flex flex-col items-center justify-end text-center">
                <div className="text-[11px] uppercase tracking-[0.28em] font-semibold" style={{ color: accent }}>
                  Welcome to the Celebration
                </div>
                <h2 className="font-display text-5xl font-semibold mt-2 drop-shadow-xl">
                  {getCoupleLine(details)}
                </h2>
                <p className="text-xs text-white/85 mt-2 tracking-widest uppercase">
                  {details.eventTitle}
                </p>
              </div>

              <div
                className="rounded-2xl border p-6 text-center backdrop-blur-md space-y-4 shadow-2xl"
                style={{
                  backgroundColor: 'rgba(8, 17, 41, 0.8)',
                  borderColor: `${accent}99`,
                }}
              >
                <p className="font-display text-xl italic leading-relaxed text-white/95">
                  “{details.message}”
                </p>
                <div className="h-px w-20 mx-auto" style={{ backgroundColor: `${accent}55` }} />
                <div className="text-base font-semibold" style={{ color: accent }}>
                  {details.eventDate} · {details.eventTime}
                </div>
                <div className="text-sm text-white">{details.venueName}</div>
                <div className="text-xs text-white/75">{details.venueAddress}</div>
                <ActionLinks details={details} accent={accent} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Caption */}
      <p className="mt-3 text-xs text-[#6B736E] text-center max-w-sm">
        {opened
          ? 'Use the top buttons to pause, mute, or replay the full animation.'
          : 'Tap inside the frame above to experience the interactive opening.'}
      </p>
    </div>
  );
};
