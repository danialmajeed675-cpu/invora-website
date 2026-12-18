import React, { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import type { PremiumInvitationData, PremiumTemplateDef } from './premium20Data';

export interface InnerViewProps {
  template: PremiumTemplateDef;
  data: PremiumInvitationData;
  slides: string[];
  accent: string;
  displayFont: string;
  isChristmas: boolean;
  countdown: { days: number; hours: number; mins: number; secs: number };
  readableDate: string;
  whatsappHref: string;
  active: boolean;
  paused: boolean;
}

const CountdownMini: React.FC<{
  countdown: InnerViewProps['countdown'];
  accent: string;
  surface: string;
}> = ({ countdown, accent, surface }) => (
  <div
    className="grid grid-cols-4 gap-2 rounded-lg border px-2.5 py-2 text-center"
    style={{ borderColor: `${accent}55`, backgroundColor: surface }}
  >
    {[
      ['Days', countdown.days],
      ['Hrs', countdown.hours],
      ['Min', countdown.mins],
      ['Sec', countdown.secs],
    ].map(([l, v]) => (
      <div key={String(l)}>
        <div className="font-mono text-sm font-bold tabular-nums leading-none" style={{ color: accent }}>
          {String(v).padStart(2, '0')}
        </div>
        <div className="text-[8px] uppercase tracking-[0.16em] opacity-75 mt-0.5">{l}</div>
      </div>
    ))}
  </div>
);

/* 1. AUTO-FLIPPING 3D STORYBOOK (4 physical book leaves turning automatically!) */
export const BookFlipView: React.FC<InnerViewProps> = ({
  template,
  data,
  slides,
  accent,
  displayFont,
  isChristmas,
  countdown,
  readableDate,
  whatsappHref,
  active,
  paused,
}) => {
  const [page, setPage] = useState(0);
  const totalPages = 4;

  useEffect(() => {
    setPage(0);
  }, [template.id]);

  useEffect(() => {
    if (!active || paused) return;
    const t = window.setInterval(() => {
      setPage((p) => (p + 1) % totalPages);
    }, 4600);
    return () => window.clearInterval(t);
  }, [active, paused]);

  const enabledEvents = data.events.filter((e) => e.enabled).slice(0, 4);
  const pageLabels = ['Title', 'Names', 'Events', 'Venue'];
  const pageBg = template.isLightPaper ? '#FCF8F0' : template.palette.surface;
  const pageText = template.isLightPaper ? '#21201A' : template.palette.text;
  const pageMuted = template.isLightPaper ? '#5F5648' : template.palette.muted;

  return (
    <div
      className="relative h-full w-full flex flex-col justify-between p-4 pt-12 pb-5"
      style={{
        background: `linear-gradient(135deg, ${template.palette.coverB} 0%, ${template.palette.bg} 100%)`,
      }}
    >
      {/* Physical Book Container with Spine + Stacked Paper Edges */}
      <div className="relative flex-1 flex min-h-0">
        {/* Left Gilded Book Spine */}
        <div
          className="w-3.5 shrink-0 rounded-l-md shadow-inner"
          style={{
            background: `linear-gradient(90deg, rgba(0,0,0,0.45), ${accent}55, rgba(0,0,0,0.22))`,
          }}
          aria-hidden="true"
        />

        {/* Active Turning Book Leaf */}
        <div
          key={page}
          className="relative flex-1 rounded-r-md shadow-[10px_10px_28px_rgba(0,0,0,0.42)] border-y border-r overflow-hidden flex flex-col animate-book-page-in"
          style={{
            backgroundColor: pageBg,
            color: pageText,
            borderColor: `${accent}88`,
          }}
        >
          {/* Thin gold inner book border */}
          <div
            className="flex-1 m-2.5 border rounded-sm p-3.5 flex flex-col justify-between text-center overflow-y-auto"
            style={{ borderColor: `${accent}55`, scrollbarWidth: 'none' }}
          >
            {/* Page Header */}
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.22em] opacity-75">
              <span>{template.name}</span>
              <span className="font-mono tabular-nums">
                Page {page + 1} / {totalPages}
              </span>
            </div>

            {/* PAGE 1: Illustrated Title Leaf */}
            {page === 0 && (
              <div className="my-auto space-y-3 py-2">
                <div className="mx-auto w-full h-48 rounded overflow-hidden border" style={{ borderColor: `${accent}66` }}>
                  <img
                    src={slides[0] || template.artwork}
                    alt={template.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-[10px] uppercase tracking-[0.28em]" style={{ color: accent }}>
                  {isChristmas ? 'Holiday Keepsake Book' : 'Bismillah-ir-Rahman-ir-Rahim'}
                </div>
                <h3 className="text-3xl font-semibold leading-tight" style={{ fontFamily: displayFont }}>
                  {data.eventTitle}
                </h3>
                <p className="text-[11px] italic opacity-80" style={{ color: pageMuted }}>
                  Pages turn automatically — or tap below to flip.
                </p>
              </div>
            )}

            {/* PAGE 2: Couple Names & Blessing Leaf */}
            {page === 1 && (
              <div className="my-auto space-y-3 py-2">
                {data.sections.photo && data.couplePhotoUrl && (
                  <img
                    src={data.couplePhotoUrl}
                    alt="Couple"
                    referrerPolicy="no-referrer"
                    className="mx-auto w-24 h-24 rounded-full object-cover border-2"
                    style={{ borderColor: accent }}
                  />
                )}
                {data.sections.parents && data.parentsNames && (
                  <p className="text-[10px] leading-relaxed" style={{ color: pageMuted }}>
                    {data.parentsNames}
                  </p>
                )}
                <h2 className="text-4xl font-semibold leading-[1.06]" style={{ fontFamily: displayFont }}>
                  {data.brideName}
                  <span className="block italic text-xl font-normal my-0.5" style={{ color: accent }}>
                    {isChristmas ? 'presents' : 'weds'}
                  </span>
                  {data.groomName}
                </h2>
                <div className="h-px w-16 mx-auto" style={{ backgroundColor: accent }} />
                <p className="text-xs leading-relaxed" style={{ color: pageMuted }}>
                  {data.message}
                </p>
              </div>
            )}

            {/* PAGE 3: Multi-Event Chapters Leaf */}
            {page === 2 && (
              <div className="my-auto space-y-3 py-2">
                <div className="h-24 w-full rounded overflow-hidden border" style={{ borderColor: `${accent}55` }}>
                  <img
                    src={slides[2] || slides[1] || template.artwork}
                    alt="Celebration"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-[10px] uppercase tracking-[0.26em] font-semibold" style={{ color: accent }}>
                  Celebration Chapters
                </div>
                <div className="space-y-2 text-left">
                  {enabledEvents.map((ev, i) => (
                    <div
                      key={ev.id}
                      className="flex items-baseline justify-between gap-2 border-b border-dotted pb-1.5"
                      style={{ borderColor: `${accent}55` }}
                    >
                      <div>
                        <span className="font-mono text-[10px] mr-1.5" style={{ color: accent }}>
                          0{i + 1}.
                        </span>
                        <span className="font-semibold text-base" style={{ fontFamily: displayFont }}>
                          {ev.label}
                        </span>
                        <div className="text-[10px] pl-5" style={{ color: pageMuted }}>
                          {ev.venue}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-[10px] font-semibold" style={{ color: accent }}>
                          {ev.time}
                        </div>
                        <div className="text-[9px]" style={{ color: pageMuted }}>
                          {ev.date}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PAGE 4: Venue, Countdown & RSVP Leaf */}
            {page === 3 && (
              <div className="my-auto space-y-3 py-2">
                <div className="text-[10px] uppercase tracking-[0.26em] font-semibold" style={{ color: accent }}>
                  When &amp; Where
                </div>
                <div className="font-semibold text-2xl leading-tight" style={{ fontFamily: displayFont }}>
                  {data.venueName}
                </div>
                <div className="text-[11px] flex items-center justify-center gap-1" style={{ color: pageMuted }}>
                  <MapPin className="w-3 h-3 shrink-0" style={{ color: accent }} />
                  <span>{data.venueAddress}</span>
                </div>
                <div className="flex items-center justify-center gap-2 text-xs font-semibold">
                  <Calendar className="w-3.5 h-3.5" style={{ color: accent }} />
                  <span>{readableDate}</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs">
                  <Clock className="w-3.5 h-3.5" style={{ color: accent }} />
                  <span>{data.eventTime}</span>
                </div>

                {data.sections.countdown && (
                  <CountdownMini
                    countdown={countdown}
                    accent={accent}
                    surface={template.isLightPaper ? '#F3ECDE' : 'rgba(0,0,0,0.22)'}
                  />
                )}

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {data.sections.mapButton && data.googleMapsUrl && (
                    <a
                      href={data.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-semibold border"
                      style={{ borderColor: accent, color: accent }}
                    >
                      <ExternalLink className="w-3 h-3" /> Maps
                    </a>
                  )}
                  {data.sections.rsvp && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[10px] font-bold"
                      style={{
                        backgroundColor: accent,
                        color: template.isLightPaper ? '#FFFFFF' : '#14110B',
                      }}
                    >
                      <MessageCircle className="w-3 h-3" /> WhatsApp RSVP
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Page Footer Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {pageLabels.map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setPage(idx)}
                  className="text-[9px] px-2 py-0.5 rounded-full cursor-pointer transition-colors"
                  style={{
                    backgroundColor: page === idx ? accent : 'transparent',
                    color: page === idx ? (template.isLightPaper ? '#FFF' : '#14110B') : pageMuted,
                    border: `1px solid ${page === idx ? accent : `${accent}44`}`,
                  }}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stacked Right Paper Thickness Lines */}
        <div
          className="w-2 shrink-0 my-1.5 rounded-r-sm opacity-90"
          style={{
            background:
              'repeating-linear-gradient(90deg, #E8DFCE 0px, #CFC3AE 1px, #F7F1E6 2px)',
          }}
          aria-hidden="true"
        />
      </div>

      {/* Bottom Book Turn Controls */}
      <div className="mt-3 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-medium hover:bg-white/20 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev Page
        </button>
        <div className="h-1 flex-1 mx-3 rounded-full bg-white/15 overflow-hidden">
          <div
            key={`${page}-${paused}`}
            className={`h-full w-full ${paused ? '' : 'animate-lab-progress'}`}
            style={{ backgroundColor: accent }}
          />
        </div>
        <button
          type="button"
          onClick={() => setPage((p) => (p + 1) % totalPages)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-medium hover:bg-white/20 cursor-pointer"
        >
          Flip Page <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

/* 2. HORIZONTAL AUTO-SLIDING DECK (Slides smoothly Left/Right!) */
export const HorizontalCarouselView: React.FC<InnerViewProps> = ({
  template,
  data,
  slides,
  accent,
  displayFont,
  isChristmas,
  countdown,
  readableDate,
  whatsappHref,
  active,
  paused,
}) => {
  const [idx, setIdx] = useState(0);
  const count = 4;

  useEffect(() => {
    setIdx(0);
  }, [template.id]);

  useEffect(() => {
    if (!active || paused) return;
    const t = window.setInterval(() => setIdx((i) => (i + 1) % count), 4800);
    return () => window.clearInterval(t);
  }, [active, paused]);

  const enabledEvents = data.events.filter((e) => e.enabled).slice(0, 4);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div
        className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateX(-${idx * 100}%)` }}
      >
        {[0, 1, 2, 3].map((s) => (
          <div key={s} className="relative w-full h-full shrink-0 overflow-hidden">
            <img
              src={slides[s % slides.length] || template.artwork}
              alt={`${template.name} slide ${s + 1}`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,8,14,0.48) 0%, rgba(6,8,14,0.18) 38%, rgba(6,8,14,0.9) 100%)',
              }}
            />

            <div className="relative z-10 h-full flex flex-col justify-end px-6 pb-16 text-white text-center">
              {s === 0 && (
                <div className="rounded-t-[110px] border-2 px-5 pt-10 pb-6 backdrop-blur-sm bg-black/48" style={{ borderColor: accent }}>
                  <div className="text-[10px] uppercase tracking-[0.28em]" style={{ color: accent }}>
                    {data.eventTitle}
                  </div>
                  <h2 className="text-4xl font-semibold mt-2 leading-tight" style={{ fontFamily: displayFont }}>
                    {data.brideName}
                    <span className="block italic text-xl font-normal my-0.5" style={{ color: accent }}>
                      {isChristmas ? 'presents' : 'weds'}
                    </span>
                    {data.groomName}
                  </h2>
                  {data.sections.parents && (
                    <p className="mt-2 text-[10px] text-white/80">{data.parentsNames}</p>
                  )}
                </div>
              )}

              {s === 1 && (
                <div className="rounded-xl border p-4 backdrop-blur-md bg-black/62 space-y-2.5 text-left" style={{ borderColor: `${accent}88` }}>
                  <div className="text-center text-[10px] uppercase tracking-[0.26em] font-semibold" style={{ color: accent }}>
                    Event Schedule
                  </div>
                  {enabledEvents.map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between border-b border-white/15 pb-2 last:border-b-0 last:pb-0">
                      <div>
                        <div className="text-lg font-semibold leading-tight" style={{ fontFamily: displayFont }}>
                          {ev.label}
                        </div>
                        <div className="text-[10px] text-white/75">{ev.venue}</div>
                      </div>
                      <div className="text-right font-mono text-[10px]" style={{ color: accent }}>
                        <div>{ev.time}</div>
                        <div className="text-white/70">{ev.date}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {s === 2 && (
                <div className="rounded-xl border p-5 backdrop-blur-md bg-black/68 space-y-3" style={{ borderColor: accent }}>
                  <div className="text-[10px] uppercase tracking-[0.26em]" style={{ color: accent }}>
                    Venue &amp; Countdown
                  </div>
                  <div className="text-2xl font-semibold" style={{ fontFamily: displayFont }}>
                    {data.venueName}
                  </div>
                  <div className="text-xs text-white/80">{readableDate} · {data.eventTime}</div>
                  <div className="text-[11px] text-white/75 flex items-center justify-center gap-1">
                    <MapPin className="w-3 h-3" style={{ color: accent }} />
                    <span>{data.venueAddress}</span>
                  </div>
                  {data.sections.countdown && (
                    <CountdownMini countdown={countdown} accent={accent} surface="rgba(255,255,255,0.08)" />
                  )}
                </div>
              )}

              {s === 3 && (
                <div className="space-y-4">
                  <p className="text-xl italic leading-relaxed drop-shadow" style={{ fontFamily: displayFont }}>
                    “{data.message}”
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {data.sections.mapButton && data.googleMapsUrl && (
                      <a
                        href={data.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-white/60 bg-black/50 text-white"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Maps
                      </a>
                    )}
                    {data.sections.rsvp && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#14110B]"
                        style={{ backgroundColor: accent }}
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> RSVP on WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Left / Right Slide Arrows */}
      <button
        type="button"
        onClick={() => setIdx((i) => (i - 1 + count) % count)}
        aria-label="Previous slide"
        className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/55 border border-white/30 text-white flex items-center justify-center cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => setIdx((i) => (i + 1) % count)}
        aria-label="Next slide"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/55 border border-white/30 text-white flex items-center justify-center cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Bottom Diamond Dots */}
      <div className="absolute bottom-5 inset-x-0 z-30 flex items-center justify-center gap-3">
        {[0, 1, 2, 3].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Slide ${i + 1}`}
            className="w-2.5 h-2.5 rotate-45 border cursor-pointer transition-transform"
            style={{
              borderColor: accent,
              backgroundColor: idx === i ? accent : 'transparent',
              transform: idx === i ? 'rotate(45deg) scale(1.25)' : 'rotate(45deg)',
            }}
          />
        ))}
      </div>
    </div>
  );
};

/* 3. CINEMA AUTO-CROSSFADING PICTURE REEL (One picture arrives, dissolves away, next picture arrives!) */
export const CinemaCrossfadeView: React.FC<InnerViewProps> = ({
  template,
  data,
  slides,
  accent,
  displayFont,
  isChristmas,
  countdown,
  readableDate,
  whatsappHref,
  active,
  paused,
}) => {
  const [scene, setScene] = useState(0);
  const count = 4;

  useEffect(() => {
    setScene(0);
  }, [template.id]);

  useEffect(() => {
    if (!active || paused) return;
    const t = window.setInterval(() => setScene((s) => (s + 1) % count), 4600);
    return () => window.clearInterval(t);
  }, [active, paused]);

  const enabledEvents = data.events.filter((e) => e.enabled).slice(0, 3);
  const currentArt = slides[scene % slides.length] || template.artwork;

  return (
    <div className="relative h-full w-full overflow-hidden bg-black text-white">
      {/* Auto-Changing Crossfading Full-Bleed Pictures */}
      <img
        key={scene}
        src={currentArt}
        alt={`${template.name} scene ${scene + 1}`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover animate-cinema-cross"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.92) 100%)',
        }}
      />

      {/* Top Story Progress Bars */}
      <div className="absolute top-3 left-3 right-36 z-30 flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setScene(i)}
            aria-label={`Scene ${i + 1}`}
            className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
          >
            {i < scene && <div className="h-full w-full" style={{ backgroundColor: accent }} />}
            {i === scene && (
              <div
                key={`${scene}-${paused}`}
                className={`h-full w-full ${paused ? '' : 'animate-lab-progress'}`}
                style={{ backgroundColor: accent }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Tap Left / Right Zones for instant picture switching */}
      <div className="relative z-20 h-full flex flex-col justify-end px-6 pb-10 text-center">
        {scene === 0 && (
          <div key="c0" className="animate-video-title space-y-2">
            <div className="text-[10px] uppercase tracking-[0.32em]" style={{ color: accent }}>
              {data.eventTitle}
            </div>
            <h2 className="text-5xl font-semibold leading-[1.04] drop-shadow-lg" style={{ fontFamily: displayFont }}>
              {data.brideName}
              <span className="block italic text-2xl font-normal my-0.5" style={{ color: accent }}>
                {isChristmas ? 'presents' : '&'}
              </span>
              {data.groomName}
            </h2>
          </div>
        )}

        {scene === 1 && (
          <div key="c1" className="animate-compact-scene-fade space-y-2.5">
            <div className="text-[10px] uppercase tracking-[0.3em]" style={{ color: accent }}>
              Celebration Moments
            </div>
            {enabledEvents.map((ev) => (
              <div key={ev.id} className="border-b border-white/25 pb-2">
                <div className="text-2xl font-semibold" style={{ fontFamily: displayFont }}>
                  {ev.label}
                </div>
                <div className="text-[11px] text-white/80">
                  {ev.date} · {ev.time} · {ev.venue}
                </div>
              </div>
            ))}
          </div>
        )}

        {scene === 2 && (
          <div key="c2" className="animate-compact-scene-fade space-y-3">
            <div className="text-[10px] uppercase tracking-[0.3em]" style={{ color: accent }}>
              Mark the Date
            </div>
            <div className="text-3xl font-semibold" style={{ fontFamily: displayFont }}>
              {data.venueName}
            </div>
            <div className="text-xs text-white/85">{readableDate} · {data.eventTime}</div>
            {data.sections.countdown && (
              <CountdownMini countdown={countdown} accent={accent} surface="rgba(0,0,0,0.55)" />
            )}
          </div>
        )}

        {scene === 3 && (
          <div key="c3" className="animate-compact-scene-fade space-y-3.5">
            <p className="text-xl italic leading-relaxed" style={{ fontFamily: displayFont }}>
              “{data.message}”
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {data.sections.mapButton && data.googleMapsUrl && (
                <a
                  href={data.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-white/60 text-white bg-black/50"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Maps
                </a>
              )}
              {data.sections.rsvp && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#14110B]"
                  style={{ backgroundColor: accent }}
                >
                  <MessageCircle className="w-3.5 h-3.5" /> RSVP WhatsApp
                </a>
              )}
            </div>
          </div>
        )}

        {/* Picture Switcher Pills */}
        <div className="mt-5 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em]">
          {['01', '02', '03', '04'].map((n, i) => (
            <button
              key={n}
              type="button"
              onClick={() => setScene(i)}
              className="pb-0.5 border-b cursor-pointer"
              style={{
                borderColor: scene === i ? accent : 'transparent',
                color: scene === i ? accent : 'rgba(255,255,255,0.6)',
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 4. LIVE TYPEWRITER STATIONERY LETTER (Types message word by word in ink!) */
export const EditorialLetterView: React.FC<InnerViewProps> = ({
  template,
  data,
  slides,
  accent,
  displayFont,
  isChristmas,
  countdown,
  readableDate,
  whatsappHref,
  active,
  paused,
}) => {
  const [typedLen, setTypedLen] = useState(0);
  const fullText = data.message;

  useEffect(() => {
    setTypedLen(0);
  }, [template.id]);

  useEffect(() => {
    if (!active || paused || typedLen >= fullText.length) return;
    const t = window.setTimeout(() => setTypedLen((n) => Math.min(fullText.length, n + 2)), 30);
    return () => window.clearTimeout(t);
  }, [active, paused, typedLen, fullText.length]);

  const enabledEvents = data.events.filter((e) => e.enabled).slice(0, 3);

  return (
    <div
      className="relative h-full w-full overflow-y-auto p-5 pt-14 pb-10"
      style={{
        backgroundColor: template.palette.bg,
        color: template.palette.text,
        scrollbarWidth: 'none',
      }}
    >
      <div
        className="rounded-t-[100px] border-2 p-5 text-center space-y-4 shadow-sm"
        style={{
          borderColor: accent,
          backgroundColor: template.palette.surface,
        }}
      >
        <div className="text-[10px] uppercase tracking-[0.28em]" style={{ color: accent }}>
          {data.eventTitle}
        </div>
        <h2 className="text-4xl font-semibold leading-tight" style={{ fontFamily: displayFont }}>
          {data.brideName}
          <span className="block italic text-xl font-normal my-0.5" style={{ color: accent }}>
            {isChristmas ? 'presents' : 'and'}
          </span>
          {data.groomName}
        </h2>

        {/* Live Ink Typewriter Prose */}
        <p className="text-xs italic leading-relaxed min-h-[58px]" style={{ color: template.palette.muted }}>
          {fullText.slice(0, typedLen)}
          {typedLen < fullText.length && (
            <span
              className="inline-block w-0.5 h-3.5 align-middle ml-0.5 animate-ink-caret"
              style={{ backgroundColor: accent }}
            />
          )}
        </p>

        {/* Framed Artwork Window */}
        <div className="p-1.5 border rounded" style={{ borderColor: `${accent}66` }}>
          <img
            src={slides[0] || template.artwork}
            alt={template.name}
            referrerPolicy="no-referrer"
            className="w-full h-36 object-cover rounded-sm"
          />
        </div>

        {/* Dotted Leader Programme */}
        {data.sections.multiEvents && enabledEvents.length > 0 && (
          <div className="text-left space-y-1.5 pt-1">
            {enabledEvents.map((ev) => (
              <div key={ev.id} className="flex items-baseline gap-2 text-xs">
                <span className="font-semibold" style={{ fontFamily: displayFont }}>
                  {ev.label}
                </span>
                <span className="flex-1 border-b border-dotted" style={{ borderColor: `${accent}77` }} />
                <span className="font-mono text-[10px]" style={{ color: accent }}>
                  {ev.time}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 border-t text-xs space-y-1" style={{ borderColor: `${accent}44` }}>
          <div className="font-semibold">{readableDate} · {data.eventTime}</div>
          <div style={{ color: template.palette.muted }}>
            {data.venueName}, {data.venueAddress}
          </div>
        </div>

        {data.sections.countdown && (
          <CountdownMini countdown={countdown} accent={accent} surface={template.palette.bg} />
        )}

        {data.sections.rsvp && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold text-white"
            style={{ backgroundColor: accent }}
          >
            <MessageCircle className="w-3.5 h-3.5" /> RSVP via WhatsApp
          </a>
        )}
      </div>
    </div>
  );
};
