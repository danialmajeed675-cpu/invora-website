import React, { useRef, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import type { InvitationDetails, InvitationTemplate } from '../../types';
import { isSafeExternalUrl, normalizeWhatsappHref } from '../../utils/api';

interface RendererProps {
  template: InvitationTemplate;
  details: InvitationDetails;
  compact?: boolean;
  interactive?: boolean;
  fullPage?: boolean;
}

const DEFAULT_FALLBACK_PHOTO = '/src/assets/images/sample_couple_portrait_1797476119069.jpg';

const VARIANT_ARTWORK_FALLBACK: Record<string, string> = {
  'wed-nikkah-arch': '/src/assets/images/wedding_royal_nikkah_1797476118243.jpg',
  'meh-marigold-courtyard': '/src/assets/images/mehndi_marigold_festive_1797476118597.jpg',
  'bday-peony-soiree': '/src/assets/images/birthday_champagne_soiree_1797476118177.jpg',
  'ann-emerald-heirloom': '/src/assets/images/anniversary_emerald_rose_1797476118962.jpg',
};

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

function OptionalArtworkLayer({
  artworkUrl,
  variant,
  dark,
}: {
  artworkUrl?: string | null;
  variant: string;
  dark?: boolean;
}) {
  const src =
    artworkUrl && artworkUrl.trim().length > 0
      ? artworkUrl
      : VARIANT_ARTWORK_FALLBACK[variant] || null;
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
        dark ? 'opacity-22 mix-blend-luminosity' : 'opacity-28'
      }`}
    />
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

  const coverFrameShape =
    variant === 'wed-nikkah-arch'
      ? 'rounded-t-[150px] rounded-b-xl border-2'
      : variant === 'wed-barat-emerald' || variant === 'eng-ring-solitaire'
        ? 'rounded-xl border-2'
        : 'rounded-xl border-2';

  const innerSurfaceBg = isDark ? `${palette.surface}EB` : 'rgba(255, 253, 240, 0.92)';
  const ctaTextColor = getContrastInk(palette.accent);
  const celebrationLead =
    variant === 'wed-nikkah-arch'
      ? 'Bismillah-ir-Rahman-ir-Rahim'
      : variant === 'wed-barat-emerald'
        ? 'With Family Blessings'
        : category === 'Mehndi'
          ? 'Mehndi & Dholki Celebration'
          : category === 'Engagement'
            ? 'Engagement Ceremony'
            : category === 'Birthday' || category === 'Anniversary'
              ? details.milestoneYears || `${category} Celebration`
              : `${category} Invitation`;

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
          backgroundColor: palette.bg,
          borderColor: palette.border,
          color: palette.text,
          backgroundImage: `radial-gradient(circle at top, ${palette.accent}2E, transparent 66%)`,
        }}
      >
        <OptionalArtworkLayer
          artworkUrl={template.artworkUrl}
          variant={variant}
          dark={isDark}
        />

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
              fullPage ? 'px-5 py-12 sm:px-10 sm:py-14 min-h-[100dvh]' : 'p-6 sm:p-10'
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
                style={{ color: palette.muted }}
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
                  color: palette.text,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : `${palette.accent}18`,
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
                <p className="mt-2 text-[11px]" style={{ color: palette.muted }}>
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
                  style={{ color: palette.muted }}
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

              <p className="mt-4 text-sm leading-relaxed" style={{ color: palette.muted }}>
                {details.message}
              </p>

              {/* Highlighted Timing & Venue Location Cards */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                <div
                  className="p-4 rounded-xl border"
                  style={{
                    borderColor: `${palette.accent}55`,
                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : `${palette.accent}14`,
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
                  <div className="text-xs mt-0.5" style={{ color: palette.muted }}>
                    {details.eventTime}
                  </div>
                </div>

                <div
                  className="p-4 rounded-xl border"
                  style={{
                    borderColor: `${palette.accent}55`,
                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : `${palette.accent}14`,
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
                  <div className="text-xs mt-0.5 leading-snug" style={{ color: palette.muted }}>
                    {details.venueAddress}
                  </div>
                </div>
              </div>

              {details.additionalDetails && (
                <div
                  className="mt-4 px-4 py-2.5 rounded-lg border text-xs italic"
                  style={{
                    borderColor: `${palette.accent}45`,
                    color: palette.muted,
                  }}
                >
                  {details.additionalDetails}
                </div>
              )}

              {interactive && (
                <ActionButtons details={details} accentColor={palette.accent} dark={isDark} />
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

  const variant = template.designVariant;
  const { palette, category } = template;
  const isDark = Boolean(palette.dark);
  const pad = 'p-5';
  const titleSize = 'text-2xl sm:text-3xl';
  const cardSurface = isDark ? `${palette.surface}EE` : 'rgba(255, 253, 240, 0.92)';

  // 1. Shahi Mughal Arch (Wedding Non-Photo)
  if (variant === 'wed-nikkah-arch') {
    return (
      <div
        className="relative overflow-hidden rounded-xl border-2 shadow-sm"
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className={`relative z-10 ${pad} flex flex-col items-center text-center`}>
          <div
            className="w-full max-w-md mx-auto rounded-t-[130px] border-2 backdrop-blur-[2px] px-5 py-7"
            style={{ backgroundColor: cardSurface, borderColor: palette.accent }}
          >
            <p className="text-[11px] tracking-[0.24em] uppercase font-semibold" style={{ color: palette.accent }}>
              Bismillah-ir-Rahman-ir-Rahim
            </p>
            <BotanicalDivider color={palette.accent} compact />
            <p className="text-xs font-medium tracking-wider uppercase" style={{ color: palette.muted }}>
              {details.eventTitle}
            </p>
            <CoupleOrCelebrantTitle
              details={details}
              category={category}
              className={`font-display font-semibold tracking-tight mt-2 leading-tight ${titleSize}`}
              ampersandStyle={{ color: palette.accent }}
            />
            <div className="mt-4 pt-3 border-t text-xs space-y-1" style={{ borderColor: `${palette.accent}45` }}>
              <div className="font-semibold">{details.eventDate}</div>
              <div className="truncate" style={{ color: palette.muted }}>{details.venueName}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Ivory Wax & Portrait (Wedding Photo)
  if (variant === 'wed-walima-portrait') {
    return (
      <div
        className="relative overflow-hidden rounded-xl border-2 shadow-sm"
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className="relative z-10 grid grid-cols-1 items-stretch">
          <div className="h-44 relative">
            <SafePhoto src={details.photoUrl} alt="Couple Portrait" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
            <div
              className="absolute bottom-3 right-3 w-11 h-11 rounded-full flex items-center justify-center shadow-md border border-white/70 font-display italic text-sm font-semibold"
              style={{ backgroundColor: palette.accent, color: getContrastInk(palette.accent) }}
            >
              {(details.brideName?.[0] || 'I') + '&' + (details.groomName?.[0] || 'V')}
            </div>
          </div>
          <div className="p-5 flex flex-col justify-between" style={{ backgroundColor: cardSurface }}>
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] font-semibold" style={{ color: palette.accent }}>
                {details.eventTitle}
              </span>
              <CoupleOrCelebrantTitle
                details={details}
                category={category}
                className="font-display font-semibold mt-1.5 leading-[1.06] text-2xl"
                ampersandStyle={{ color: palette.accent }}
              />
            </div>
            <div className="mt-4 pt-3 border-t text-xs space-y-1" style={{ borderColor: `${palette.accent}45` }}>
              <div className="flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: palette.accent }} />
                <span>{details.eventDate}</span>
              </div>
              <div className="font-semibold truncate" style={{ color: palette.muted }}>{details.venueName}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Emerald Velvet & Foil (Wedding Non-Photo)
  if (variant === 'wed-barat-emerald') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <VariantOrnamentHeader template={template} compact />
        <div
          className="relative z-10 border rounded-lg px-4 py-6 text-center"
          style={{ borderColor: `${palette.accent}65`, backgroundColor: cardSurface }}
        >
          <p className="text-[11px] tracking-[0.26em] uppercase font-semibold" style={{ color: palette.accent }}>
            With Family Blessings
          </p>
          <CoupleOrCelebrantTitle
            details={details}
            category={category}
            className={`font-display font-semibold mt-2.5 tracking-wide ${titleSize}`}
            ampersandStyle={{ color: palette.accent }}
          />
          <div
            className="mt-2 inline-block px-3 py-0.5 border-y text-[11px] tracking-[0.18em] uppercase"
            style={{ borderColor: `${palette.accent}70`, color: palette.accent }}
          >
            {details.eventTitle}
          </div>
          <div className="mt-4 pt-3 border-t text-xs space-y-0.5" style={{ borderColor: `${palette.accent}45` }}>
            <div className="font-semibold">{details.eventDate}</div>
            <div style={{ color: palette.muted }} className="truncate">
              {details.venueName}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Pearl Minimalist Broadsheet (Wedding Non-Photo)
  if (variant === 'wed-nikkah-minimal') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div
          className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] pb-2.5 border-b font-semibold"
          style={{ borderColor: `${palette.accent}55`, color: palette.accent }}
        >
          <span>Wedding Invitation</span>
          <span>Save The Date</span>
        </div>
        <div className="relative z-10 pt-4 space-y-3">
          <div className="text-xs italic font-display font-semibold" style={{ color: palette.accent }}>
            {details.eventTitle}
          </div>
          <CoupleOrCelebrantTitle
            details={details}
            category={category}
            className="font-display italic font-semibold leading-none text-3xl"
            ampersandStyle={{ color: palette.accent }}
          />
          <p className="text-xs line-clamp-2" style={{ color: palette.muted }}>
            {details.message}
          </p>
          <div className="pt-3 border-t text-xs flex items-center justify-between gap-2" style={{ borderColor: `${palette.accent}45` }}>
            <span className="font-semibold">{details.eventDate}</span>
            <span className="truncate" style={{ color: palette.muted }}>{details.venueName}</span>
          </div>
        </div>
      </div>
    );
  }

  // 5. Blush Garden Cameo (Wedding Photo)
  if (variant === 'wed-garden-rose') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 text-center ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <VariantOrnamentHeader template={template} compact />
        <div className="relative z-10 mx-auto max-w-[165px]">
          <div
            className="rounded-t-full overflow-hidden border-4 shadow-md aspect-[3/4]"
            style={{ borderColor: palette.accent }}
          >
            <SafePhoto src={details.photoUrl} alt="Couple Cameo" className="w-full h-full object-cover" />
          </div>
        </div>
        <div className="relative z-10 mt-3">
          <BotanicalDivider color={palette.accent} compact />
          <div className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: palette.accent }}>
            {details.eventTitle}
          </div>
          <CoupleOrCelebrantTitle
            details={details}
            category={category}
            className={`font-display font-semibold mt-1 ${titleSize}`}
            ampersandStyle={{ color: palette.accent }}
          />
          <div className="mt-3 text-xs font-semibold truncate" style={{ color: palette.muted }}>
            {details.venueName}
          </div>
        </div>
      </div>
    );
  }

  // 6. Genda Phool Courtyard (Mehndi Non-Photo)
  if (variant === 'meh-marigold-courtyard') {
    return (
      <div
        className="relative overflow-hidden rounded-xl border-2 shadow-sm"
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className={`relative z-10 ${pad}`}>
          <div
            className="mx-auto max-w-md rounded-xl border-2 px-5 py-6 text-center"
            style={{ backgroundColor: cardSurface, borderColor: palette.accent }}
          >
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Mehndi &amp; Dholki Celebration</span>
            </div>
            <CoupleOrCelebrantTitle
              details={details}
              category={category}
              className={`font-display font-bold mt-2.5 ${titleSize}`}
              ampersandStyle={{ color: palette.accent }}
            />
            <div className="mt-1 text-xs font-semibold">{details.eventTitle}</div>
            <div className="mt-4 pt-3 border-t text-xs space-y-0.5" style={{ borderColor: palette.border }}>
              <div className="font-semibold">{details.eventDate}</div>
              <div className="truncate" style={{ color: palette.muted }}>{details.venueName}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 7. Rasm-e-Heena Mirrorwork (Mehndi Photo)
  if (variant === 'meh-dholki-arch') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] font-semibold" style={{ color: palette.accent }}>
            <span>◆</span>
            <span>{details.eventTitle}</span>
            <span>◆</span>
          </div>
          <div
            className="mt-3 w-32 aspect-square rounded-2xl rotate-2 overflow-hidden border-4 shadow-md"
            style={{ borderColor: palette.accent }}
          >
            <SafePhoto src={details.photoUrl} alt="Mehndi Couple" className="w-full h-full object-cover -rotate-2 scale-105" />
          </div>
          <CoupleOrCelebrantTitle
            details={details}
            category={category}
            className={`font-display font-bold mt-3.5 ${titleSize}`}
            ampersandStyle={{ color: palette.accent }}
          />
          <div className="mt-2 text-xs font-medium truncate max-w-full" style={{ color: palette.muted }}>
            {details.eventDate} · {details.venueName}
          </div>
        </div>
      </div>
    );
  }

  // 8. Sangeet Brass Lantern (Mehndi Non-Photo)
  if (variant === 'meh-sangeet-lantern') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className="relative z-10 text-center">
          <VariantOrnamentHeader template={template} compact />
          <div className="text-[11px] uppercase tracking-[0.24em] font-semibold" style={{ color: palette.accent }}>
            Evening of Lights &amp; Music
          </div>
          <CoupleOrCelebrantTitle
            details={details}
            category={category}
            className={`font-display font-semibold mt-2 ${titleSize}`}
            ampersandStyle={{ color: palette.accent }}
          />
          <div className="mt-1 text-xs tracking-widest uppercase" style={{ color: palette.accent }}>
            {details.eventTitle}
          </div>
          <div className="mt-4 pt-3 border-t text-xs space-y-0.5" style={{ borderColor: `${palette.accent}55` }}>
            <div className="font-semibold">{details.eventDate}</div>
            <div style={{ color: palette.muted }} className="truncate">
              {details.venueName}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 9. Champagne Peony Soirée (Birthday Non-Photo)
  if (variant === 'bday-peony-soiree') {
    return (
      <div
        className="relative overflow-hidden rounded-xl border-2 shadow-sm"
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className={`relative z-10 ${pad} text-center`}>
          <div
            className="mx-auto max-w-md rounded-xl backdrop-blur-[2px] border-2 px-5 py-6"
            style={{ backgroundColor: cardSurface, borderColor: palette.accent }}
          >
            <div className="text-[11px] uppercase tracking-[0.22em] font-semibold" style={{ color: palette.accent }}>
              {details.milestoneYears || 'Birthday Celebration'}
            </div>
            <CoupleOrCelebrantTitle
              details={details}
              category={category}
              className={`font-display italic font-semibold mt-1.5 ${titleSize}`}
            />
            <div className="mt-1 text-xs uppercase tracking-widest" style={{ color: palette.muted }}>
              {details.eventTitle}
            </div>
            <div className="mt-4 pt-3 border-t text-xs space-y-0.5" style={{ borderColor: `${palette.accent}45` }}>
              <div className="font-semibold">{details.eventDate}</div>
              <div className="truncate" style={{ color: palette.muted }}>{details.venueName}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 10. Atelier Keepsake Portrait (Birthday Photo)
  if (variant === 'bday-editorial-polaroid') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className="relative z-10 grid grid-cols-1 gap-3.5 items-center">
          <div
            className="p-2 pb-4 rounded-lg shadow-sm border-2"
            style={{ backgroundColor: cardSurface, borderColor: palette.accent }}
          >
            <div className="aspect-[16/10] overflow-hidden rounded-sm">
              <SafePhoto src={details.photoUrl} alt="Celebrant Portrait" className="w-full h-full object-cover" />
            </div>
            <div className="mt-2 text-center font-display italic text-xs font-semibold" style={{ color: palette.accent }}>
              {details.milestoneYears || details.eventTitle}
            </div>
          </div>
          <div className="text-center">
            <CoupleOrCelebrantTitle
              details={details}
              category={category}
              className="font-display font-semibold text-2xl"
            />
            <div className="mt-1 text-xs font-medium truncate" style={{ color: palette.muted }}>
              {details.eventDate} · {details.venueName}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 11. Midnight Toast Edition (Birthday Non-Photo)
  if (variant === 'bday-nocturne-gold') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 text-center ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className="relative z-10">
          <VariantOrnamentHeader template={template} compact />
          <div className="text-[11px] uppercase tracking-[0.26em] font-semibold" style={{ color: palette.accent }}>
            {details.milestoneYears || 'Birthday Soirée'}
          </div>
          <CoupleOrCelebrantTitle
            details={details}
            category={category}
            className={`font-display font-semibold mt-1.5 tracking-wide ${titleSize}`}
          />
          <div className="mt-1 text-xs uppercase tracking-[0.18em]" style={{ color: palette.muted }}>
            {details.eventTitle}
          </div>
          <div className="mt-4 border-y py-2.5 text-xs space-y-0.5" style={{ borderColor: `${palette.accent}55` }}>
            <div className="font-semibold">{details.eventDate}</div>
            <div className="truncate" style={{ color: palette.accent }}>{details.venueName}</div>
          </div>
        </div>
      </div>
    );
  }

  // 12. Promise & Jasmine Crest (Engagement Non-Photo)
  if (variant === 'eng-ring-solitaire') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 text-center ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div
          className="relative z-10 border-2 rounded-lg px-4 py-6 backdrop-blur-[2px]"
          style={{ backgroundColor: cardSurface, borderColor: palette.accent }}
        >
          <VariantOrnamentHeader template={template} compact />
          <div className="text-[11px] uppercase tracking-[0.24em] font-semibold" style={{ color: palette.accent }}>
            Engagement Ceremony
          </div>
          <CoupleOrCelebrantTitle
            details={details}
            category={category}
            className={`font-display font-semibold mt-1.5 ${titleSize}`}
            ampersandStyle={{ color: palette.accent }}
          />
          <div className="mt-1 text-xs font-medium" style={{ color: palette.muted }}>{details.eventTitle}</div>
          <div className="mt-4 pt-3 border-t text-xs space-y-0.5" style={{ borderColor: `${palette.accent}45` }}>
            <div className="font-semibold">{details.eventDate}</div>
            <div className="truncate" style={{ color: palette.muted }}>{details.venueName}</div>
          </div>
        </div>
      </div>
    );
  }

  // 13. Heirloom Eucalyptus Crest (Anniversary Non-Photo)
  if (variant === 'ann-emerald-heirloom') {
    return (
      <div
        className="relative overflow-hidden rounded-xl border-2 shadow-sm"
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className={`relative z-10 ${pad} text-center`}>
          <div
            className="mx-auto max-w-md rounded-xl backdrop-blur-[2px] border-2 px-5 py-6"
            style={{ backgroundColor: cardSurface, borderColor: palette.accent }}
          >
            <div className="text-[11px] uppercase tracking-[0.22em] font-semibold" style={{ color: palette.accent }}>
              {details.milestoneYears || 'Anniversary Celebration'}
            </div>
            <CoupleOrCelebrantTitle
              details={details}
              category={category}
              className={`font-display font-semibold mt-1.5 ${titleSize}`}
              ampersandStyle={{ color: palette.accent }}
            />
            <div className="mt-1 text-xs font-medium" style={{ color: palette.muted }}>{details.eventTitle}</div>
            <div className="mt-4 pt-3 border-t text-xs space-y-0.5" style={{ borderColor: `${palette.accent}45` }}>
              <div className="font-semibold">{details.eventDate}</div>
              <div className="truncate" style={{ color: palette.muted }}>{details.venueName}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 14. Golden Memoir Portrait (Anniversary Photo)
  if (variant === 'ann-silver-memoir') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 ${pad}`}
        style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
      >
        <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
        <div className="relative z-10 grid grid-cols-1 gap-3.5 items-center text-center">
          <div className="h-36 overflow-hidden rounded-xl border-2" style={{ borderColor: palette.accent }}>
            <SafePhoto src={details.photoUrl} alt="Anniversary Memoir" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] font-semibold" style={{ color: palette.accent }}>
              {details.milestoneYears || 'Anniversary Milestone'}
            </div>
            <CoupleOrCelebrantTitle
              details={details}
              category={category}
              className="font-display font-semibold mt-1 text-2xl"
              ampersandStyle={{ color: palette.accent }}
            />
            <div className="mt-2 text-xs font-medium truncate" style={{ color: palette.muted }}>
              {details.eventDate} · {details.venueName}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 15. Blush Linen Sonnet (Anniversary Non-Photo) & Custom fallback
  return (
    <div
      className={`relative overflow-hidden rounded-xl border-2 ${pad}`}
      style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.text }}
    >
      <OptionalArtworkLayer artworkUrl={template.artworkUrl} variant={variant} dark={isDark} />
      <div className="relative z-10 max-w-lg mx-auto text-center">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: palette.accent }}>
          <span>{details.milestoneYears || category}</span>
          <span>INVORA Keepsake</span>
        </div>
        <BotanicalDivider color={palette.accent} compact />
        <CoupleOrCelebrantTitle
          details={details}
          category={category}
          className={`font-display italic font-semibold leading-tight ${titleSize}`}
          ampersandStyle={{ color: palette.accent }}
        />
        <div className="mt-1.5 text-xs uppercase tracking-[0.16em] font-semibold" style={{ color: palette.accent }}>
          {details.eventTitle}
        </div>
        <div className="mt-4 pt-3 border-t text-xs space-y-0.5" style={{ borderColor: `${palette.accent}45` }}>
          <div className="font-semibold">{details.eventDate}</div>
          <div className="truncate" style={{ color: palette.muted }}>{details.venueName}</div>
        </div>
      </div>
    </div>
  );
};
