import React, { useRef, useState } from 'react';
import { Calendar, Clock, Flower2, MapPin } from 'lucide-react';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';
import { musicEngine } from '../../utils/musicEngine';
import {
  getLabFrameClasses,
  LabControlsBar,
  useSmoothAutoScroll,
  type LabInvitationProps,
} from './LabShared';
import nikkahPhoolonArt from '../../assets/images/lab_nikkah_phoolon_1797618013073.jpg';
import firdausYasmeenArt from '../../assets/images/sig_firdaus_yasmeen_1797615573668.jpg';
import emeraldGardenArt from '../../assets/images/valima_emerald_garden_1797507754984.jpg';

const BURST_PETALS = Array.from({ length: 12 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 12;
  return {
    id: i,
    tx: `${Math.round(Math.cos(angle) * 140)}px`,
    ty: `${Math.round(Math.sin(angle) * 140)}px`,
    color: i % 2 === 0 ? '#F9A8D4' : '#FBCFE8',
  };
});

export const GulzarENikkahScroll: React.FC<LabInvitationProps> = ({
  expanded,
  onToggleExpand,
  customData,
  startOpen = false,
}) => {
  const bride = customData?.brideName || 'Sana';
  const groom = customData?.groomName || 'Daniyal';
  const evTitle = customData?.eventTitle || 'Bismillah · Sacred Nikkah';
  const evDate = customData?.eventDate || 'Saturday, 16 May 2027';
  const evTime = customData?.eventTime || '12:30 PM';
  const venue = customData?.venueName || 'Shalimar Heritage Garden';
  const address = customData?.venueAddress || 'Mall Road Wing, Lahore';
  const msg =
    customData?.message ||
    '“And We created you in pairs.” — Surah An-Naba 78:8';

  const [phase, setPhase] = useState<'tied' | 'unrolling' | 'open'>(startOpen ? 'open' : 'tied');
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [lotusCount, setLotusCount] = useState(3);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  useSmoothAutoScroll(scrollRef, phase === 'open', paused, 30, 1600);

  const handleUntie = () => {
    if (phase !== 'tied') return;
    setPhase('unrolling');
    setBurstKey((k) => k + 1);
    if (!muted) {
      musicEngine.playUnlockFlourish('Wedding');
      musicEngine.start('wedding-rose-serenade', 0.28);
      musicEngine.setMuted(false);
    }
    window.setTimeout(() => setPhase('open'), 1350);
  };

  const handleReplay = () => {
    setPhase('tied');
    setPaused(false);
    setLotusCount(3);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    musicEngine.stop();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    musicEngine.setMuted(next);
    if (!next && phase !== 'tied' && !musicEngine.getIsPlaying()) {
      musicEngine.start('wedding-rose-serenade', 0.28);
      musicEngine.setMuted(false);
    }
  };

  const addLotus = () => {
    setLotusCount((c) => Math.min(c + 1, 9));
    setBurstKey((k) => k + 1);
    if (!muted) musicEngine.playTingBell(lotusCount, 'Wedding');
  };

  const isUnrolling = phase === 'unrolling' || phase === 'open';

  return (
    <div
      className={`relative mx-auto overflow-hidden border-2 border-[#C2A878]/70 shadow-[0_24px_70px_rgba(0,0,0,0.38)] bg-[#F2F7F3] text-[#1A3528] ${getLabFrameClasses(expanded)}`}
    >
      {/* Floating jasmine & blush petals */}
      <MelaParticleCanvas mode="engagement-jasmine" active paused={paused} burstKey={burstKey} />

      <LabControlsBar
        opened={phase === 'open'}
        paused={paused}
        muted={muted}
        expanded={expanded}
        tone="light"
        onTogglePause={() => setPaused((p) => !p)}
        onToggleMute={toggleMute}
        onReplay={handleReplay}
        onToggleExpand={onToggleExpand}
      />

      {/* OPENED: Sunlit Botanical Vine & Stepping-Stone Nikkah Scroll */}
      <div
        ref={scrollRef}
        onWheel={() => setPaused(true)}
        onTouchStart={() => setPaused(true)}
        className="relative z-10 h-full overflow-y-auto pb-16"
        style={{
          scrollbarWidth: 'none',
          background:
            'linear-gradient(180deg, #FDF2F5 0%, #F4F9F4 42%, #EAF4EC 78%, #D8EAE0 100%)',
        }}
      >
        {/* Soft Blush Arch Hero Framed by Motia Jasmine Pavilion */}
        <div className="px-5 pt-14 text-center">
          <div className="mx-auto w-[210px] h-[230px] rounded-t-full overflow-hidden border-4 border-white shadow-[0_14px_34px_rgba(26,53,40,0.18)]">
            <img
              src={nikkahPhoolonArt}
              alt="Jasmine and blush rose garden Nikkah pavilion"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="mt-5 text-[10px] uppercase tracking-[0.32em] text-[#9D4A67] font-bold">
            {evTitle}
          </div>
          <h2 className="font-display text-5xl font-semibold text-[#1A3528] mt-1 leading-tight">
            {bride} <span className="italic font-normal text-[#C26D88]">&amp;</span> {groom}
          </h2>
          <p className="mt-2 text-xs text-[#3C5A4B] italic font-display text-[15px] max-w-[270px] mx-auto">
            {msg}
          </p>
        </div>

        {/* Winding Botanical Vine Stepping-Stones */}
        <div className="relative px-6 mt-8 space-y-6">
          {/* Center vertical vine */}
          <svg
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-10 h-full opacity-45"
            viewBox="0 0 40 320"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M20 0 C5 65, 35 120, 20 180 C5 240, 35 280, 20 320"
              stroke="#4D7C5F"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </svg>

          {[
            {
              time: '12:30 PM',
              title: 'Lotus Pool Welcome',
              desc: 'Rosewater drinks & jasmine garlands',
              img: nikkahPhoolonArt,
              align: 'justify-start',
            },
            {
              time: '1:15 PM',
              title: 'Nikkah Khwani & Dua',
              desc: 'Beneath the sunlit floral pavilion arch',
              img: firdausYasmeenArt,
              align: 'justify-end',
            },
            {
              time: '2:00 PM',
              title: 'Garden Feast',
              desc: 'Celebratory afternoon lunch with family',
              img: emeraldGardenArt,
              align: 'justify-start',
            },
          ].map((step) => (
            <div key={step.title} className={`relative flex ${step.align}`}>
              <div className="w-[82%] bg-white/90 backdrop-blur-sm border border-[#B8D2C0] rounded-2xl p-3 flex items-center gap-3 shadow-sm">
                <img
                  src={step.img}
                  alt={step.title}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#FBCFE8] shrink-0"
                />
                <div>
                  <div className="font-mono text-[10px] font-bold text-[#9D4A67] tabular-nums">
                    {step.time}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#1A3528] leading-tight">
                    {step.title}
                  </h3>
                  <p className="text-[11px] text-[#4C6859]">{step.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Venue & Pastel Swatches */}
        <div className="mx-5 mt-8 rounded-2xl bg-white/85 border border-[#C2A878]/50 p-5 text-center space-y-2.5 shadow-sm">
          <div className="font-display text-2xl font-semibold text-[#1A3528]">
            {venue}
          </div>
          <div className="flex items-center justify-center gap-2 text-xs text-[#2F4F3F] font-semibold">
            <Calendar className="w-3.5 h-3.5 text-[#9D4A67]" />
            <span>{evDate}</span>
            <span>·</span>
            <Clock className="w-3.5 h-3.5 text-[#9D4A67]" />
            <span>{evTime}</span>
          </div>
          <div className="flex items-center justify-center gap-1 text-xs text-[#4C6859]">
            <MapPin className="w-3.5 h-3.5 text-[#9D4A67]" />
            <span>{address}</span>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            {[
              { name: 'Blush', hex: '#FBCFE8' },
              { name: 'Ivory', hex: '#FFFDF7' },
              { name: 'Sage', hex: '#A7C4B5' },
            ].map((sw) => (
              <div key={sw.name} className="flex items-center gap-1.5 text-[10px] text-[#3C5A4B]">
                <span
                  className="w-4 h-4 rounded-full border border-[#1A3528]/20"
                  style={{ backgroundColor: sw.hex }}
                />
                <span>{sw.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Floating Lotus Candle Pool */}
        <div className="mx-5 mt-6 rounded-2xl bg-gradient-to-b from-[#0E3F3B] to-[#082B29] p-4 text-center text-white shadow-lg">
          <div className="flex items-center justify-center gap-2 min-h-[42px] flex-wrap">
            {Array.from({ length: lotusCount }).map((_, idx) => (
              <div
                key={idx}
                className="relative flex flex-col items-center animate-lab-lotus-bob"
                style={{ animationDelay: `${idx * 0.3}s` }}
              >
                <span className="w-2 h-2 rounded-full bg-[#FEF08A] shadow-[0_0_12px_#FDE047] mb-0.5" />
                <div className="flex -space-x-1">
                  <span className="w-3.5 h-2 rounded-full bg-[#F472B6]" />
                  <span className="w-3.5 h-2 rounded-full bg-[#FBCFE8]" />
                  <span className="w-3.5 h-2 rounded-full bg-[#F472B6]" />
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addLotus}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FBCFE8] text-[#1A3528] text-[11px] font-bold uppercase tracking-[0.15em] hover:bg-white transition-colors cursor-pointer"
          >
            <Flower2 className="w-3.5 h-3.5" />
            Float a Lotus Candle ({lotusCount})
          </button>
        </div>
      </div>

      {/* CLOSED COVER: TWIN IVORY-GOLD SILK SCROLL TIED WITH BLUSH RIBBON (ZERO NAMES!) */}
      {phase !== 'open' && (
        <div className="absolute inset-0 z-40 overflow-hidden">
          {/* Top Half Scroll Panel + Gold Roller */}
          <div
            className={`lab-roller-top absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#E6F0E8] via-[#F7F1E7] to-[#EFE2CC] flex flex-col justify-end border-b border-[#C2A878] shadow-xl ${
              isUnrolling ? 'is-open' : ''
            }`}
          >
            <div className="h-5 w-full bg-gradient-to-b from-[#D4B886] via-[#FFF8E7] to-[#9E7B42] border-y border-[#8E6D3B]/60 shadow-inner" />
          </div>

          {/* Bottom Half Scroll Panel + Gold Roller */}
          <div
            className={`lab-roller-bottom absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#E6F0E8] via-[#F7F1E7] to-[#EFE2CC] flex flex-col justify-start border-t border-[#C2A878] shadow-xl ${
              isUnrolling ? 'is-open' : ''
            }`}
          >
            <div className="h-5 w-full bg-gradient-to-b from-[#9E7B42] via-[#FFF8E7] to-[#D4B886] border-y border-[#8E6D3B]/60 shadow-inner" />
          </div>

          {/* Left & Right Blush Silk Ribbons */}
          <div
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 left-0 w-1/2 h-5 bg-gradient-to-b from-[#F472B6] via-[#FBCFE8] to-[#DB2777] shadow-md z-30 ${
              isUnrolling ? 'animate-ribbon-left' : ''
            }`}
          />
          <div
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 right-0 w-1/2 h-5 bg-gradient-to-b from-[#F472B6] via-[#FBCFE8] to-[#DB2777] shadow-md z-30 ${
              isUnrolling ? 'animate-ribbon-right' : ''
            }`}
          />

          {/* Radial Rose Petal Burst on Untie */}
          {isUnrolling && (
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-40" aria-hidden="true">
              {BURST_PETALS.map((p) => (
                <span
                  key={p.id}
                  className="absolute w-4 h-3 rounded-full animate-lab-rose-burst"
                  style={
                    {
                      backgroundColor: p.color,
                      '--tx': p.tx,
                      '--ty': p.ty,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* Center Rose Bow Knot — ZERO NAMES! */}
          <button
            type="button"
            onClick={handleUntie}
            className={`absolute inset-0 z-40 flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
              isUnrolling ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#FFF1F2] via-[#FBCFE8] to-[#EC4899] border-4 border-white shadow-[0_14px_34px_rgba(219,39,119,0.35)] flex items-center justify-center animate-float-slow">
              <Flower2 className="w-10 h-10 text-[#9D174D]" />
            </div>
            <div className="mt-14 text-center">
              <p className="font-display text-2xl italic text-[#1A3528]">
                A Garden Nikkah Scroll
              </p>
              <p className="mt-2 inline-block px-4 py-1.5 rounded-full bg-[#1A3528] text-[#FAF7F2] text-[10px] font-bold uppercase tracking-[0.22em] shadow-md">
                Untie the Silk Ribbon
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
