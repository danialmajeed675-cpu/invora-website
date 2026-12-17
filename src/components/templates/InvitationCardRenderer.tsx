import React, { useRef, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Play,
  Sparkles,
} from 'lucide-react';
import type { AnimationStyle, InvitationDetails, InvitationTemplate } from '../../types';
import { isSafeExternalUrl, normalizeWhatsappHref } from '../../utils/api';
import { getTemplateSceneConfig } from '../../utils/melaArtworks';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';

interface RendererProps {
  template: InvitationTemplate;
  details: InvitationDetails;
  compact?: boolean;
  interactive?: boolean;
  fullPage?: boolean;
}

const DEFAULT_FALLBACK_PHOTO = '/src/assets/images/sample_couple_portrait_1797476119069.jpg';

function getContrastInk(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#1B1105' : '#FFFFFF';
}

function CoupleOrCelebrantTitle({
  details,
  category,
  className = '',
  ampersandStyle,
  ampersandClass = 'italic font-normal mx-1',
}: {
  details: InvitationDetails;
  category: string;
  className?: string;
  ampersandStyle?: React.CSSProperties;
  ampersandClass?: string;
}) {
  if (category === 'Birthday' || category === 'Party') {
    return (
      <div className={className}>
        {details.celebrantName || details.brideName || 'Guest of Honour'}
      </div>
    );
  }
  const first = details.brideName || 'Bride';
  const second = details.groomName || 'Groom';
  return (
    <div className={className}>
      <span>{first}</span>{' '}
      <span className={ampersandClass} style={ampersandStyle}>
        &amp;
      </span>{' '}
      <span>{second}</span>
    </div>
  );
}

