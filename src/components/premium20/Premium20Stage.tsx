import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  FastForward,
  Flame,
  Flower2,
  Heart,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';
import { musicEngine } from '../../utils/musicEngine';
import { FairyLightWire, LabControlsBar, useSmoothAutoScroll } from '../lab/LabShared';
import type { PremiumInvitationData, PremiumTemplateDef } from './premium20Data';
import { getInnerModeMeta } from './innerModeConfig';
import {
  BookFlipView,
  CinemaCrossfadeView,
  EditorialLetterView,
  HorizontalCarouselView,
} from './PremiumInnerViews';

interface Premium20StageProps {
  template: PremiumTemplateDef;
  data: PremiumInvitationData;
  expanded?: boolean;
  onToggleExpand?: () => void;
  startOpen?: boolean;
}

function useCountdown(targetDate: string) {
  const [left, setLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  useEffect(() => {
    const compute = () => {
      const target = new Date(`${targetDate}T19:30:00`).getTime();
      const diff = Math.max(0, target - Date.now());
      setLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
      });
    };
    compute();
    const id = window.setInterval(compute, 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);
  return left;
}

function formatReadableDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getFontFamily(font: PremiumInvitationData['fontChoice']): string {
  switch (font) {
    case 'Playfair Display':
      return '"Playfair Display", Georgia, serif';
    case 'Cinzel':
      return '"Cinzel", Georgia, serif';
    case 'Lora':
      return '"Lora", Georgia, serif';
    default:
      return '"Cormorant Garamond", Georgia, serif';
  }
}

export const Premium20Stage: React.FC<Premium20StageProps> = ({
  template,
  data,
  expanded = false,
  onToggleExpand,
  startOpen = false,
}) => {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'open'>(startOpen ? 'open' : 'sealed');
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [burstKey, setBurstKey] = useState(0);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const modeMeta = getInnerModeMeta(template.id, template.artwork);
  useSmoothAutoScroll(
    scrollRef,
    phase === 'open' && modeMeta.mode === 'vertical-scroll',
    paused,
    28,
    1900,
  );

  const countdown = useCountdown(data.eventDate);
  const accent = data.accentOverride || template.palette.accent;
  const displayFont = getFontFamily(data.fontChoice);
  const isChristmas = template.category === 'Christmas';

  // Reset cover when template changes (unless editing live)
  useEffect(() => {
    setPhase(startOpen ? 'open' : 'sealed');
    setPaused(false);
    musicEngine.setMuted(muted);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [template.id, startOpen]);

  const handleOpen = () => {
    if (phase !== 'sealed') return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setBurstKey((k) => k + 1);
    if (!muted) {
      musicEngine.playUnlockFlourish(template.category === 'Mehndi' ? 'Mehndi' : 'Wedding');
      musicEngine.start(template.musicPreset, 0.28);
      musicEngine.setMuted(false);
    }

    if (reduced) {
      setPhase('open');
      return;
    }

    setPhase('opening');
    window.setTimeout(() => setPhase('open'), 1450);
  };

  const handleSkip = () => {
    setPhase('open');
    setPaused(false);
  };

  const handleReplay = () => {
    setPhase('sealed');
    setPaused(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    musicEngine.stop();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    musicEngine.setMuted(next);
    if (!next && phase !== 'sealed' && !musicEngine.getIsPlaying()) {
      musicEngine.start(template.musicPreset, 0.28);
      musicEngine.setMuted(false);
    }
  };

  const isOpening = phase === 'opening' || phase === 'open';
  const enabledEvents = data.events.filter((e) => e.enabled);
  const whatsappClean = data.whatsappNumber.replace(/[^\d]/g, '');
  const shareText = encodeURIComponent(
    `${data.eventTitle}: ${data.brideName}${isChristmas ? ' — ' : ' & '}${data.groomName}\n${formatReadableDate(data.eventDate)} at ${data.eventTime}\n${data.venueName}, ${data.venueAddress}`,
  );
  const whatsappHref = whatsappClean
    ? `https://wa.me/${whatsappClean}?text=${shareText}`
    : `https://wa.me/?text=${shareText}`;

  const frameClasses = expanded
    ? 'w-full h-full max-w-[490px] sm:h-[94vh] sm:rounded-2xl rounded-none'
    : 'w-full h-[610px] rounded-2xl';

  return (
    <div
      className={`relative mx-auto overflow-hidden border shadow-[0_26px_75px_rgba(0,0,0,0.6)] ${frameClasses}`}
      style={{
        backgroundColor: template.palette.bg,
        borderColor: `${accent}88`,
        color: template.palette.text,
      }}
    >
      {/* Live atmospheric particles */}
      <MelaParticleCanvas
        mode={template.particleMode}
        active
        paused={paused}
        burstKey={burstKey}
      />

      {/* Top Controls */}
      <LabControlsBar
        opened={phase === 'open'}
        paused={paused}
        muted={muted}
        expanded={expanded}
        tone={template.isLightPaper && phase === 'open' ? 'light' : 'dark'}
        onTogglePause={() => setPaused((p) => !p)}
        onToggleMute={toggleMute}
        onReplay={handleReplay}
        onToggleExpand={onToggleExpand}
      />

      {/* Skip Animation Affordance */}
      {phase !== 'open' && (
        <button
          type="button"
          onClick={handleSkip}
          className="absolute top-3 left-3 z-[60] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/55 text-white/90 text-[10px] font-medium backdrop-blur-md border border-white/25 hover:bg-black/80 cursor-pointer"
        >
          <FastForward className="w-3 h-3" />
          Skip
        </button>
      )}

      {/* === DISTINCT INNER EXPERIENCE (Book-Flip / Horizontal Slide / Cinema Crossfade / Typewriter Letter / Vertical Scroll) === */}
      {modeMeta.mode !== 'vertical-scroll' ? (
        <div className="relative z-10 h-full w-full">
          {modeMeta.mode === 'book-flip' && (
            <BookFlipView
              template={template}
              data={data}
              slides={modeMeta.slides}
              accent={accent}
              displayFont={displayFont}
              isChristmas={isChristmas}
              countdown={countdown}
              readableDate={formatReadableDate(data.eventDate)}
              whatsappHref={whatsappHref}
              active={phase === 'open'}
              paused={paused}
            />
          )}
          {modeMeta.mode === 'horizontal-carousel' && (
            <HorizontalCarouselView
              template={template}
              data={data}
              slides={modeMeta.slides}
              accent={accent}
              displayFont={displayFont}
              isChristmas={isChristmas}
              countdown={countdown}
              readableDate={formatReadableDate(data.eventDate)}
              whatsappHref={whatsappHref}
              active={phase === 'open'}
              paused={paused}
            />
          )}
          {modeMeta.mode === 'cinema-crossfade' && (
            <CinemaCrossfadeView
              template={template}
              data={data}
              slides={modeMeta.slides}
              accent={accent}
              displayFont={displayFont}
              isChristmas={isChristmas}
              countdown={countdown}
              readableDate={formatReadableDate(data.eventDate)}
              whatsappHref={whatsappHref}
              active={phase === 'open'}
              paused={paused}
            />
          )}
          {modeMeta.mode === 'editorial-letter' && (
            <EditorialLetterView
              template={template}
              data={data}
              slides={modeMeta.slides}
              accent={accent}
              displayFont={displayFont}
              isChristmas={isChristmas}
              countdown={countdown}
              readableDate={formatReadableDate(data.eventDate)}
              whatsappHref={whatsappHref}
              active={phase === 'open'}
              paused={paused}
            />
          )}
        </div>
      ) : (
      <div
        ref={scrollRef}
        onWheel={() => setPaused(true)}
        onTouchStart={() => setPaused(true)}
        className="relative z-10 h-full overflow-y-auto pb-16"
        style={{ scrollbarWidth: 'none' }}
      >
        {/* Hero Artwork Window */}
        <div className="relative h-64 overflow-hidden">
          <img
            src={template.artwork}
            alt={template.name}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover animate-ken-burns ${
              paused ? 'animate-ken-burns-paused' : ''
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 45%, ${template.palette.bg} 100%)`,
            }}
          />
          <div className="absolute inset-x-0 top-0 pointer-events-none">
            <FairyLightWire color={template.isLightPaper ? '#FDE68A' : accent} />
          </div>
          <div className="absolute bottom-2 inset-x-4 text-center">
            <span
              className="text-[10px] uppercase tracking-[0.28em] font-semibold"
              style={{ color: accent }}
            >
              {data.eventTitle}
            </span>
          </div>
        </div>

        {/* Invitation Content Body */}
        <div className="px-5 pt-2 pb-6 text-center space-y-5">
          {!isChristmas && (
            <div className="text-[10px] uppercase tracking-[0.26em] opacity-80" style={{ color: accent }}>
              Bismillah-ir-Rahman-ir-Rahim
            </div>
          )}

          {data.sections.parents && data.parentsNames && (
            <p className="text-[11px] leading-relaxed opacity-85" style={{ color: template.palette.muted }}>
              {data.parentsNames}
            </p>
          )}

          {/* Bride & Groom / Holiday Title */}
          <div>
            <h2
              className="text-4xl sm:text-[42px] font-semibold leading-[1.08]"
              style={{ fontFamily: displayFont, color: template.palette.text }}
            >
              {data.brideName}
              <span
                className="block text-xl italic font-normal my-0.5"
                style={{ color: accent }}
              >
                {isChristmas ? 'presents' : 'weds'}
              </span>
              {data.groomName}
            </h2>
          </div>

          <div className="h-px w-20 mx-auto" style={{ backgroundColor: `${accent}77` }} />

          <p className="text-xs leading-relaxed max-w-[290px] mx-auto" style={{ color: template.palette.muted }}>
            {data.message}
          </p>

          {/* Optional Uploaded Couple / Event Photo */}
          {data.sections.photo && data.couplePhotoUrl && (
            <div
              className="mx-auto max-w-[210px] p-1.5 rounded-t-full border shadow-md"
              style={{ borderColor: accent, backgroundColor: template.palette.surface }}
            >
              <img
                src={data.couplePhotoUrl}
                alt="Couple portrait"
                referrerPolicy="no-referrer"
                className="w-full h-44 object-cover rounded-t-full"
              />
            </div>
          )}

          {/* Live Countdown Timer */}
          {data.sections.countdown && (
            <div
              className="grid grid-cols-4 gap-2 rounded-xl border p-3"
              style={{
                borderColor: `${accent}55`,
                backgroundColor: template.palette.surface,
              }}
            >
              {[
                { label: 'Days', v: countdown.days },
                { label: 'Hrs', v: countdown.hours },
                { label: 'Min', v: countdown.mins },
                { label: 'Sec', v: countdown.secs },
              ].map((u) => (
                <div key={u.label}>
                  <div
                    className="font-mono text-lg font-bold tabular-nums leading-none"
                    style={{ color: accent }}
                  >
                    {String(u.v).padStart(2, '0')}
                  </div>
                  <div className="text-[9px] uppercase tracking-[0.18em] mt-1 opacity-75">
                    {u.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Primary Date, Time & Venue Card */}
          <div
            className="rounded-xl border p-4 space-y-2 text-center"
            style={{
              borderColor: `${accent}66`,
              backgroundColor: template.palette.surface,
            }}
          >
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{formatReadableDate(data.eventDate)}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-xs opacity-90">
              <Clock className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{data.eventTime}</span>
            </div>
            <div className="pt-1 font-semibold text-lg" style={{ fontFamily: displayFont }}>
              {data.venueName}
            </div>
            <div className="flex items-center justify-center gap-1 text-[11px]" style={{ color: template.palette.muted }}>
              <MapPin className="w-3 h-3 shrink-0" style={{ color: accent }} />
              <span>{data.venueAddress}</span>
            </div>

            {data.sections.mapButton && data.googleMapsUrl && (
              <a
                href={data.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition-opacity hover:opacity-85"
                style={{ borderColor: accent, color: accent }}
              >
                <ExternalLink className="w-3 h-3" />
                Open Google Maps
              </a>
            )}
          </div>

          {/* Multi-Event Schedule */}
          {data.sections.multiEvents && enabledEvents.length > 0 && (
            <div className="space-y-2.5 text-left">
              <div
                className="text-center text-[10px] uppercase tracking-[0.26em] font-bold"
                style={{ color: accent }}
              >
                Celebration Events
              </div>
              {enabledEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-2"
                  style={{
                    borderColor: `${accent}44`,
                    backgroundColor: template.palette.surface,
                  }}
                >
                  <div>
                    <div className="font-semibold text-base leading-tight" style={{ fontFamily: displayFont }}>
                      {ev.label}
                    </div>
                    <div className="text-[10px] opacity-80" style={{ color: template.palette.muted }}>
                      {ev.venue}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-[10px] font-semibold tabular-nums" style={{ color: accent }}>
                      {ev.time}
                    </div>
                    <div className="text-[10px] opacity-75">{ev.date}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* RSVP / WhatsApp Share */}
          {data.sections.rsvp && (
            <div className="pt-2 space-y-2.5">
              <div className="text-[11px]" style={{ color: template.palette.muted }}>
                RSVP: <span className="font-semibold" style={{ color: template.palette.text }}>{data.rsvpPhone}</span>
              </div>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-90 shadow-md"
                style={{
                  backgroundColor: accent,
                  color: template.isLightPaper ? '#FFFFFF' : '#14110B',
                }}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                RSVP / Share on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
      )}

      {/* === DISTINCT CLOSED COVERS (ZERO COUPLE NAMES!) === */}
      {phase !== 'open' && (
        <CoverOverlay
          template={template}
          accent={accent}
          isOpening={isOpening}
          onOpen={handleOpen}
        />
      )}
    </div>
  );
};

/* Renders each of the 12 genuinely distinct opening animations */
const CoverOverlay: React.FC<{
  template: PremiumTemplateDef;
  accent: string;
  isOpening: boolean;
  onOpen: () => void;
}> = ({ template, accent, isOpening, onOpen }) => {
  const { openingStyle, palette, name, collection } = template;
  const monogram =
    template.defaultData.brideName.charAt(0) +
    '·' +
    template.defaultData.groomName.charAt(0);

  // 1. REAL 3D HARDCOVER BOOK OPENING (The Christmas Book)
  if (openingStyle === 'book-cover') {
    return (
      <div className="absolute inset-0 z-40 book-stage-3d">
        <div
          className={`book-cover-3d absolute inset-0 flex flex-col items-center justify-between py-12 px-6 shadow-[14px_0_40px_rgba(0,0,0,0.65)] ${
            isOpening ? 'is-open' : ''
          }`}
          style={{
            background: `linear-gradient(135deg, ${palette.coverA} 0%, ${palette.coverB} 100%)`,
            borderRight: `6px solid ${accent}`,
          }}
        >
          {/* Gold Spine */}
          <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/45 via-[#C9A457]/40 to-transparent" />
          <div className="border-2 border-[#C9A457] p-5 w-[88%] h-full rounded-r-lg flex flex-col items-center justify-between text-center">
            <div className="text-[10px] uppercase tracking-[0.34em] text-[#E6CB88]">
              Winter Keepsake Edition
            </div>
            <div>
              <BookOpen className="w-14 h-14 mx-auto text-[#E6CB88] mb-3" />
              <div className="font-display text-3xl text-[#FFF8EA] font-semibold">
                {name}
              </div>
              <div className="mt-2 h-px w-16 bg-[#C9A457] mx-auto" />
            </div>
            <button
              type="button"
              onClick={onOpen}
              className="px-5 py-2.5 rounded-full bg-[#C9A457] text-[#112419] text-[11px] font-bold uppercase tracking-[0.2em] cursor-pointer shadow-lg hover:bg-[#E6CB88]"
            >
              Tap to Open Book
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. VELVET HEART SPLIT REVEAL
  if (openingStyle === 'heart-split') {
    return (
      <div className="absolute inset-0 z-40 overflow-hidden">
        <div
          className={`heart-half-left absolute top-0 bottom-0 left-0 w-1/2 ${isOpening ? 'is-open' : ''}`}
          style={{ background: `linear-gradient(135deg, ${palette.coverA}, ${palette.coverB})` }}
        />
        <div
          className={`heart-half-right absolute top-0 bottom-0 right-0 w-1/2 ${isOpening ? 'is-open' : ''}`}
          style={{ background: `linear-gradient(225deg, ${palette.coverA}, ${palette.coverB})` }}
        />
        <button
          type="button"
          onClick={onOpen}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
            isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="w-32 h-32 rounded-full border-2 border-[#E8C27A] bg-[#3B0A19]/80 flex items-center justify-center shadow-[0_0_55px_rgba(232,194,122,0.45)] animate-float-slow">
            <Heart className="w-14 h-14 text-[#E8C27A]" fill="#9F1239" />
          </div>
          <div className="mt-6 text-[10px] uppercase tracking-[0.3em] text-[#E8C27A]">
            {collection}
          </div>
          <div className="font-display text-3xl text-white mt-1">{name}</div>
          <div className="mt-4 px-5 py-2 rounded-full bg-[#E8C27A] text-[#230710] text-[10px] font-bold uppercase tracking-[0.22em]">
            Tap Heart to Open
          </div>
        </button>
      </div>
    );
  }

  // 3. PARTING VELVET / ZARI / PEACOCK CURTAINS
  if (openingStyle === 'zari-curtains' || openingStyle === 'peacock-curtains') {
    return (
      <div className="absolute inset-0 z-40 overflow-hidden">
        <div
          className={`lab-curtain-left absolute top-0 bottom-0 left-0 w-[51%] border-r-2 ${
            isOpening ? 'is-open' : ''
          }`}
          style={{
            borderColor: accent,
            background: `repeating-linear-gradient(90deg, ${palette.coverA} 0px, ${palette.coverB} 16px, ${palette.coverA} 32px)`,
          }}
        />
        <div
          className={`lab-curtain-right absolute top-0 bottom-0 right-0 w-[51%] border-l-2 ${
            isOpening ? 'is-open' : ''
          }`}
          style={{
            borderColor: accent,
            background: `repeating-linear-gradient(90deg, ${palette.coverB} 0px, ${palette.coverA} 16px, ${palette.coverB} 32px)`,
          }}
        />
        <button
          type="button"
          onClick={onOpen}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
            isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div
            className="rounded-xl px-6 py-5 border backdrop-blur-md text-center bg-black/45"
            style={{ borderColor: accent }}
          >
            <div className="text-[10px] uppercase tracking-[0.28em]" style={{ color: accent }}>
              {collection}
            </div>
            <div className="font-display text-3xl text-white mt-1">{name}</div>
            <div
              className="mt-4 inline-block px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.22em]"
              style={{ backgroundColor: accent, color: '#1A1108' }}
            >
              Tap to Part Curtains
            </div>
          </div>
        </button>
      </div>
    );
  }

  // 4. TWIN SCROLL ROLLERS (Paisley Scroll / Blue Linen)
  if (openingStyle === 'paisley-scroll') {
    return (
      <div className="absolute inset-0 z-40 overflow-hidden">
        <div
          className={`lab-roller-top absolute inset-x-0 top-0 h-1/2 flex flex-col justify-end border-b-2 ${
            isOpening ? 'is-open' : ''
          }`}
          style={{
            background: `linear-gradient(180deg, ${palette.coverA}, ${palette.coverB})`,
            borderColor: accent,
          }}
        >
          <div
            className="h-4 w-full"
            style={{ background: `linear-gradient(90deg, ${accent}, #FFF4CC, ${accent})` }}
          />
        </div>
        <div
          className={`lab-roller-bottom absolute inset-x-0 bottom-0 h-1/2 flex flex-col justify-start border-t-2 ${
            isOpening ? 'is-open' : ''
          }`}
          style={{
            background: `linear-gradient(0deg, ${palette.coverA}, ${palette.coverB})`,
            borderColor: accent,
          }}
        >
          <div
            className="h-4 w-full"
            style={{ background: `linear-gradient(90deg, ${accent}, #FFF4CC, ${accent})` }}
          />
        </div>
        <button
          type="button"
          onClick={onOpen}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
            isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div
            className="w-20 h-20 rounded-full border-2 flex items-center justify-center shadow-2xl animate-float-slow"
            style={{ borderColor: accent, backgroundColor: palette.coverB }}
          >
            <span className="font-display text-xl font-bold" style={{ color: accent }}>
              {monogram}
            </span>
          </div>
          <div className="mt-5 font-display text-2xl text-white drop-shadow">{name}</div>
          <div
            className="mt-3 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em]"
            style={{ backgroundColor: accent, color: '#1B1308' }}
          >
            Tap to Unroll Scroll
          </div>
        </button>
      </div>
    );
  }

  // 5. SATIN RIBBON BOW (Rose & Gold / Dusty Rose Silk)
  if (openingStyle === 'ribbon-bow') {
    return (
      <div className="absolute inset-0 z-40 overflow-hidden">
        <div
          className={`ornament-unfold absolute inset-0 ${isOpening ? 'is-open' : ''}`}
          style={{ background: `linear-gradient(155deg, ${palette.coverA}, ${palette.coverB})` }}
        />
        <div
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 left-0 w-1/2 h-4 shadow-md z-20 ${
            isOpening ? 'animate-ribbon-left' : ''
          }`}
          style={{ backgroundColor: accent }}
        />
        <div
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 right-0 w-1/2 h-4 shadow-md z-20 ${
            isOpening ? 'animate-ribbon-right' : ''
          }`}
          style={{ backgroundColor: accent }}
        />
        <button
          type="button"
          onClick={onOpen}
          className={`absolute inset-0 z-30 flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
            isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="w-24 h-24 rounded-full bg-white/90 border-4 flex items-center justify-center shadow-2xl animate-float-slow" style={{ borderColor: accent }}>
            <Flower2 className="w-10 h-10" style={{ color: palette.coverB }} />
          </div>
          <div className="mt-8 font-display text-3xl text-white drop-shadow">{name}</div>
          <div
            className="mt-3 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em]"
            style={{ backgroundColor: accent, color: '#FFFFFF' }}
          >
            Untie Satin Ribbon
          </div>
        </button>
      </div>
    );
  }

  // 6. SKY LANTERN & FIREWORKS (Midnight & Fireworks)
  if (openingStyle === 'fireworks-lantern') {
    return (
      <div
        className={`absolute inset-0 z-40 flex flex-col items-center justify-center px-6 transition-opacity duration-700 ${
          isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{ background: `radial-gradient(circle at 50% 35%, ${palette.coverA}, ${palette.coverB} 80%)` }}
      >
        <button type="button" onClick={onOpen} className="flex flex-col items-center cursor-pointer">
          <div className={isOpening ? 'animate-lab-lantern-soar' : 'animate-float-slow'}>
            <div className="w-24 h-32 rounded-t-[48px] rounded-b-xl bg-gradient-to-b from-[#FFFBEB] via-[#FBBF24] to-[#C2410C] shadow-[0_0_70px_rgba(251,191,36,0.75)] flex items-center justify-center border border-[#FEF08A]">
              <Flame className="w-10 h-10 text-[#9A3412] animate-candle-flicker" />
            </div>
          </div>
          <div className="mt-7 font-display text-3xl text-white">{name}</div>
          <div
            className="mt-3 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.22em]"
            style={{ backgroundColor: accent, color: '#090D16' }}
          >
            Tap to Launch Fireworks
          </div>
        </button>
      </div>
    );
  }

  // 7. 3D WAX-SEAL ENVELOPE / LETTER (Emerald Velvet, Jasmine Garden, Sage Ivory, Sacred Garden)
  if (openingStyle === 'velvet-envelope' || openingStyle === 'wax-seal-letter') {
    return (
      <div
        className="absolute inset-0 z-40 envelope-perspective flex flex-col items-center justify-center px-6"
        style={{ background: `radial-gradient(circle at 50% 40%, ${palette.coverA}, ${palette.coverB})` }}
      >
        <div className="relative w-[84%] max-w-[300px] h-[220px] shadow-2xl">
          <div
            className="absolute inset-0 rounded-md border"
            style={{ backgroundColor: palette.coverB, borderColor: accent }}
          />
          <div
            className={`env-pocket-3d absolute inset-0 rounded-md border ${
              isOpening ? 'is-open' : ''
            }`}
            style={{
              backgroundColor: palette.coverA,
              borderColor: `${accent}AA`,
            }}
          />
          <div
            className={`env-flap-3d absolute inset-x-0 top-0 h-[135px] ${
              isOpening ? 'is-open' : ''
            }`}
          >
            <svg viewBox="0 0 300 135" className="w-full h-full" preserveAspectRatio="none">
              <polygon
                points="0,0 300,0 150,132"
                fill={palette.coverA}
                stroke={accent}
                strokeWidth="2"
              />
            </svg>
          </div>
          <button
            type="button"
            onClick={onOpen}
            className={`absolute left-1/2 top-[118px] -translate-x-1/2 -translate-y-1/2 w-18 h-18 rounded-full border-2 flex items-center justify-center cursor-pointer z-20 ${
              isOpening ? 'animate-seal-break' : 'animate-video-glow'
            }`}
            style={{
              background: `radial-gradient(circle at 35% 30%, #FFF3C4, ${accent} 65%, #6B5020 100%)`,
              borderColor: '#FFFFFF88',
            }}
          >
            <span className="font-display text-lg font-bold text-[#2D1F0A]">{monogram}</span>
          </button>
        </div>
        <div
          className={`mt-8 text-center transition-opacity duration-300 ${
            isOpening ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="font-display text-2xl text-white drop-shadow">{name}</div>
          <div className="mt-1 text-[10px] uppercase tracking-[0.28em]" style={{ color: accent }}>
            Tap Wax Seal to Open
          </div>
        </div>
      </div>
    );
  }

  // 8. 3D DOUBLE PALACE / MOSAIC / ORNAMENTAL DOORS
  return (
    <div className="absolute inset-0 z-40 door-stage-perspective overflow-hidden">
      {isOpening && (
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 z-30 animate-seam-beam"
          style={{ background: `linear-gradient(180deg, #FFF, ${accent}, #FFF)` }}
        />
      )}
      <div
        className={`door-3d-left absolute top-0 bottom-0 left-0 w-1/2 border-r-2 flex items-center justify-end pr-3 ${
          isOpening ? 'is-open' : ''
        }`}
        style={{
          borderColor: accent,
          background: `linear-gradient(135deg, ${palette.coverA} 0%, ${palette.coverB} 100%)`,
        }}
      >
        <div
          className="absolute inset-3 border rounded-t-[90px] opacity-60"
          style={{ borderColor: accent }}
        />
        <div
          className="w-8 h-8 rounded-full border-2 shadow-lg"
          style={{ borderColor: accent, backgroundColor: palette.coverB }}
        />
      </div>
      <div
        className={`door-3d-right absolute top-0 bottom-0 right-0 w-1/2 border-l-2 flex items-center justify-start pl-3 ${
          isOpening ? 'is-open' : ''
        }`}
        style={{
          borderColor: accent,
          background: `linear-gradient(225deg, ${palette.coverA} 0%, ${palette.coverB} 100%)`,
        }}
      >
        <div
          className="absolute inset-3 border rounded-t-[90px] opacity-60"
          style={{ borderColor: accent }}
        />
        <div
          className="w-8 h-8 rounded-full border-2 shadow-lg"
          style={{ borderColor: accent, backgroundColor: palette.coverB }}
        />
      </div>

      <button
        type="button"
        onClick={onOpen}
        className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
          isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div
          className="rounded-xl px-6 py-5 border bg-black/50 backdrop-blur-md text-center shadow-2xl"
          style={{ borderColor: accent }}
        >
          <div className="text-[10px] uppercase tracking-[0.28em]" style={{ color: accent }}>
            {collection}
          </div>
          <div className="font-display text-3xl text-white mt-1">{name}</div>
          <div
            className="mt-4 inline-block px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.22em]"
            style={{ backgroundColor: accent, color: '#141008' }}
          >
            Tap to Open Doors
          </div>
        </div>
      </button>
    </div>
  );
};
