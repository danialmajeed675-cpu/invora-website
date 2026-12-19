import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  HeartHandshake,
  MapPin,
  MessageCircle,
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
import {
  getTemplateSceneConfig,
  type OpeningMechanism,
} from '../../utils/melaArtworks';
import { isSafeExternalUrl, normalizeWhatsappHref } from '../../utils/api';
import { musicEngine } from '../../utils/musicEngine';
import { MelaParticleCanvas } from './MelaParticleCanvas';

interface MelaVideoStageProps {
  template: InvitationTemplate;
  details: InvitationDetails;
  experience?: ExperienceSettings;
  showMusicControls?: boolean;
  startOpened?: boolean;
  fullPage?: boolean;
}

type VideoAct = 'cover' | 'prelude' | 'names' | 'location';

const DEFAULT_FALLBACK_PHOTO = '/src/assets/images/sample_couple_portrait_1797476119069.jpg';

const PACE_PRELUDE_MS: Record<ExperienceSettings['animationPace'], number> = {
  brisk: 2800,
  standard: 3900,
  graceful: 4900,
};

function getContrastInk(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#1B1105';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#1B1105' : '#FFFFFF';
}

function computeCountdown(eventDateStr?: string): { days: number; hours: number } | null {
  if (!eventDateStr) return null;
  // Clean weekday prefixes like "Saturday, 24 October 2026"
  const cleaned = eventDateStr.replace(/^[A-Za-z]+,\s*/, '').trim();
  const ts = Date.parse(cleaned);
  if (Number.isNaN(ts)) return null;
  const diffMs = ts - Date.now();
  if (diffMs <= 3600_000) return null;
  const totalHours = Math.floor(diffMs / 3600_000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return { days, hours };
}

const RITUAL_TOTAL_STEPS: Partial<Record<OpeningMechanism, number>> = {
  'rose-pluck': 6,
  'diya-circle': 5,
  'balloon-pop': 5,
  'lantern-sky': 5,
  'firework-launch': 4,
};

/** 12-Petal Mughal Golden Shamsa Mandala SVG (Shadi / Nikkah Lock) */
function ShamsaMandalaSvg({ accent, opening }: { accent: string; opening: boolean }) {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <div
      className={`relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center ${
        opening ? 'animate-iris-open' : ''
      }`}
    >
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 w-full h-full animate-spin-reverse-slow"
        fill="none"
      >
        <circle cx="100" cy="100" r="92" stroke={accent} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="100" cy="100" r="82" stroke={accent} strokeOpacity="0.8" strokeWidth="1.2" />
        {petals.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 100 100)`}>
            <path
              d="M100 10 C106 24 106 34 100 44 C94 34 94 24 100 10Z"
              fill={accent}
              fillOpacity="0.28"
              stroke={accent}
              strokeWidth="1.1"
            />
          </g>
        ))}
      </svg>

      <svg
        viewBox="0 0 200 200"
        className="relative w-32 h-32 sm:w-36 sm:h-36 animate-spin-slow drop-shadow-[0_0_24px_rgba(253,224,71,0.55)]"
        fill="none"
      >
        {petals.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 100 100)`}>
            <path
              d="M100 24 L110 56 L100 72 L90 56 Z"
              fill={accent}
              fillOpacity="0.35"
              stroke={accent}
              strokeWidth="1.2"
            />
          </g>
        ))}
        <circle cx="100" cy="100" r="34" fill="#1C0A10" stroke={accent} strokeWidth="2.2" />
        <circle cx="100" cy="100" r="25" stroke={accent} strokeOpacity="0.55" strokeDasharray="3 3" strokeWidth="1" />
        <polygon
          points="100,82 114,100 100,118 86,100"
          fill={accent}
          fillOpacity="0.85"
        />
      </svg>
    </div>
  );
}