function ActionButtons({
  details,
  accentColor,
  dark,
}: {
  details: InvitationDetails;
  accentColor: string;
  dark?: boolean;
}) {
  const hasMap = isSafeExternalUrl(details.googleMapsUrl);
  const hasWa = Boolean(details.contactWhatsapp && details.contactWhatsapp.trim().length >= 7);
  if (!hasMap && !hasWa) return null;

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-current/20">
      {hasMap && (
        <a
          href={details.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg shadow-sm transition-transform hover:-translate-y-0.5"
          style={{
            backgroundColor: accentColor,
            color: getContrastInk(accentColor),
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
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
            dark
              ? 'border-white/40 text-white hover:bg-white/10'
              : 'border-current/30 text-current hover:bg-black/5'
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          Contact on WhatsApp
        </a>
      )}
    </div>
  );
}

function SafePhoto({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className: string;
}) {
  const resolved = src && src.trim().length > 0 ? src : DEFAULT_FALLBACK_PHOTO;
  return (
    <img
      src={resolved}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={(e) => {
        const img = e.currentTarget;
        if (img.src !== window.location.origin + DEFAULT_FALLBACK_PHOTO) {
          img.src = DEFAULT_FALLBACK_PHOTO;
        }
      }}
    />
  );
}

function BotanicalDivider({ color, compact }: { color: string; compact?: boolean }) {
  return (
    <div
      className={`flex items-center justify-center gap-2 ${compact ? 'my-2.5' : 'my-3.5'}`}
      aria-hidden="true"
    >
      <span className="h-px w-10 opacity-70" style={{ backgroundColor: color }} />
      <svg className="w-6 h-4 opacity-95" viewBox="0 0 28 16" fill="none">
        <path d="M14 2C16.5 5 16.5 11 14 14C11.5 11 11.5 5 14 2Z" fill={color} fillOpacity="0.9" />
        <path d="M14 8C10 6 6 7 3 10C7 11 11 10 14 8Z" fill={color} fillOpacity="0.65" />
        <path d="M14 8C18 6 22 7 25 10C21 11 17 10 14 8Z" fill={color} fillOpacity="0.65" />
      </svg>
      <span className="h-px w-10 opacity-70" style={{ backgroundColor: color }} />
    </div>
  );
}

function VariantOrnamentHeader({
  template,
  compact,
}: {
  template: InvitationTemplate;
  compact?: boolean;
}) {
  const { designVariant: variant, palette } = template;

  if (variant === 'wed-barat-emerald') {
    return (
      <>
        <svg
          className="absolute top-3 left-3 w-14 h-14 opacity-90 pointer-events-none"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <path d="M2 62V14C2 7.373 7.373 2 14 2H62" stroke={palette.accent} strokeWidth="1.8" />
          <path
            d="M10 44V18C10 13.582 13.582 10 18 10H44"
            stroke={palette.accent}
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />
          <circle cx="14" cy="14" r="3" fill={palette.accent} />
        </svg>
        <svg
          className="absolute bottom-3 right-3 w-14 h-14 opacity-90 rotate-180 pointer-events-none"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <path d="M2 62V14C2 7.373 7.373 2 14 2H62" stroke={palette.accent} strokeWidth="1.8" />
          <path
            d="M10 44V18C10 13.582 13.582 10 18 10H44"
            stroke={palette.accent}
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />
          <circle cx="14" cy="14" r="3" fill={palette.accent} />
        </svg>
      </>
    );
  }

  if (variant === 'meh-sangeet-lantern') {
    return (
      <div className="flex justify-center gap-8 sm:gap-12 mb-2 opacity-95" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <svg
            key={i}
            className={`w-6 ${compact ? (i === 1 ? 'h-9' : 'h-7') : i === 1 ? 'h-12' : 'h-9'}`}
            viewBox="0 0 24 48"
            fill="none"
          >
            <line x1="12" y1="0" x2="12" y2="16" stroke={palette.accent} strokeWidth="1.3" />
            <path
              d="M12 16L18 23L15 36H9L6 23L12 16Z"
              stroke={palette.accent}
              strokeWidth="1.5"
              fill={palette.accent}
              fillOpacity="0.32"
            />
            <circle cx="12" cy="26" r="2.6" fill="#FFF3B0" />
          </svg>
        ))}
      </div>
    );
  }

  if (variant === 'bday-nocturne-gold') {
    return (
      <svg
        className="mx-auto w-20 h-9 mb-2 opacity-90"
        viewBox="0 0 100 48"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M50 44L10 10M50 44L26 6M50 44V2M50 44L74 6M50 44L90 10"
          stroke={palette.accent}
          strokeWidth="1.3"
        />
        <line x1="8" y1="44" x2="92" y2="44" stroke={palette.accent} strokeWidth="1.5" />
      </svg>
    );
  }

  if (variant === 'eng-ring-solitaire') {
    return (
      <svg className="mx-auto w-14 h-9 mb-2" viewBox="0 0 64 40" fill="none" aria-hidden="true">
        <circle cx="25" cy="22" r="12" stroke={palette.accent} strokeWidth="1.9" />
        <circle cx="39" cy="22" r="12" stroke={palette.accent} strokeWidth="1.9" />
        <path d="M39 10L42 6L39 3L36 6L39 10Z" fill={palette.accent} />
      </svg>
    );
  }

  return (
    <>
      <svg
        className="absolute top-3 left-3 w-12 h-12 opacity-75 pointer-events-none"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <path d="M8 44C8 22 22 8 44 8" stroke={palette.accent} strokeWidth="1.5" />
        <path
          d="M16 14C20 12 24 16 20 20C16 18 14 16 16 14Z"
          fill={palette.accent}
          fillOpacity="0.8"
        />
      </svg>
      <svg
        className="absolute top-3 right-3 w-12 h-12 opacity-75 -scale-x-100 pointer-events-none"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <path d="M8 44C8 22 22 8 44 8" stroke={palette.accent} strokeWidth="1.5" />
        <path
          d="M16 14C20 12 24 16 20 20C16 18 14 16 16 14Z"
          fill={palette.accent}
          fillOpacity="0.8"
        />
      </svg>
    </>
  );
}