/** Interactive 6-Petal Crimson & Gold Gulab (Pluck 1 by 1 with crystal Ting sound) */
function InteractiveRoseSvg({
  accent,
  pluckedIds,
  onPluck,
  unlocked,
  interactive = true,
}: {
  accent: string;
  pluckedIds: number[];
  onPluck?: (idx: number) => void;
  unlocked: boolean;
  interactive?: boolean;
}) {
  const petalAngles = [-90, -30, 30, 90, 150, 210];
  return (
    <div className="relative w-56 h-56 flex items-center justify-center select-none">
      {unlocked && (
        <div
          className="animate-supernova-flash absolute w-28 h-28 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle, #FFFBEB 0%, ${accent} 45%, transparent 78%)`,
          }}
        />
      )}

      {/* Stem, Velvet Emerald Leaves & Glowing Golden Rosebud Heart */}
      <svg viewBox="0 0 224 224" className="w-56 h-56 pointer-events-none" fill="none">
        <defs>
          <radialGradient id="roseCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="55%" stopColor={accent} />
            <stop offset="100%" stopColor="#9F1239" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Curving Emerald Stem */}
        <path
          d="M112 116 C112 146 108 176 112 206"
          stroke="#15803D"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M112 116 C112 146 108 176 112 206"
          stroke={accent}
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Left & Right Leaves */}
        <path
          d="M110 156 C86 144 68 152 62 168 C82 174 98 168 110 156Z"
          fill="#166534"
          stroke={accent}
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        <path
          d="M112 170 C138 158 156 164 162 180 C142 186 124 180 112 170Z"
          fill="#166534"
          stroke={accent}
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        {/* Inner Glowing Aura & Golden Bud */}
        <circle
          cx="112"
          cy="100"
          r={24 + pluckedIds.length * 4}
          fill="url(#roseCoreGlow)"
          fillOpacity={0.32 + pluckedIds.length * 0.1}
        />
        <circle cx="112" cy="100" r="19" fill="#881337" stroke={accent} strokeWidth="2" />
        <path
          d="M112 85 C121 93 121 107 112 115 C103 107 103 93 112 85Z"
          fill={accent}
          fillOpacity="0.92"
        />
        <circle cx="112" cy="100" r="5" fill="#FFFBEB" />
      </svg>

      {/* 6 Interactive Rose Petals Arranged Around Flower Center */}
      {petalAngles.map((deg, idx) => {
        const isPlucked = pluckedIds.includes(idx);
        return (
          <div
            key={deg}
            className="absolute pointer-events-none"
            style={{
              left: '50%',
              top: '44.6%',
              transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-48px)`,
            }}
          >
            <button
              type="button"
              disabled={!interactive || isPlucked}
              onClick={() => onPluck?.(idx)}
              aria-label={`Pluck rose petal ${idx + 1}`}
              className={`w-14 h-16 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full ${
                isPlucked
                  ? 'animate-petal-pluck-fly pointer-events-none'
                  : interactive
                    ? 'pointer-events-auto cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95'
                    : 'pointer-events-none'
              }`}
            >
              <svg
                viewBox="0 0 60 72"
                className="w-12 h-14 drop-shadow-[0_4px_14px_rgba(225,29,72,0.55)]"
                fill="none"
              >
                <defs>
                  <linearGradient id={`petalGrad-${idx}`} x1="30" y1="6" x2="30" y2="66" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FDA4AF" />
                    <stop offset="32%" stopColor="#E11D48" />
                    <stop offset="100%" stopColor="#881337" />
                  </linearGradient>
                </defs>
                <path
                  d="M30 6 C47 14 54 34 48 52 C42 64 35 68 30 68 C25 68 18 64 12 52 C6 34 13 14 30 6Z"
                  fill={`url(#petalGrad-${idx})`}
                  stroke={accent}
                  strokeWidth="1.6"
                />
                <path
                  d="M30 16 C32 32 32 48 30 62"
                  stroke="#FFE4E6"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}

/** Interactive 5 Mehndi Diyas Circle Around Marigold Rangoli */
function InteractiveDiyaCircleSvg({
  accent,
  litIds,
  onLight,
  unlocked,
  interactive = true,
}: {
  accent: string;
  litIds: number[];
  onLight?: (idx: number) => void;
  unlocked: boolean;
  interactive?: boolean;
}) {
  const diyaAngles = [-90, -18, 54, 126, 198];
  return (
    <div className="relative w-60 h-56 flex items-center justify-center select-none">
      {unlocked && (
        <div
          className="animate-supernova-flash absolute w-28 h-28 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle, #FFFBEB 0%, #F59E0B 48%, transparent 78%)`,
          }}
        />
      )}

      {/* Central Marigold Rangoli Medallion */}
      <svg viewBox="0 0 160 160" className="w-36 h-36 pointer-events-none animate-dholki-pulse" fill="none">
        {Array.from({ length: 10 }, (_, idx) => {
          const ang = (idx * Math.PI * 2) / 10;
          const cx = 80 + Math.cos(ang) * 52;
          const cy = 80 + Math.sin(ang) * 52;
          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx % 2 === 0 ? 7.5 : 6}
              fill={idx % 2 === 0 ? '#F97316' : '#FACC15'}
              fillOpacity={0.45 + litIds.length * 0.11}
              stroke="#FFF7ED"
              strokeWidth="1"
            />
          );
        })}
        <circle
          cx="80"
          cy="80"
          r="34"
          fill="#3B0B1B"
          stroke={accent}
          strokeWidth="2"
        />
        <circle
          cx="80"
          cy="80"
          r="20"
          fill="#F59E0B"
          fillOpacity={0.18 + litIds.length * 0.14}
        />
      </svg>

      {/* 5 Clickable Clay & Brass Diyas */}
      {diyaAngles.map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const xPct = 50 + Math.cos(rad) * 37;
        const yPct = 50 + Math.sin(rad) * 37;
        const isLit = litIds.includes(idx);

        return (
          <button
            key={deg}
            type="button"
            disabled={!interactive || isLit}
            onClick={() => onLight?.(idx)}
            aria-label={`Light Mehndi diya ${idx + 1}`}
            style={{ left: `${xPct}%`, top: `${yPct}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              interactive && !isLit
                ? 'cursor-pointer transition-transform duration-200 hover:scale-115 active:scale-95'
                : 'cursor-default'
            }`}
          >
            <svg viewBox="0 0 64 64" className="w-13 h-13 drop-shadow-[0_4px_12px_rgba(245,158,11,0.5)]" fill="none">
              {isLit ? (
                <g className="animate-candle-flicker">
                  <circle cx="32" cy="24" r="14" fill="#FDE047" fillOpacity="0.32" />
                  <path d="M32 8 C39 18 40 27 32 33 C24 27 25 18 32 8Z" fill="#FDE047" />
                  <path d="M32 16 C35 22 36 27 32 31 C28 27 29 22 32 16Z" fill="#FFFFFF" />
                </g>
              ) : (
                <circle cx="32" cy="29" r="4" fill="#FDE047" fillOpacity="0.55" />
              )}
              {/* Terracotta Scalloped Diya Lamp */}
              <path
                d="M12 34 C16 48 48 48 52 34 C44 37 20 37 12 34Z"
                fill="#9A3412"
                stroke={accent}
                strokeWidth="1.8"
              />
              <ellipse cx="32" cy="34" rx="20" ry="4.5" fill="#7C2D12" stroke={accent} strokeWidth="1.4" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

/** Interactive 5 Celebration Balloons Pop Stage */
function InteractiveBalloonPopSvg({
  poppedIds,
  onPop,
  unlocked,
  interactive = true,
}: {
  poppedIds: number[];
  onPop?: (idx: number) => void;
  unlocked: boolean;
  interactive?: boolean;
}) {
  const balloons = [
    { left: '14%', top: '28%', fill: '#F43F5E', edge: '#FDA4AF' },
    { left: '32%', top: '10%', fill: '#F59E0B', edge: '#FDE68A' },
    { left: '50%', top: '22%', fill: '#EC4899', edge: '#FBCFE8' },
    { left: '68%', top: '10%', fill: '#10B981', edge: '#A7F3D0' },
    { left: '86%', top: '28%', fill: '#8B5CF6', edge: '#DDD6FE' },
  ];

  return (
    <div className="relative w-64 h-56 flex items-center justify-center select-none">
      {unlocked && (
        <div
          className="animate-supernova-flash absolute w-32 h-32 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #FFFFFF 0%, #FDE047 45%, transparent 78%)',
          }}
        />
      )}

      {balloons.map((b, idx) => {
        const isPopped = poppedIds.includes(idx);
        return (
          <button
            key={idx}
            type="button"
            disabled={!interactive || isPopped}
            onClick={() => onPop?.(idx)}
            aria-label={`Pop balloon ${idx + 1}`}
            style={{ left: b.left, top: b.top }}
            className={`absolute -translate-x-1/2 w-14 h-28 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full ${
              isPopped
                ? 'animate-balloon-pop pointer-events-none'
                : interactive
                  ? 'animate-float-slow cursor-pointer transition-transform hover:scale-110 active:scale-95'
                  : 'pointer-events-none'
            }`}
          >
            <svg viewBox="0 0 60 110" className="w-14 h-26 drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]" fill="none">
              <ellipse cx="30" cy="34" rx="22" ry="28" fill={b.fill} stroke={b.edge} strokeWidth="1.6" />
              <ellipse cx="22" cy="22" rx="5" ry="9" transform="rotate(-18 22 22)" fill="#FFFFFF" fillOpacity="0.45" />
              <polygon points="30,61 25,67 35,67" fill={b.fill} />
              <path
                d="M30 67 Q24 80 32 90 T28 108"
                stroke="#FDE68A"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

/** Interactive 5 Glowing Sky Fanoos Lanterns */
function InteractiveLanternSkySvg({
  accent,
  litIds,
  onRelease,
  unlocked,
  interactive = true,
}: {
  accent: string;
  litIds: number[];
  onRelease?: (idx: number) => void;
  unlocked: boolean;
  interactive?: boolean;
}) {
  const lanterns = [
    { left: '15%', top: '34%' },
    { left: '33%', top: '12%' },
    { left: '50%', top: '26%' },
    { left: '67%', top: '14%' },
    { left: '85%', top: '36%' },
  ];

  return (
    <div className="relative w-64 h-56 flex items-center justify-center select-none">
      {unlocked && (
        <div
          className="animate-supernova-flash absolute w-32 h-32 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle, #FFFBEB 0%, ${accent} 48%, transparent 78%)`,
          }}
        />
      )}

      {lanterns.map((pos, idx) => {
        const isLit = litIds.includes(idx);
        return (
          <button
            key={idx}
            type="button"
            disabled={!interactive || isLit}
            onClick={() => onRelease?.(idx)}
            aria-label={`Light and release sky lantern ${idx + 1}`}
            style={{ left: pos.left, top: pos.top }}
            className={`absolute -translate-x-1/2 w-13 h-24 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xl ${
              isLit
                ? 'animate-hero-lantern-ascend pointer-events-none'
                : interactive
                  ? 'animate-sway-slow cursor-pointer transition-transform hover:scale-110 active:scale-95'
                  : 'pointer-events-none'
            }`}
          >
            <svg viewBox="0 0 60 92" className="w-12 h-22 drop-shadow-[0_0_14px_rgba(253,224,71,0.5)]" fill="none">
              <line x1="30" y1="0" x2="30" y2="12" stroke={accent} strokeWidth="1.8" />
              <path d="M16 28 C18 15 42 15 44 28 Z" fill="#1A0E12" stroke={accent} strokeWidth="1.6" />
              <polygon
                points="14,28 46,28 41,66 19,66"
                fill={isLit ? '#FEF08A' : 'rgba(253,224,71,0.22)'}
                stroke={accent}
                strokeWidth="1.8"
              />
              <ellipse
                cx="30"
                cy="47"
                rx="5"
                ry="10"
                fill="#FFFFFF"
                fillOpacity={isLit ? 0.95 : 0.45}
              />
              <path d="M19 66 H41 L35 76 H25 Z" fill="#1A0E12" stroke={accent} strokeWidth="1.5" />
              <line x1="30" y1="76" x2="30" y2="87" stroke={accent} strokeWidth="1.5" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

/** Interactive 4 Royal Fireworks Sky-Rockets Launch */
function InteractiveFireworksSvg({
  accent,
  launchedIds,
  onLaunch,
  unlocked,
  interactive = true,
}: {
  accent: string;
  launchedIds: number[];
  onLaunch?: (idx: number) => void;
  unlocked: boolean;
  interactive?: boolean;
}) {
  const rockets = [
    { left: '17%', top: '28%', tip: '#F43F5E', body: '#FDE047' },
    { left: '39%', top: '14%', tip: '#F59E0B', body: '#FFFBEB' },
    { left: '61%', top: '16%', tip: '#EC4899', body: '#FDE047' },
    { left: '83%', top: '30%', tip: '#38BDF8', body: '#FDE68A' },
  ];

  return (
    <div className="relative w-64 h-56 flex items-center justify-center select-none">
      {unlocked && (
        <div
          className="animate-supernova-flash absolute w-32 h-32 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle, #FFFBEB 0%, ${accent} 48%, transparent 78%)`,
          }}
        />
      )}

      {/* Subtle Palace Skyline Base Silhouette */}
      <svg
        viewBox="0 0 260 60"
        className="absolute bottom-2 inset-x-0 w-full h-12 opacity-45 pointer-events-none"
        fill="none"
      >
        <path
          d="M10 58 H250 M40 58 V38 C40 28 60 28 60 38 V58 M105 58 V24 C105 10 155 10 155 24 V58 M200 58 V38 C200 28 220 28 220 38 V58"
          stroke={accent}
          strokeWidth="1.4"
        />
      </svg>

      {rockets.map((r, idx) => {
        const isLaunched = launchedIds.includes(idx);
        return (
          <button
            key={idx}
            type="button"
            disabled={!interactive || isLaunched}
            onClick={() => onLaunch?.(idx)}
            aria-label={`Launch fireworks rocket ${idx + 1}`}
            style={{ left: r.left, top: r.top }}
            className={`absolute -translate-x-1/2 w-12 h-28 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xl ${
              isLaunched
                ? 'animate-rocket-streak pointer-events-none'
                : interactive
                  ? 'animate-float-slow cursor-pointer transition-transform hover:scale-110 active:scale-95'
                  : 'pointer-events-none'
            }`}
          >
            <svg viewBox="0 0 56 108" className="w-12 h-24 drop-shadow-[0_0_14px_rgba(253,224,71,0.55)]" fill="none">
              <polygon points="28,8 42,30 14,30" fill={r.tip} stroke={accent} strokeWidth="1.5" />
              <rect x="20" y="30" width="16" height="36" rx="3" fill="#1E101C" stroke={r.body} strokeWidth="1.8" />
              <path d="M20 42 L36 48 M20 54 L36 60" stroke={r.tip} strokeWidth="2" />
              <line x1="28" y1="66" x2="28" y2="96" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="28" cy="70" r="5" fill="#FDE047" className="animate-sparkle-pulse" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

/** Royal Mughal Scalloped Wax Seal & Crossed Silk Ribbons */
function RoyalWaxSealSvg({ accent, broken }: { accent: string; broken: boolean }) {
  return (
    <div className="relative w-56 h-44 flex items-center justify-center select-none">
      {/* Left & Right Silk Ribbons */}
      <div
        className={`absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-2.5 rounded-l-full opacity-85 ${
          broken ? 'animate-ribbon-left' : ''
        }`}
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${accent}CC 65%, ${accent} 100%)`,
        }}
      />
      <div
        className={`absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-2.5 rounded-r-full opacity-85 ${
          broken ? 'animate-ribbon-right' : ''
        }`}
        style={{
          background: `linear-gradient(270deg, transparent 0%, ${accent}CC 65%, ${accent} 100%)`,
        }}
      />

      {/* Embossed Mughal Wax Seal Crest */}
      <div className={`relative z-10 ${broken ? 'animate-seal-break' : 'animate-float-slow'}`}>
        <svg viewBox="0 0 120 120" className="w-28 h-28 drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]" fill="none">
          <circle cx="60" cy="60" r="46" fill="#7F1D1D" stroke={accent} strokeWidth="2.5" />
          <circle cx="60" cy="60" r="37" fill="#991B1B" stroke={accent} strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="3 3" />
          <polygon
            points="60,28 69,50 92,60 69,70 60,92 51,70 28,60 51,50"
            fill={accent}
            fillOpacity="0.92"
          />
          <circle cx="60" cy="60" r="10" fill="#7F1D1D" stroke="#FFFBEB" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}

/** Twin Interlocking Solitaire Diamond Rings SVG */
function TwinRingsSvg({ accent, united }: { accent: string; united: boolean }) {
  return (
    <div className="relative w-56 h-36 flex items-center justify-center">
      {united && (
        <div
          className="animate-supernova-flash absolute w-24 h-24 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #FFFFFF 0%, #FDE68A 48%, transparent 78%)',
          }}
        />
      )}
      <div className={`ring-glide-left ${united ? 'is-united' : ''}`}>
        <svg viewBox="0 0 110 110" className="w-24 h-24 drop-shadow-[0_0_16px_rgba(253,224,71,0.5)]" fill="none">
          <circle cx="55" cy="64" r="30" stroke={accent} strokeWidth="5.5" />
          <circle cx="55" cy="64" r="24" stroke="#FFFBEB" strokeOpacity="0.45" strokeWidth="1" />
          <polygon points="55,14 68,26 55,36 42,26" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" />
        </svg>
      </div>
      <div className={`ring-glide-right -ml-4 ${united ? 'is-united' : ''}`}>
        <svg viewBox="0 0 110 110" className="w-24 h-24 drop-shadow-[0_0_16px_rgba(253,224,71,0.5)]" fill="none">
          <circle cx="55" cy="64" r="30" stroke="#F9A8D4" strokeWidth="5.5" />
          <circle cx="55" cy="64" r="24" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
          <polygon points="55,14 68,26 55,36 42,26" fill="#FFF1F2" stroke="#F9A8D4" strokeWidth="1.8" />
        </svg>
      </div>
    </div>
  );
}

export const MelaVideoStage: React.FC<MelaVideoStageProps> = ({
  template,
  details,
  experience,
  showMusicControls = true,
  startOpened = false,
  fullPage = false,
}) => {
  const scene = getTemplateSceneConfig(template, details);
  const accent = template.palette.accent || '#F7C644';
  const doorBase = template.palette.bg || '#4A0B18';
  const allowMusic = (experience?.enableMusicControls ?? true) && showMusicControls;
  const enableParticles = experience?.enablePetals ?? true;
  const pace = experience?.animationPace ?? 'standard';
  const defaultVol = experience?.defaultMusicVolume ?? 0.32;
  const preludeDuration = PACE_PRELUDE_MS[pace];

  const [act, setAct] = useState<VideoAct>(startOpened ? 'names' : 'cover');
  const [portalOpen, setPortalOpen] = useState<boolean>(startOpened);
  const [preludeProgress, setPreludeProgress] = useState<number>(startOpened ? 100 : 0);
  const [paused, setPaused] = useState<boolean>(false);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(true);
  const [burstKey, setBurstKey] = useState<number>(0);

  // Multi-tap ceremonial progress (Rose petals / Diyas / Balloons / Sky lanterns)
  const totalRitualSteps = RITUAL_TOTAL_STEPS[scene.openingStyle] ?? 1;
  const isMultiStepRitual = totalRitualSteps > 1;
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [isAutoCompleting, setIsAutoCompleting] = useState<boolean>(false);
  const doneStepsRef = useRef<number[]>([]);
  const autoRitualTimersRef = useRef<number[]>([]);

  // Interactive guest blessing counter & toast inside opened invitation
  const [blessingCount, setBlessingCount] = useState<number>(0);
  const [showBlessingToast, setShowBlessingToast] = useState<boolean>(false);

  // Subtle 3D parallax tilt for desktop/touch delight
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const countdown = useMemo(() => computeCountdown(details.eventDate), [details.eventDate]);

  const touchStartX = useRef<number | null>(null);
  const portalTimerRef = useRef<number | null>(null);
  const preludeTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const progressRafRef = useRef<number | null>(null);

  const updateDoneSteps = (next: number[]) => {
    doneStepsRef.current = next;
    setDoneSteps(next);
  };

  const clearAutoRitualTimers = () => {
    autoRitualTimersRef.current.forEach((id) => window.clearTimeout(id));
    autoRitualTimersRef.current = [];
    setIsAutoCompleting(false);
  };

  const clearPreludeTimers = () => {
    clearAutoRitualTimers();
    if (portalTimerRef.current !== null) {
      window.clearTimeout(portalTimerRef.current);
      portalTimerRef.current = null;
    }
    if (preludeTimerRef.current !== null) {
      window.clearTimeout(preludeTimerRef.current);
      preludeTimerRef.current = null;
    }
    if (progressRafRef.current !== null) {
      window.cancelAnimationFrame(progressRafRef.current);
      progressRafRef.current = null;
    }
  };

  useEffect(() => {
    clearPreludeTimers();
    updateDoneSteps([]);
    setPortalOpen(startOpened);
    setAct(startOpened ? 'names' : 'cover');
    setPreludeProgress(startOpened ? 100 : 0);
  }, [template.id, scene.openingStyle]);

  useEffect(() => {
    return () => {
      clearPreludeTimers();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      musicEngine.stop();
    };
  }, []);

  const startPreludeSequence = () => {
    clearPreludeTimers();
    setPaused(false);
    setAct('prelude');
    setPortalOpen(false);
    setPreludeProgress(0);
    setBurstKey((k) => k + 1);

    if (allowMusic && !muted) {
      musicEngine.playUnlockFlourish(template.category);
      if (!musicPlaying) {
        musicEngine.start(template.musicPreset || template.category, defaultVol);
        musicEngine.setMuted(false);
        setMusicPlaying(true);
      }
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setPortalOpen(true);
      setPreludeProgress(100);
      setAct('names');
      return;
    }

    portalTimerRef.current = window.setTimeout(() => {
      setPortalOpen(true);
    }, 320);

    const startTime = performance.now();
    const animateProgress = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / preludeDuration) * 100);
      setPreludeProgress(pct);
      if (pct < 100) {
        progressRafRef.current = window.requestAnimationFrame(animateProgress);
      }
    };
    progressRafRef.current = window.requestAnimationFrame(animateProgress);

    preludeTimerRef.current = window.setTimeout(() => {
      setPreludeProgress(100);
      setAct('names');
      setBurstKey((k) => k + 1);
    }, preludeDuration);
  };

  const handleStepTap = (stepIdx: number) => {
    if (act !== 'cover' || isAutoCompleting) return;
    if (doneStepsRef.current.includes(stepIdx)) return;

    const next = [...doneStepsRef.current, stepIdx];
    updateDoneSteps(next);

    if (allowMusic && !muted) {
      musicEngine.playTingBell(next.length - 1, template.category);
    }
    setBurstKey((k) => k + 1);

    if (next.length >= totalRitualSteps) {
      const finishTimer = window.setTimeout(() => {
        startPreludeSequence();
      }, 420);
      autoRitualTimersRef.current.push(finishTimer);
    }
  };

  const triggerAutoCompleteRitual = () => {
    if (act !== 'cover' || isAutoCompleting) return;
    if (!isMultiStepRitual) {
      startPreludeSequence();
      return;
    }

    const remaining = Array.from({ length: totalRitualSteps }, (_, i) => i).filter(
      (i) => !doneStepsRef.current.includes(i),
    );
    if (remaining.length === 0) {
      startPreludeSequence();
      return;
    }

    setIsAutoCompleting(true);
    remaining.forEach((stepIdx, seqIdx) => {
      const delay = seqIdx * 170;
      const timer = window.setTimeout(() => {
        const next = doneStepsRef.current.includes(stepIdx)
          ? doneStepsRef.current
          : [...doneStepsRef.current, stepIdx];
        updateDoneSteps(next);
        if (allowMusic && !muted) {
          musicEngine.playTingBell(next.length - 1, template.category);
        }
        setBurstKey((k) => k + 1);

        if (seqIdx === remaining.length - 1) {
          const finishTimer = window.setTimeout(() => {
            setIsAutoCompleting(false);
            startPreludeSequence();
          }, 360);
          autoRitualTimersRef.current.push(finishTimer);
        }
      }, delay);
      autoRitualTimersRef.current.push(timer);
    });
  };

  const handleReplay = () => {
    clearPreludeTimers();
    updateDoneSteps([]);
    setPortalOpen(false);
    setPreludeProgress(0);
    setPaused(false);
    setAct('cover');
  };

  const togglePlayPause = () => {
    if (act === 'cover') {
      triggerAutoCompleteRitual();
      return;
    }
    const nextPaused = !paused;
    setPaused(nextPaused);
    if (allowMusic) {
      if (nextPaused && musicPlaying) {
        musicEngine.stop();
        setMusicPlaying(false);
      } else if (!nextPaused && !musicPlaying && !muted) {
        musicEngine.start(template.musicPreset || template.category, defaultVol);
        musicEngine.setMuted(false);
        setMusicPlaying(true);
      }
    }
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    musicEngine.setMuted(nextMuted);
    if (!nextMuted && allowMusic && !musicPlaying && act !== 'cover') {
      musicEngine.start(template.musicPreset || template.category, defaultVol);
      musicEngine.setMuted(false);
      setMusicPlaying(true);
    }
  };

  const handleSendBlessing = () => {
    setBurstKey((k) => k + 1);
    setBlessingCount((c) => c + 1);
    setShowBlessingToast(true);
    if (allowMusic && !muted) {
      musicEngine.playUnlockFlourish(template.category);
    }
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setShowBlessingToast(false);
    }, 2600);
  };

  const jumpToAct = (target: Exclude<VideoAct, 'cover'>) => {
    if (target === 'prelude') {
      startPreludeSequence();
      return;
    }
    clearPreludeTimers();
    setPortalOpen(true);
    setPreludeProgress(100);
    setAct(target);
    if (allowMusic && !musicPlaying && !muted) {
      musicEngine.start(template.musicPreset || template.category, defaultVol);
      musicEngine.setMuted(false);
      setMusicPlaying(true);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (delta > 38 && act === 'names') {
      jumpToAct('location');
    } else if (delta < -38 && act === 'location') {
      jumpToAct('names');
    }
    touchStartX.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || act === 'cover') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 4.5 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const isBirthday = template.category === 'Birthday' || template.category === 'Party';
  const primaryHeading = isBirthday
    ? details.celebrantName || details.brideName || 'Guest of Honour'
    : `${details.brideName || 'Bride'} & ${details.groomName || 'Groom'}`;

  const hasMap = isSafeExternalUrl(details.googleMapsUrl);
  const hasWa = Boolean(details.contactWhatsapp && details.contactWhatsapp.trim().length >= 7);
  const ctaTextColor = getContrastInk(accent);

  const stageFrameClass = fullPage
    ? 'relative w-full min-h-[100dvh] sm:min-h-0 sm:h-[92dvh] sm:max-h-[860px] sm:max-w-[460px] sm:rounded-[28px] sm:border sm:shadow-[0_30px_90px_rgba(0,0,0,0.88)] overflow-hidden flex flex-col justify-between bg-[#0B080A]'
    : 'relative w-full max-w-[440px] mx-auto min-h-[660px] rounded-[26px] border-2 shadow-2xl overflow-hidden flex flex-col justify-between bg-[#0B080A]';

  const { openingStyle } = scene;

  return (
    <div
      className={
        fullPage
          ? 'relative w-full min-h-[100dvh] flex items-center justify-center sm:p-4 overflow-hidden bg-[#090608]'
          : 'py-2'
      }
    >
      {/* Desktop Ambient Theatre Backdrop behind 9:16 Cinema Frame */}
      {fullPage && (
        <div
          className="hidden sm:block pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <img
            src={scene.artworkSrc}
            alt=""
            className="w-full h-full object-cover scale-110 blur-2xl opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/75" />
        </div>
      )}

      {/* 9:16 Vertical Animated Video Cinema Stage */}
      <div
        className={stageFrameClass}
        style={{ borderColor: `${accent}66` }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* LAYER 1: Full-Bleed Animated Ken Burns Painting */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={scene.artworkSrc}
            alt=""
            className={`w-full h-full object-cover animate-ken-burns ${
              paused ? 'animate-ken-burns-paused' : ''
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,5,8,0.56) 0%, rgba(8,5,8,0.10) 34%, rgba(8,5,8,0.44) 64%, rgba(8,5,8,0.92) 100%)',
            }}
          />
        </div>

        {/* LAYER 2: Real-Time 60fps Canvas Particles & Fireworks */}
        <MelaParticleCanvas
          mode={scene.particleMode}
          active={enableParticles}
          paused={paused}
          burstKey={burstKey}
        />

        {/* LAYER 3: 8 BESPOKE CEREMONIAL OPENING PORTALS (Opaque Cover -> Living Reveal) */}
        {(act === 'cover' || act === 'prelude') && (
          <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
            {portalOpen && (
              <div
                className="animate-seam-beam absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 z-30 pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse at center, #FFFDF5 0%, ${accent}EE 38%, transparent 78%)`,
                  filter: 'blur(7px)',
                }}
              />
            )}

            {/* PORTAL 1: SHADI MUGHAL ARCH VEIL (ROSE PLUCK, WAX SEAL & SHAMSA MANDALA) */}
            {(openingStyle === 'iris-mandala' ||
              openingStyle === 'rose-pluck' ||
              openingStyle === 'wax-seal') && (
              <div
                className={`absolute inset-0 ${portalOpen ? 'animate-veil-lift' : ''}`}
                style={{
                  background: `radial-gradient(circle at 50% 48%, rgba(28,8,14,0.88) 0%, ${doorBase} 62%, #0D0508 100%)`,
                }}
              >
                <div
                  className="h-full w-full opacity-35"
                  style={{
                    backgroundImage: `radial-gradient(${accent}33 1px, transparent 1px)`,
                    backgroundSize: '20px 20px',
                  }}
                />
                <div
                  className="absolute inset-4 rounded-t-[160px] rounded-b-2xl border opacity-55"
                  style={{ borderColor: accent }}
                />
              </div>
            )}

            {/* PORTAL 2: CLEAN SEAMLESS EMERALD-VELVET MEHNDI CURTAINS + MARIGOLD TORAN */}
            {openingStyle === 'diya-circle' && (
              <>
                <div
                  className={`curtain-left absolute inset-y-0 left-0 w-1/2 border-r ${
                    portalOpen ? 'is-open' : ''
                  }`}
                  style={{
                    background: 'linear-gradient(155deg, #0A4632 0%, #05281C 62%, #02140E 100%)',
                    borderColor: `${accent}88`,
                    boxShadow: 'inset -18px 0 38px rgba(0,0,0,0.45)',
                  }}
                />
                <div
                  className={`curtain-right absolute inset-y-0 right-0 w-1/2 border-l ${
                    portalOpen ? 'is-open' : ''
                  }`}
                  style={{
                    background: 'linear-gradient(205deg, #0A4632 0%, #05281C 62%, #02140E 100%)',
                    borderColor: `${accent}88`,
                    boxShadow: 'inset 18px 0 38px rgba(0,0,0,0.45)',
                  }}
                />
                {/* Delicate Hand-Crafted Scalloped Marigold Toran Along Top */}
                {!portalOpen && (
                  <svg
                    viewBox="0 0 400 28"
                    className="absolute top-0 inset-x-0 w-full h-7 opacity-85 pointer-events-none"
                    preserveAspectRatio="none"
                    fill="none"
                  >
                    <path
                      d="M0 0 Q50 26 100 0 Q150 26 200 0 Q250 26 300 0 Q350 26 400 0"
                      stroke="#F59E0B"
                      strokeWidth="2"
                    />
                    {[25, 50, 75, 125, 150, 175, 225, 250, 275, 325, 350, 375].map((cx, i) => (
                      <circle
                        key={cx}
                        cx={cx}
                        cy={i % 3 === 1 ? 13 : 8}
                        r={i % 3 === 1 ? 4 : 3}
                        fill={i % 2 === 0 ? '#F97316' : '#FACC15'}
                      />
                    ))}
                  </svg>
                )}
              </>
            )}

            {/* PORTAL 3: STARLIT SILK VEIL BACKDROP THAT BLOOMS APART ON UNLOCK */}
            {(openingStyle === 'balloon-pop' ||
              openingStyle === 'ring-constellation' ||
              openingStyle === 'lantern-sky' ||
              openingStyle === 'firework-launch') && (
              <div
                className={`portal-backdrop-fade absolute inset-0 ${
                  portalOpen ? 'is-open pointer-events-none' : ''
                }`}
                style={{
                  background: `radial-gradient(circle at 50% 48%, rgba(22,12,24,0.88) 0%, ${doorBase} 68%, #09050A 100%)`,
                }}
              >
                <div
                  className="h-full w-full opacity-35"
                  style={{
                    backgroundImage: `radial-gradient(${accent}38 1px, transparent 1px)`,
                    backgroundSize: '24px 24px',
                  }}
                />
                <div
                  className="absolute inset-4 rounded-2xl border opacity-45"
                  style={{ borderColor: accent }}
                />
              </div>
            )}
          </div>
        )}

        {/* LAYER 4: Top Reels Progress Bar & Floating Controls */}
        <div className="relative z-40 px-3.5 pt-3.5 space-y-2.5">
          {act !== 'cover' && (
            <div
              className="grid grid-cols-3 gap-1.5"
              role="tablist"
              aria-label="Invitation Story Scenes"
            >
              {[
                { id: 'prelude' as const, label: '01 Opening' },
                { id: 'names' as const, label: '02 Invitation' },
                { id: 'location' as const, label: '03 Venue & Map' },
              ].map((seg, idx) => {
                const activeIdx = act === 'prelude' ? 0 : act === 'names' ? 1 : 2;
                const fillPct =
                  idx < activeIdx
                    ? 100
                    : idx > activeIdx
                      ? 0
                      : act === 'prelude'
                        ? preludeProgress
                        : 100;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => jumpToAct(seg.id)}
                    className="group text-left cursor-pointer py-1"
                    aria-label={seg.label}
                  >
                    <div className="h-1 w-full rounded-full bg-white/25 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${fillPct}%`,
                          backgroundColor: accent,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[10px] uppercase tracking-[0.18em] text-white/90 font-semibold">
              <Sparkles className="w-3 h-3" style={{ color: accent }} />
              <span>{act === 'cover' ? 'Sealed Invitation' : 'Live Motion'}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {act !== 'cover' && (
                <>
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    aria-label={paused ? 'Resume Video Motion' : 'Pause Video Motion'}
                    title={paused ? 'Resume' : 'Pause'}
                    className="w-9 h-9 rounded-full flex items-center justify-center bg-black/45 backdrop-blur-md border text-white hover:scale-105 transition-transform cursor-pointer"
                    style={{ borderColor: `${accent}70` }}
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label="Replay Opening"
                    title="Replay Opening"
                    className="w-9 h-9 rounded-full flex items-center justify-center bg-black/45 backdrop-blur-md border text-white hover:scale-105 transition-transform cursor-pointer"
                    style={{ borderColor: `${accent}70` }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              {allowMusic && (
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
                  title={muted ? 'Unmute' : 'Mute'}
                  className="w-9 h-9 rounded-full flex items-center justify-center bg-black/45 backdrop-blur-md border text-white hover:scale-105 transition-transform cursor-pointer"
                  style={{ borderColor: `${accent}70` }}
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* LAYER 5: Interactive Content */}
        <div className="relative z-30 flex-1 flex flex-col justify-between p-4 sm:p-5 pb-6">
          {/* -------- COVER RITUAL STAGE (ZERO NAMES! POETIC MEHMAAN MESSAGE + CUSTOM INTERACTIVE PORTAL) -------- */}
          {act === 'cover' && (
            <div className="flex-1 flex flex-col items-center justify-between py-2 text-center">
              <div className="px-3 max-w-[350px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                <div
                  className="text-[11px] uppercase tracking-[0.26em] font-semibold"
                  style={{ color: accent }}
                >
                  {scene.suiteLabel}
                </div>
                <h2 className="font-display text-3xl sm:text-[2.1rem] font-semibold text-white mt-1.5 leading-[1.1] text-balance">
                  {scene.coverTitle}
                </h2>
                <p className="mt-2 text-xs sm:text-[13px] text-white/90 leading-relaxed font-medium">
                  {scene.guestWelcome}
                </p>
              </div>

              {/* Center Bespoke Interactive Ritual Emblem (Multi-Tap or Unlock Seal) */}
              <div className="my-auto flex flex-col items-center">
                {openingStyle === 'rose-pluck' && (
                  <InteractiveRoseSvg
                    accent={accent}
                    pluckedIds={doneSteps}
                    onPluck={handleStepTap}
                    unlocked={false}
                  />
                )}
                {openingStyle === 'diya-circle' && (
                  <InteractiveDiyaCircleSvg
                    accent={accent}
                    litIds={doneSteps}
                    onLight={handleStepTap}
                    unlocked={false}
                  />
                )}
                {openingStyle === 'balloon-pop' && (
                  <InteractiveBalloonPopSvg
                    poppedIds={doneSteps}
                    onPop={handleStepTap}
                    unlocked={false}
                  />
                )}
                {openingStyle === 'lantern-sky' && (
                  <InteractiveLanternSkySvg
                    accent={accent}
                    litIds={doneSteps}
                    onRelease={handleStepTap}
                    unlocked={false}
                  />
                )}
                {openingStyle === 'firework-launch' && (
                  <InteractiveFireworksSvg
                    accent={accent}
                    launchedIds={doneSteps}
                    onLaunch={handleStepTap}
                    unlocked={false}
                  />
                )}

                {(openingStyle === 'iris-mandala' ||
                  openingStyle === 'ring-constellation' ||
                  openingStyle === 'wax-seal') && (
                  <button
                    type="button"
                    onClick={startPreludeSequence}
                    aria-label={scene.playCta}
                    className="group relative flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
                  >
                    {openingStyle === 'iris-mandala' && (
                      <ShamsaMandalaSvg accent={accent} opening={false} />
                    )}
                    {openingStyle === 'ring-constellation' && (
                      <TwinRingsSvg accent={accent} united={false} />
                    )}
                    {openingStyle === 'wax-seal' && (
                      <RoyalWaxSealSvg accent={accent} broken={false} />
                    )}
                  </button>
                )}

                {/* Progress Indicator & Quick Complete CTA */}
                <button
                  type="button"
                  onClick={triggerAutoCompleteRitual}
                  disabled={isAutoCompleting}
                  className="mt-2 min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-xl cursor-pointer transition-transform hover:scale-105 animate-video-glow disabled:opacity-75"
                  style={{
                    backgroundColor: accent,
                    color: ctaTextColor,
                  }}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isMultiStepRitual && doneSteps.length > 0 && doneSteps.length < totalRitualSteps
                      ? `${doneSteps.length}/${totalRitualSteps} · Complete & Open`
                      : scene.playCta}
                  </span>
                </button>
              </div>

              <div className="text-[11px] uppercase tracking-[0.2em] text-white/80 drop-shadow">
                {isMultiStepRitual && doneSteps.length > 0 && doneSteps.length < totalRitualSteps
                  ? `${totalRitualSteps - doneSteps.length} left · Tap to continue`
                  : scene.ritualActionLabel}
              </div>
            </div>
          )}

          {/* -------- ACT 1: CEREMONIAL PORTAL ANIMATING OPEN -------- */}
          {act === 'prelude' && (
            <div className="flex-1 flex flex-col items-center justify-between py-2 text-center pointer-events-none">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-40">
                {openingStyle === 'iris-mandala' && (
                  <ShamsaMandalaSvg accent={accent} opening={portalOpen} />
                )}
                {openingStyle === 'wax-seal' && (
                  <RoyalWaxSealSvg accent={accent} broken={portalOpen} />
                )}
                {openingStyle === 'rose-pluck' && (
                  <InteractiveRoseSvg
                    accent={accent}
                    pluckedIds={[0, 1, 2, 3, 4, 5]}
                    unlocked={portalOpen}
                    interactive={false}
                  />
                )}
                {openingStyle === 'diya-circle' && (
                  <InteractiveDiyaCircleSvg
                    accent={accent}
                    litIds={[0, 1, 2, 3, 4]}
                    unlocked={portalOpen}
                    interactive={false}
                  />
                )}
                {openingStyle === 'balloon-pop' && (
                  <InteractiveBalloonPopSvg
                    poppedIds={[0, 1, 2, 3, 4]}
                    unlocked={portalOpen}
                    interactive={false}
                  />
                )}
                {openingStyle === 'lantern-sky' && (
                  <InteractiveLanternSkySvg
                    accent={accent}
                    litIds={[0, 1, 2, 3, 4]}
                    unlocked={portalOpen}
                    interactive={false}
                  />
                )}
                {openingStyle === 'firework-launch' && (
                  <InteractiveFireworksSvg
                    accent={accent}
                    launchedIds={[0, 1, 2, 3]}
                    unlocked={portalOpen}
                    interactive={false}
                  />
                )}
                {openingStyle === 'ring-constellation' && (
                  <TwinRingsSvg accent={accent} united={portalOpen} />
                )}
              </div>

              <div className="animate-video-title px-4 py-3 rounded-2xl bg-black/35 backdrop-blur-[3px] border border-white/10">
                <div
                  className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-semibold"
                  style={{ color: accent }}
                >
                  {scene.preludeLead}
                </div>
                <div className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1">
                  {scene.preludeSubtitle}
                </div>
              </div>

              <div className="pointer-events-auto pb-1">
                <button
                  type="button"
                  onClick={() => jumpToAct('names')}
                  className="min-h-[40px] inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-black/45 backdrop-blur-md text-[11px] font-semibold text-white/90 hover:text-white border border-white/20 cursor-pointer"
                >
                  Skip Intro
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* -------- ACT 2 & 3: NAMES REVEAL + COUNTDOWN + DUA SHOWER + VENUE -------- */}
          {(act === 'names' || act === 'location') && (
            <div
              className="relative grid w-full my-auto transition-transform duration-200 ease-out"
              style={{
                transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              {/* Floating Blessing Confirmation Toast */}
              {showBlessingToast && (
                <div
                  className="animate-blessing-toast absolute -top-9 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap px-4 py-1.5 rounded-full text-[11px] font-semibold text-white bg-black/75 backdrop-blur-md border shadow-xl pointer-events-none"
                  style={{ borderColor: accent }}
                >
                  {scene.blessingToast}
                </div>
              )}

              {/* PANEL 0: NAMES REVEAL & INTERACTIVE BLESSING */}
              <div
                aria-hidden={act !== 'names'}
                className={`col-start-1 row-start-1 my-auto transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  act === 'names'
                    ? 'translate-x-0 opacity-100 pointer-events-auto'
                    : '-translate-x-full opacity-0 pointer-events-none'
                }`}
              >
                <div
                  className="relative rounded-t-[130px] rounded-b-2xl border px-5 py-5 sm:px-6 sm:py-6 text-center backdrop-blur-[5px] shadow-2xl animate-invite-emerge"
                  style={{
                    backgroundColor: 'rgba(10, 6, 10, 0.46)',
                    borderColor: `${accent}88`,
                  }}
                >
                  <div
                    className="pointer-events-none absolute inset-2 rounded-t-[122px] rounded-b-xl border opacity-45"
                    style={{ borderColor: accent }}
                    aria-hidden="true"
                  />

                  <p
                    className="relative text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-semibold"
                    style={{ color: accent }}
                  >
                    {scene.preludeLead}
                  </p>

                  {template.supportsPhoto && (
                    <div
                      className="relative my-3 mx-auto w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-[3px] shadow-xl"
                      style={{ borderColor: accent }}
                    >
                      <img
                        src={details.photoUrl?.trim() || DEFAULT_FALLBACK_PHOTO}
                        alt="Celebration Portrait"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_FALLBACK_PHOTO;
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="relative text-[11px] uppercase tracking-[0.22em] font-semibold text-white/80 mt-2">
                    {details.eventTitle}
                  </div>

                  <h1 className="relative font-display text-3xl sm:text-4xl font-semibold text-white mt-1.5 leading-[1.06]">
                    {isBirthday ? (
                      details.celebrantName || details.brideName || 'Guest of Honour'
                    ) : (
                      <>
                        <span>{details.brideName || 'Bride'}</span>{' '}
                        <span className="italic font-normal mx-1" style={{ color: accent }}>
                          &amp;
                        </span>{' '}
                        <span>{details.groomName || 'Groom'}</span>
                      </>
                    )}
                  </h1>

                  <p className="relative mt-2 text-[11.5px] sm:text-xs text-white/85 leading-relaxed max-w-xs mx-auto line-clamp-3">
                    {details.message || scene.guestWelcome}
                  </p>

                  {/* Date & Live Countdown Strip */}
                  <div className="relative mt-3 flex flex-wrap items-center justify-center gap-2">
                    <div
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold text-white"
                      style={{
                        borderColor: `${accent}70`,
                        backgroundColor: 'rgba(255,255,255,0.08)',
                      }}
                    >
                      <Calendar className="w-3.5 h-3.5" style={{ color: accent }} />
                      <span>{details.eventDate}</span>
                    </div>
                    {countdown && (
                      <div
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold tabular-nums text-white/90"
                        style={{
                          borderColor: `${accent}50`,
                          backgroundColor: 'rgba(0,0,0,0.3)',
                        }}
                      >
                        <span>
                          {countdown.days}d · {countdown.hours}h left
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Interactive Guest Dua & Shower Blessings + Venue Slide CTA */}
                  <div className="relative mt-4 pt-3.5 border-t space-y-2.5" style={{ borderColor: `${accent}45` }}>
                    <button
                      type="button"
                      onClick={handleSendBlessing}
                      className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border text-white hover:bg-white/10 transition-colors cursor-pointer"
                      style={{ borderColor: `${accent}88` }}
                    >
                      <HeartHandshake className="w-4 h-4" style={{ color: accent }} />
                      <span>{scene.blessingCta}</span>
                      {blessingCount > 0 && (
                        <span className="tabular-nums opacity-85">({blessingCount})</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => jumpToAct('location')}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl shadow-lg cursor-pointer transition-transform hover:translate-x-0.5"
                      style={{
                        backgroundColor: accent,
                        color: ctaTextColor,
                      }}
                    >
                      <span>Slide for Venue, Timing &amp; Map</span>
                      <ChevronRight className="w-4 h-4 animate-nudge-right" />
                    </button>
                  </div>
                </div>
              </div>

              {/* PANEL 1: VENUE, TIMING, GOOGLE MAPS & WHATSAPP */}
              <div
                aria-hidden={act !== 'location'}
                className={`col-start-1 row-start-1 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  act === 'location'
                    ? 'translate-x-0 opacity-100 pointer-events-auto'
                    : 'translate-x-full opacity-0 pointer-events-none'
                }`}
              >
                <div
                  className="relative rounded-2xl border px-5 py-5 sm:px-6 sm:py-6 text-center backdrop-blur-[7px] shadow-2xl"
                  style={{
                    backgroundColor: 'rgba(10, 6, 10, 0.64)',
                    borderColor: `${accent}88`,
                  }}
                >
                  <div
                    className="flex items-center justify-between gap-2 pb-3 border-b"
                    style={{ borderColor: `${accent}40` }}
                  >
                    <button
                      type="button"
                      onClick={() => jumpToAct('names')}
                      className="min-h-[40px] inline-flex items-center gap-1 text-xs font-semibold hover:opacity-80 cursor-pointer"
                      style={{ color: accent }}
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Back to Names
                    </button>
                    <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-white/75">
                      Venue &amp; Details
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="font-display text-2xl font-semibold text-white leading-tight">
                      {primaryHeading}
                    </div>
                    <p className="mt-1.5 text-xs text-white/85 leading-relaxed">
                      {scene.guestWelcome}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 text-left">
                    <div
                      className="p-3.5 rounded-xl border bg-white/8"
                      style={{ borderColor: `${accent}50` }}
                    >
                      <div
                        className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold"
                        style={{ color: accent }}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Date &amp; Timing</span>
                      </div>
                      <div className="text-sm font-semibold text-white mt-1">
                        {details.eventDate}
                      </div>
                      <div className="text-xs text-white/75 mt-0.5">{details.eventTime}</div>
                    </div>

                    <div
                      className="p-3.5 rounded-xl border bg-white/8"
                      style={{ borderColor: `${accent}50` }}
                    >
                      <div
                        className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold"
                        style={{ color: accent }}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Venue &amp; Location</span>
                      </div>
                      <div className="text-sm font-semibold text-white mt-1">
                        {details.venueName}
                      </div>
                      <div className="text-xs text-white/75 mt-0.5 leading-snug">
                        {details.venueAddress}
                      </div>
                    </div>
                  </div>

                  {details.additionalDetails && (
                    <div
                      className="mt-3 px-3.5 py-2 rounded-lg border text-[11px] italic text-white/80"
                      style={{ borderColor: `${accent}40` }}
                    >
                      {details.additionalDetails}
                    </div>
                  )}

                  {(hasMap || hasWa) && (
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                      {hasMap && (
                        <a
                          href={details.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[140px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl shadow-md transition-transform hover:-translate-y-0.5"
                          style={{
                            backgroundColor: accent,
                            color: ctaTextColor,
                          }}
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
                          className="flex-1 min-w-[140px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border border-white/40 text-white hover:bg-white/10 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp RSVP
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