function MelaAnimatedSceneLayer({
  animationStyle,
  accent,
  compact = false,
}: {
  animationStyle: AnimationStyle;
  accent: string;
  compact?: boolean;
}) {
  if (animationStyle === 'palace-gates') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {/* Top Swaying Mughal Jharokha Lantern */}
        <svg
          className={`mx-auto ${compact ? 'w-16 h-12' : 'w-24 h-20'} animate-sway-slow opacity-90`}
          viewBox="0 0 96 80"
          fill="none"
        >
          <line x1="48" y1="0" x2="48" y2="20" stroke={accent} strokeWidth="1.5" />
          <path d="M32 28C32 19 64 19 64 28L68 42H28L32 28Z" stroke={accent} strokeWidth="1.6" fill={accent} fillOpacity="0.22" />
          <path d="M36 42L48 64L60 42" stroke={accent} strokeWidth="1.4" fill={accent} fillOpacity="0.16" />
          <circle cx="48" cy="36" r="4" fill="#FFF7CC" />
        </svg>
        {/* Left & Right Carved Palace Arch Columns */}
        <svg
          className={`absolute left-1 top-6 ${compact ? 'w-8 h-36' : 'w-14 sm:w-20 h-64'} opacity-55`}
          viewBox="0 0 60 220"
          fill="none"
        >
          <path d="M6 216V24C6 12 22 6 38 14L42 216" stroke={accent} strokeWidth="1.6" />
          <path d="M16 40C24 32 32 38 32 48V200" stroke={accent} strokeWidth="1" strokeDasharray="3 4" />
        </svg>
        <svg
          className={`absolute right-1 top-6 -scale-x-100 ${compact ? 'w-8 h-36' : 'w-14 sm:w-20 h-64'} opacity-55`}
          viewBox="0 0 60 220"
          fill="none"
        >
          <path d="M6 216V24C6 12 22 6 38 14L42 216" stroke={accent} strokeWidth="1.6" />
          <path d="M16 40C24 32 32 38 32 48V200" stroke={accent} strokeWidth="1" strokeDasharray="3 4" />
        </svg>
        <div
          className="absolute top-12 left-8 w-2 h-2 rounded-full animate-twinkle-light"
          style={{ backgroundColor: accent }}
        />
        <div
          className="absolute top-20 right-10 w-2 h-2 rounded-full animate-twinkle-light"
          style={{ backgroundColor: '#FFF7CC', animationDelay: '0.9s' }}
        />
      </div>
    );
  }

  if (animationStyle === 'marigold-dholki') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {/* Top Swaying Marigold Toran Garlands */}
        <div className="flex justify-between px-2">
          <svg
            className={`${compact ? 'w-24 h-12' : 'w-44 h-20'} animate-sway-slow`}
            viewBox="0 0 160 70"
            fill="none"
          >
            <path d="M0 4Q80 56 160 4" stroke={accent} strokeWidth="1.5" strokeDasharray="3 3" />
            {[20, 48, 80, 112, 140].map((cx, i) => (
              <g key={cx}>
                <circle cx={cx} cy={i === 2 ? 31 : i === 1 || i === 3 ? 23 : 13} r="8" fill={i % 2 === 0 ? '#F97316' : '#FACC15'} />
                <circle cx={cx} cy={i === 2 ? 31 : i === 1 || i === 3 ? 23 : 13} r="3.5" fill="#B91C1C" />
              </g>
            ))}
          </svg>
          <svg
            className={`${compact ? 'w-24 h-12' : 'w-44 h-20'} animate-sway-slow`}
            style={{ animationDelay: '0.7s' }}
            viewBox="0 0 160 70"
            fill="none"
          >
            <path d="M0 4Q80 56 160 4" stroke={accent} strokeWidth="1.5" strokeDasharray="3 3" />
            {[20, 48, 80, 112, 140].map((cx, i) => (
              <g key={cx}>
                <circle cx={cx} cy={i === 2 ? 31 : i === 1 || i === 3 ? 23 : 13} r="8" fill={i % 2 === 0 ? '#FACC15' : '#EC4899'} />
                <circle cx={cx} cy={i === 2 ? 31 : i === 1 || i === 3 ? 23 : 13} r="3.5" fill="#9A3412" />
              </g>
            ))}
          </svg>
        </div>
        {/* Bouncing Dholki / Diya Corner Motifs */}
        <svg
          className={`absolute bottom-4 left-4 ${compact ? 'w-9 h-9' : 'w-14 h-14'} animate-dholki-pulse opacity-90`}
          viewBox="0 0 64 64"
          fill="none"
        >
          <ellipse cx="32" cy="36" rx="22" ry="12" fill="#B45309" stroke={accent} strokeWidth="2" />
          <ellipse cx="14" cy="36" rx="6" ry="11" fill="#FEF3C7" stroke={accent} strokeWidth="1.5" />
          <ellipse cx="50" cy="36" rx="6" ry="11" fill="#FEF3C7" stroke={accent} strokeWidth="1.5" />
          <path d="M18 26L26 46L34 25L42 46L48 27" stroke="#FDE047" strokeWidth="1.6" />
        </svg>
        <svg
          className={`absolute bottom-4 right-4 ${compact ? 'w-8 h-8' : 'w-12 h-12'} animate-twinkle-light opacity-90`}
          viewBox="0 0 48 48"
          fill="none"
        >
          <path d="M8 32C14 40 34 40 40 32H8Z" fill="#B45309" stroke={accent} strokeWidth="1.5" />
          <path d="M24 12C28 19 29 25 24 29C19 25 20 19 24 12Z" fill="#FDE047" />
        </svg>
      </div>
    );
  }

  if (animationStyle === 'starry-fireworks') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {/* Top Fairy Lights Festoon */}
        <svg className="w-full h-14" preserveAspectRatio="none" viewBox="0 0 400 50" fill="none">
          <path d="M0 6Q100 42 200 10T400 6" stroke={accent} strokeOpacity="0.65" strokeWidth="1.2" />
          {[32, 76, 122, 168, 224, 272, 320, 366].map((x, idx) => (
            <circle
              key={x}
              cx={x}
              cy={idx % 2 === 0 ? 22 : 16}
              r="3.6"
              fill={idx % 2 === 0 ? '#FDE047' : accent}
              className="animate-twinkle-light"
              style={{ animationDelay: `${idx * 0.28}s` }}
            />
          ))}
        </svg>
        {/* Bursting Golden Fireworks */}
        {[
          { cls: 'top-8 left-6', delay: '0s', size: compact ? 'w-14 h-14' : 'w-24 h-24' },
          { cls: 'top-10 right-6', delay: '1.1s', size: compact ? 'w-16 h-16' : 'w-28 h-28' },
          { cls: 'bottom-8 left-1/4', delay: '2.0s', size: compact ? 'w-12 h-12' : 'w-20 h-20' },
        ].map((fw, idx) => (
          <svg
            key={idx}
            className={`absolute ${fw.cls} ${fw.size} animate-firework-burst`}
            style={{ animationDelay: fw.delay }}
            viewBox="0 0 80 80"
            fill="none"
          >
            {Array.from({ length: 12 }).map((_, ray) => {
              const angle = (ray * 30 * Math.PI) / 180;
              const x2 = 40 + Math.cos(angle) * 32;
              const y2 = 40 + Math.sin(angle) * 32;
              return (
                <g key={ray}>
                  <line x1="40" y1="40" x2={x2} y2={y2} stroke={ray % 2 === 0 ? '#FDE047' : accent} strokeWidth="1.5" strokeDasharray="3 4" />
                  <circle cx={x2} cy={y2} r="2.2" fill="#FFF7CC" />
                </g>
              );
            })}
          </svg>
        ))}
      </div>
    );
  }

  if (animationStyle === 'sky-lanterns') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {[
          { left: '8%', bottom: '8%', delay: '0s', size: compact ? 'w-7 h-10' : 'w-11 h-16' },
          { left: '24%', bottom: '18%', delay: '1.8s', size: compact ? 'w-6 h-9' : 'w-9 h-14' },
          { left: '74%', bottom: '12%', delay: '0.9s', size: compact ? 'w-8 h-11' : 'w-12 h-16' },
          { left: '86%', bottom: '26%', delay: '2.7s', size: compact ? 'w-6 h-9' : 'w-9 h-13' },
        ].map((lan, idx) => (
          <svg
            key={idx}
            className={`absolute ${lan.size} animate-lantern-rise`}
            style={{ left: lan.left, bottom: lan.bottom, animationDelay: lan.delay }}
            viewBox="0 0 44 64"
            fill="none"
          >
            <path d="M12 10C12 4 32 4 32 10L36 38C36 44 8 44 8 38L12 10Z" fill={accent} fillOpacity="0.35" stroke={accent} strokeWidth="1.6" />
            <ellipse cx="22" cy="39" rx="9" ry="3" fill="#FFF7B2" />
            <circle cx="22" cy="28" r="5" fill="#FEF08A" fillOpacity="0.85" />
          </svg>
        ))}
        <div className="absolute top-6 right-8 w-2 h-2 rounded-full animate-twinkle-light" style={{ backgroundColor: '#FFF7CC' }} />
        <div className="absolute top-12 left-10 w-1.5 h-1.5 rounded-full animate-twinkle-light" style={{ backgroundColor: accent, animationDelay: '1.1s' }} />
      </div>
    );
  }

  if (animationStyle === 'chandelier-sparkle') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {/* Swaying Crystal & Gold Chandelier */}
        <svg
          className={`mx-auto ${compact ? 'w-28 h-16' : 'w-44 h-24'} animate-sway-slow opacity-95`}
          viewBox="0 0 180 96"
          fill="none"
        >
          <line x1="90" y1="0" x2="90" y2="20" stroke={accent} strokeWidth="2" />
          <path d="M36 42Q90 74 144 42" stroke={accent} strokeWidth="1.8" fill="none" />
          <path d="M56 32Q90 56 124 32" stroke={accent} strokeWidth="1.4" fill="none" />
          {[38, 64, 90, 116, 142].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={i === 2 ? 54 : i === 1 || i === 3 ? 46 : 38} r="4" fill="#FFF7CC" className="animate-twinkle-light" style={{ animationDelay: `${i * 0.25}s` }} />
              <path d={`M${cx} ${i === 2 ? 58 : 48}L${cx - 3} ${i === 2 ? 72 : 60}L${cx + 3} ${i === 2 ? 72 : 60}Z`} fill={accent} fillOpacity="0.65" />
            </g>
          ))}
        </svg>
        {[
          { cls: 'top-16 left-8', delay: '0s' },
          { cls: 'top-24 right-10', delay: '0.8s' },
          { cls: 'bottom-12 left-12', delay: '1.4s' },
          { cls: 'bottom-16 right-12', delay: '2.1s' },
        ].map((sp, i) => (
          <svg
            key={i}
            className={`absolute ${sp.cls} w-4 h-4 animate-sparkle-pulse`}
            style={{ animationDelay: sp.delay }}
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" fill="#FFF7CC" />
          </svg>
        ))}
      </div>
    );
  }

  return null;
}

/**
 * Full 2-Page Horizontal Sliding Invitation Suite:
 * Page 1 (Names & Cover) <-> Horizontal Slide Left/Right <-> Page 2 (Location, Venue, Date & RSVP)
 * Supports click buttons, top tabs, and horizontal touch swipe left/right.
 */
function TwoPageSlidingInvitation({
  template,
  details,
  interactive,
  fullPage = false,
}: {
  template: InvitationTemplate;
  details: InvitationDetails;
  interactive: boolean;
  fullPage?: boolean;
}) {
  const [page, setPage] = useState<0 | 1>(0);
  const touchStartX = useRef<number | null>(null);
  const { palette, category, designVariant: variant } = template;
  const isDark = Boolean(palette.dark);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = touchStartX.current - endX;
    if (deltaX > 36 && page === 0) {
      setPage(1);
    } else if (deltaX < -36 && page === 1) {
      setPage(0);
    }
    touchStartX.current = null;
  };

  const anim = template.animationStyle;
  const coverFrameShape =
    variant === 'wed-nikkah-arch' || anim === 'palace-gates'
      ? 'rounded-t-[170px] rounded-b-xl border-[3px]'
      : anim === 'marigold-dholki'
        ? 'rounded-[42px] border-[3px] border-dashed'
        : anim === 'sky-lanterns'
          ? 'rounded-t-[110px] rounded-b-[48px] border-2'
          : anim === 'starry-fireworks'
            ? 'rounded-2xl border backdrop-blur-[6px]'
            : anim === 'chandelier-sparkle'
              ? 'rounded-t-2xl rounded-b-[64px] border-2'
              : 'rounded-xl border-2';

  const scene = getTemplateSceneConfig(template, details);
  const innerSurfaceBg = 'rgba(10, 6, 10, 0.48)';
  const effectiveText = '#FFFFFF';
  const effectiveMuted = 'rgba(255, 245, 230, 0.85)';
  const ctaTextColor = getContrastInk(palette.accent);
  const celebrationLead = scene.preludeLead;

  return (
    <div className={fullPage ? 'w-full min-h-[100dvh] flex flex-col' : 'space-y-3'}>
      {/* Top 2-Page Horizontal Navigation Controls (Studio Preview Only) */}
      {!fullPage && (
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFE8DB] border border-[#DFD2BC]">
            <button
              type="button"
              onClick={() => setPage(0)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                page === 0
                  ? 'bg-white text-[#0E4032] shadow-sm'
                  : 'text-[#545D57] hover:text-[#1D2420]'
              }`}
            >
              1. Names &amp; Cover
            </button>
            <button
              type="button"
              onClick={() => setPage(1)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                page === 1
                  ? 'bg-white text-[#0E4032] shadow-sm'
                  : 'text-[#545D57] hover:text-[#1D2420]'
              }`}
            >
              2. Location &amp; Details
            </button>
          </div>

          <span className="hidden sm:inline text-[11px] font-medium text-[#6B736E]">
            Swipe left/right or tap button to slide
          </span>
        </div>
      )}

      {/* Horizontal Sliding Card Viewport */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative overflow-hidden transition-colors ${
          fullPage
            ? 'w-full min-h-[100dvh] flex flex-col justify-center border-0 rounded-none'
            : 'rounded-2xl border-2 shadow-xl'
        }`}
        style={{
          backgroundColor: '#090608',
          borderColor: palette.border,
          color: effectiveText,
        }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={scene.artworkSrc}
            alt=""
            className="w-full h-full object-cover animate-ken-burns"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,5,8,0.45) 0%, rgba(8,5,8,0.16) 38%, rgba(8,5,8,0.72) 100%)',
            }}
          />
        </div>
        <MelaParticleCanvas mode={scene.particleMode} active />

        <MelaAnimatedSceneLayer
          animationStyle={template.animationStyle}
          accent={palette.accent}
        />

        {/* Scene-Specific Bottom Skyline / Mandala Architectural Layer */}
        {(anim === 'palace-gates' || anim === 'starry-fireworks') && (
          <svg
            className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-24 sm:h-32 opacity-25 z-[6]"
            preserveAspectRatio="none"
            viewBox="0 0 800 120"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 120V82H80V52L108 26L136 52V82H240V58C268 18 332 18 360 58V82H440V54C470 16 530 16 560 54V82H664V52L692 26L720 52V82H800V120H0Z"
              fill={palette.accent}
            />
          </svg>
        )}

        {anim === 'marigold-dholki' && (
          <svg
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] opacity-15 z-[4] animate-float-slow"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="90" stroke={palette.accent} strokeWidth="2" strokeDasharray="8 6" />
            <circle cx="100" cy="100" r="68" stroke={palette.accent} strokeWidth="1.5" strokeDasharray="4 4" />
            {Array.from({ length: 16 }).map((_, i) => {
              const ang = (i * 22.5 * Math.PI) / 180;
              return (
                <ellipse
                  key={i}
                  cx={100 + Math.cos(ang) * 78}
                  cy={100 + Math.sin(ang) * 78}
                  rx="8"
                  ry="4"
                  transform={`rotate(${i * 22.5} ${100 + Math.cos(ang) * 78} ${100 + Math.sin(ang) * 78})`}
                  fill={palette.accent}
                />
              );
            })}
          </svg>
        )}

        {/* Decorative Full-Page Double Frame for Public Full-Screen View */}
        {fullPage && (
          <div
            className="pointer-events-none absolute inset-3 sm:inset-5 rounded-xl border opacity-45 z-10"
            style={{ borderColor: palette.accent }}
            aria-hidden="true"
          />
        )}

        {/* Both pages share the same CSS grid cell -> zero height clipping during horizontal slide */}
        <div className="relative z-10 grid w-full my-auto">
          {/* ==================== PAGE 1: NAMES & COVER ==================== */}
          <div
            aria-hidden={page !== 0}
            className={`col-start-1 row-start-1 ${
              fullPage ? 'px-5 py-14 sm:px-10 sm:py-16 min-h-[100dvh]' : 'p-6 sm:p-10'
            } flex flex-col justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              page === 0
                ? 'translate-x-0 opacity-100 pointer-events-auto'
                : '-translate-x-full opacity-0 pointer-events-none'
            }`}
          >
            <div
              className={`relative mx-auto w-full max-w-lg px-6 py-8 sm:px-9 sm:py-10 text-center ${coverFrameShape} backdrop-blur-[3px] shadow-md`}
              style={{
                backgroundColor: innerSurfaceBg,
                borderColor: palette.accent,
              }}
            >
              <VariantOrnamentHeader template={template} />

              <p
                className="text-[11px] sm:text-xs uppercase tracking-[0.26em] font-semibold"
                style={{ color: palette.accent }}
              >
                {celebrationLead}
              </p>

              <BotanicalDivider color={palette.accent} />

              {template.supportsPhoto && (
                <div className="my-4 mx-auto">
                  <div
                    className={`mx-auto overflow-hidden border-4 shadow-md ${
                      variant === 'wed-garden-rose'
                        ? 'w-40 sm:w-44 aspect-[3/4] rounded-t-full'
                        : variant === 'meh-dholki-arch'
                          ? 'w-40 sm:w-44 aspect-square rounded-2xl rotate-2'
                          : 'w-44 sm:w-52 aspect-[4/4] rounded-xl'
                    }`}
                    style={{ borderColor: palette.accent }}
                  >
                    <SafePhoto
                      src={details.photoUrl}
                      alt="Celebration Portrait"
                      className={`w-full h-full object-cover ${
                        variant === 'meh-dholki-arch' ? '-rotate-2 scale-105' : ''
                      }`}
                    />
                  </div>
                </div>
              )}

              <div
                className="text-xs uppercase tracking-[0.2em] font-semibold mt-1"
                style={{ color: effectiveMuted }}
              >
                {details.eventTitle}
              </div>

              <CoupleOrCelebrantTitle
                details={details}
                category={category}
                className="font-display font-semibold tracking-tight mt-3 leading-[1.06] text-4xl sm:text-5xl"
                ampersandStyle={{ color: palette.accent }}
                ampersandClass="italic font-normal mx-1.5"
              />

              <div
                className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-lg border text-xs font-semibold"
                style={{
                  borderColor: `${palette.accent}70`,
                  color: effectiveText,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                }}
              >
                <Calendar className="w-3.5 h-3.5" style={{ color: palette.accent }} />
                <span>{details.eventDate}</span>
              </div>

              {/* Horizontal Slide Next Button -> Page 2 (Location & Details) */}
              <div className="mt-7 pt-5 border-t" style={{ borderColor: `${palette.accent}40` }}>
                <button
                  type="button"
                  onClick={() => setPage(1)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-semibold rounded-lg shadow-md transition-transform hover:translate-x-0.5 cursor-pointer"
                  style={{
                    backgroundColor: palette.accent,
                    color: ctaTextColor,
                  }}
                >
                  <span>Slide for Location &amp; Details</span>
                  <ChevronRight className="w-4 h-4 animate-nudge-right" />
                </button>
                <p className="mt-2 text-[11px]" style={{ color: effectiveMuted }}>
                  Swipe left or tap to view venue address, timing &amp; Google Maps
                </p>
              </div>
            </div>
          </div>

          {/* ==================== PAGE 2: LOCATION, VENUE, DATE & RSVP ==================== */}
          <div
            aria-hidden={page !== 1}
            className={`col-start-1 row-start-1 ${
              fullPage ? 'px-5 py-12 sm:px-10 sm:py-14 min-h-[100dvh]' : 'p-6 sm:p-10'
            } flex flex-col justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              page === 1
                ? 'translate-x-0 opacity-100 pointer-events-auto'
                : 'translate-x-full opacity-0 pointer-events-none'
            }`}
          >
            <div
              className="relative mx-auto w-full max-w-lg px-6 py-7 sm:px-9 sm:py-9 text-center rounded-xl border-2 backdrop-blur-[3px] shadow-md"
              style={{
                backgroundColor: innerSurfaceBg,
                borderColor: palette.accent,
              }}
            >
              {/* Top Navigation Back Left to Cover */}
              <div
                className="flex items-center justify-between gap-2 pb-4 border-b"
                style={{ borderColor: `${palette.accent}40` }}
              >
                <button
                  type="button"
                  onClick={() => setPage(0)}
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:opacity-80 cursor-pointer"
                  style={{ color: palette.accent }}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back to Names
                </button>
                <span
                  className="text-[11px] uppercase tracking-[0.18em] font-semibold"
                  style={{ color: effectiveMuted }}
                >
                  Location &amp; Timing
                </span>
              </div>

              <div className="mt-4">
                <CoupleOrCelebrantTitle
                  details={details}
                  category={category}
                  className="font-display font-semibold text-2xl sm:text-3xl leading-tight"
                  ampersandStyle={{ color: palette.accent }}
                  ampersandClass="italic font-normal mx-1"
                />
                <div
                  className="text-xs font-semibold uppercase tracking-[0.18em] mt-1"
                  style={{ color: palette.accent }}
                >
                  {details.eventTitle}
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed" style={{ color: effectiveMuted }}>
                {details.message}
              </p>

              {/* Highlighted Timing & Venue Location Cards */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                <div
                  className="p-4 rounded-xl border"
                  style={{
                    borderColor: `${palette.accent}55`,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                  }}
                >
                  <div
                    className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold"
                    style={{ color: palette.accent }}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Date &amp; Timing</span>
                  </div>
                  <div className="font-semibold text-sm mt-1.5">{details.eventDate}</div>
                  <div className="text-xs mt-0.5" style={{ color: effectiveMuted }}>
                    {details.eventTime}
                  </div>
                </div>

                <div
                  className="p-4 rounded-xl border"
                  style={{
                    borderColor: `${palette.accent}55`,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                  }}
                >
                  <div
                    className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold"
                    style={{ color: palette.accent }}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Venue &amp; Location</span>
                  </div>
                  <div className="font-semibold text-sm mt-1.5">{details.venueName}</div>
                  <div className="text-xs mt-0.5 leading-snug" style={{ color: effectiveMuted }}>
                    {details.venueAddress}
                  </div>
                </div>
              </div>

              {details.additionalDetails && (
                <div
                  className="mt-4 px-4 py-2.5 rounded-lg border text-xs italic"
                  style={{
                    borderColor: `${palette.accent}45`,
                    color: effectiveMuted,
                  }}
                >
                  {details.additionalDetails}
                </div>
              )}

              {interactive && (
                <ActionButtons details={details} accentColor={palette.accent} dark />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders 15 genuinely distinct invitation designs:
 * - Full view (!compact): Interactive 2-Page Horizontal Slide Suite (Page 1: Names & Cover <-> Slide <-> Page 2: Location, Venue & Maps) with vivid shadi-card colors.
 * - Compact view (Catalog thumbnails / Envelope peek): Rich single-frame vibrant preview.
 */
export const InvitationCardRenderer: React.FC<RendererProps> = ({
  template,
  details,
  compact = false,
  interactive = false,
  fullPage = false,
}) => {
  if (!compact) {
    return (
      <TwoPageSlidingInvitation
        template={template}
        details={details}
        interactive={interactive}
        fullPage={fullPage}
      />
    );
  }

  const { palette, category } = template;
  const scene = getTemplateSceneConfig(template, details);

  return (
    <div
      className="relative overflow-hidden rounded-xl border-2 min-h-[320px] flex flex-col justify-between shadow-md bg-[#090608] text-white"
      style={{ borderColor: palette.accent }}
    >
      {/* Full-Bleed Occasion-Authentic 9:16 Illustrated Video Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={scene.artworkSrc}
          alt=""
          className="w-full h-full object-cover animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,5,8,0.44) 0%, rgba(8,5,8,0.06) 40%, rgba(8,5,8,0.88) 100%)',
          }}
        />
      </div>

      <MelaAnimatedSceneLayer
        animationStyle={template.animationStyle}
        accent={palette.accent}
        compact
      />

      {/* Top Occasion Video Badge & Optional Couple/Celebrant Portrait */}
      <div className="relative z-10 p-3 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] uppercase tracking-[0.16em] font-bold shadow-sm"
          style={{ backgroundColor: palette.accent, color: getContrastInk(palette.accent) }}
        >
          <Play className="w-2.5 h-2.5 fill-current" />
          {scene.badgeLabel}
        </span>
        {template.supportsPhoto && (
          <div
            className="w-10 h-10 rounded-full overflow-hidden border-2 shadow-md"
            style={{ borderColor: palette.accent }}
          >
            <SafePhoto
              src={details.photoUrl}
              alt="Portrait"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Bottom Glassmorphic Title Plate */}
      <div className="relative z-10 p-3">
        <div
          className="rounded-xl border px-3.5 py-3 text-center backdrop-blur-[4px]"
          style={{
            backgroundColor: 'rgba(10, 6, 10, 0.54)',
            borderColor: `${palette.accent}78`,
          }}
        >
          <div
            className="text-[10px] uppercase tracking-[0.2em] font-semibold"
            style={{ color: palette.accent }}
          >
            {details.milestoneYears || details.eventTitle}
          </div>
          <CoupleOrCelebrantTitle
            details={details}
            category={category}
            className="font-display font-semibold mt-1 leading-tight text-2xl text-white"
            ampersandStyle={{ color: palette.accent }}
          />
          <div className="mt-1.5 text-[11px] text-white/80 truncate">
            {details.eventDate} · {details.venueName}
          </div>
        </div>
      </div>
    </div>
  );
};
