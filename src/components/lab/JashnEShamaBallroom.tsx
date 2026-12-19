import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Check, Clock, Flame, MapPin } from 'lucide-react';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';
import { musicEngine } from '../../utils/musicEngine';
import {
  getLabFrameClasses,
  LabControlsBar,
  useSmoothAutoScroll,
  type LabInvitationProps,
} from './LabShared';
import walimaChandeliersArt from '../../assets/images/lab_walima_chandeliers_1797618013375.jpg';
import chandelierBallroomArt from '../../assets/images/mela_chandelier_ballroom_1797507035525.jpg';

const FULL_LETTER =
  'In the name of Allah, the Most Gracious, the Most Merciful. With the blessings of our elders, we joyfully invite you to celebrate the Royal Walima Reception of our beloved children. Your gracious presence and heartfelt prayers will illuminate this evening.';

export const JashnEShamaBallroom: React.FC<LabInvitationProps> = ({
  expanded,
  onToggleExpand,
  customData,
  startOpen = false,
}) => {
  const bride = customData?.brideName || 'Hira';
  const groom = customData?.groomName || 'Usman';
  const evTitle = customData?.eventTitle || 'Jashn-e-Shama · Walima';
  const evDate = customData?.eventDate || 'Saturday, 2 May 2027';
  const evTime = customData?.eventTime || '7:30 PM';
  const venue = customData?.venueName || 'Nishat Hotel';
  const address = customData?.venueAddress || 'Johar Town, Lahore';
  const letterText = customData?.message || FULL_LETTER;
  const monogramLeft = bride.charAt(0).toUpperCase();
  const monogramRight = groom.charAt(0).toUpperCase();

  const [phase, setPhase] = useState<'envelope' | 'cracking' | 'monogram' | 'open'>(
    startOpen ? 'open' : 'envelope',
  );
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [typedLen, setTypedLen] = useState(0);
  const [rsvp, setRsvp] = useState<'yes' | 'dua' | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  useSmoothAutoScroll(
    scrollRef,
    phase === 'open' && typedLen >= FULL_LETTER.length,
    paused,
    26,
    1800,
  );

  // Live handwritten typewriter ink effect once the letter emerges
  useEffect(() => {
    if (phase !== 'open' || paused) return;
    if (startOpen) {
      setTypedLen(letterText.length);
      return;
    }
    if (typedLen >= letterText.length) return;
    const t = window.setTimeout(() => {
      setTypedLen((n) => Math.min(letterText.length, n + 2));
    }, 28);
    return () => window.clearTimeout(t);
  }, [phase, paused, typedLen, letterText.length, startOpen]);

  const handleBreakSeal = () => {
    if (phase !== 'envelope') return;
    setPhase('cracking');
    setBurstKey((k) => k + 1);
    if (!muted) {
      musicEngine.playUnlockFlourish('Wedding');
      musicEngine.start('wedding-champagne-waltz', 0.28);
      musicEngine.setMuted(false);
    }
    window.setTimeout(() => setPhase('monogram'), 1050);
    window.setTimeout(() => {
      setPhase('open');
      setTypedLen(0);
    }, 2550);
  };

  const handleReplay = () => {
    setPhase('envelope');
    setPaused(false);
    setTypedLen(0);
    setRsvp(null);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    musicEngine.stop();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    musicEngine.setMuted(next);
    if (!next && phase !== 'envelope' && !musicEngine.getIsPlaying()) {
      musicEngine.start('wedding-champagne-waltz', 0.28);
      musicEngine.setMuted(false);
    }
  };

  const handleRsvp = (choice: 'yes' | 'dua') => {
    setRsvp(choice);
    setBurstKey((k) => k + 1);
    if (!muted) musicEngine.playTingBell(choice === 'yes' ? 4 : 2, 'Wedding');
  };

  return (
    <div
      className={`relative mx-auto overflow-hidden border-2 border-[#C8A45D]/70 shadow-[0_24px_70px_rgba(0,0,0,0.45)] bg-[#14261E] text-[#2C1E14] ${getLabFrameClasses(expanded)}`}
    >
      {/* Subtle golden dust & rose bokeh */}
      <MelaParticleCanvas mode="anniversary-candles" active paused={paused} burstKey={burstKey} />

      <LabControlsBar
        opened={phase === 'open'}
        paused={paused}
        muted={muted}
        expanded={expanded}
        tone={phase === 'open' ? 'light' : 'dark'}
        onTogglePause={() => setPaused((p) => !p)}
        onToggleMute={toggleMute}
        onReplay={handleReplay}
        onToggleExpand={onToggleExpand}
      />

      {/* OPENED: Warm Cotton-Paper Printed Royal Monograph Letter */}
      <div
        ref={scrollRef}
        onWheel={() => setPaused(true)}
        onTouchStart={() => setPaused(true)}
        className={`relative z-10 h-full overflow-y-auto bg-[#FBF6EC] transition-all duration-700 ${
          phase === 'open' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'
        }`}
        style={{
          scrollbarWidth: 'none',
          backgroundImage:
            'radial-gradient(circle at 20% 10%, rgba(200,164,93,0.12), transparent 45%), radial-gradient(circle at 80% 90%, rgba(20,38,30,0.06), transparent 45%)',
        }}
      >
        <div className="p-5 pb-16">
          {/* Fine double antique gold letter border */}
          <div className="border border-[#C8A45D] p-1.5 rounded-t-[110px]">
            <div className="border border-[#C8A45D]/55 rounded-t-[104px] px-5 pt-10 pb-8 text-center">
              <div className="text-[10px] uppercase tracking-[0.34em] text-[#8E6D3B] font-semibold">
                {evTitle}
              </div>

              {/* Typewritten Invitation Prose */}
              <p className="mt-4 font-display text-[17px] italic leading-relaxed text-[#4A3728] min-h-[112px]">
                {letterText.slice(0, startOpen ? letterText.length : typedLen)}
                {!startOpen && typedLen < letterText.length && (
                  <span className="inline-block w-0.5 h-4 bg-[#8E6D3B] align-middle ml-0.5 animate-ink-caret" />
                )}
              </p>

              {/* Names emerge gracefully in ink */}
              <div
                className={`mt-3 transition-all duration-1000 ${
                  startOpen || typedLen > 55 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                }`}
              >
                <div className="h-px w-16 bg-[#C8A45D] mx-auto mb-3" />
                <h2 className="font-display text-5xl font-semibold text-[#182C22] leading-[1.06]">
                  {bride}
                  <span className="block text-2xl italic font-normal text-[#B08943] my-0.5">
                    and
                  </span>
                  {groom}
                </h2>
              </div>

              {/* Oil-painting framed crystal chandelier ballroom window */}
              <div className="mt-6 p-1.5 bg-white shadow-md border border-[#E5D7BC] rounded-lg">
                <div className="h-44 overflow-hidden rounded">
                  <img
                    src={walimaChandeliersArt}
                    alt="Crystal chandelier royal walima ballroom filled with ivory roses"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-2 pb-1 text-[10px] uppercase tracking-[0.24em] text-[#8E6D3B]">
                  Crystal Ballroom · Nishat Hotel
                </div>
              </div>

              {/* Fine-Dining Dotted Leaders Reception Program */}
              <div className="mt-7 text-left space-y-3">
                <div className="text-center text-[10px] uppercase tracking-[0.28em] text-[#8E6D3B] font-bold">
                  Evening Programme
                </div>
                {[
                  { label: 'Red Carpet & Rose Wall', time: '7:30 PM' },
                  { label: 'Grand Chandelier Entry', time: '8:15 PM' },
                  { label: 'Dua-e-Khair & Royal Banquet', time: '9:00 PM' },
                ].map((item) => (
                  <div key={item.label} className="flex items-baseline gap-2 text-xs text-[#2C1E14]">
                    <span className="font-display text-base font-semibold whitespace-nowrap">
                      {item.label}
                    </span>
                    <span className="flex-1 border-b border-dotted border-[#B08943]/60" />
                    <span className="font-mono text-[11px] font-semibold text-[#8E6D3B] tabular-nums shrink-0">
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>

              {/* Date, Time & Venue block */}
              <div className="mt-7 pt-5 border-t border-[#C8A45D]/40 space-y-2 text-xs text-[#3D2B1F]">
                <div className="flex items-center justify-center gap-2 font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-[#8E6D3B]" />
                  <span>{evDate}</span>
                  <span aria-hidden="true">·</span>
                  <Clock className="w-3.5 h-3.5 text-[#8E6D3B]" />
                  <span>{evTime}</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[#5A4435]">
                  <MapPin className="w-3.5 h-3.5 text-[#8E6D3B]" />
                  <span>{venue}, {address}</span>
                </div>
              </div>

              {/* Interactive Wax-Stamped RSVP Card */}
              <div className="mt-7 bg-[#F3EAD8] border border-[#C8A45D]/50 rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-[0.26em] text-[#8E6D3B] font-bold">
                  Kindly Reply
                </div>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRsvp('yes')}
                    className={`px-3.5 py-2 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      rsvp === 'yes'
                        ? 'bg-[#14261E] text-[#FBF6EC] border-[#14261E]'
                        : 'bg-white text-[#2C1E14] border-[#C8A45D]/70 hover:bg-[#FAF3E3]'
                    }`}
                  >
                    {rsvp === 'yes' && <Check className="w-3 h-3 inline mr-1" />}
                    Joyfully Attending
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRsvp('dua')}
                    className={`px-3.5 py-2 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      rsvp === 'dua'
                        ? 'bg-[#8E6D3B] text-white border-[#8E6D3B]'
                        : 'bg-white text-[#2C1E14] border-[#C8A45D]/70 hover:bg-[#FAF3E3]'
                    }`}
                  >
                    Sending Duas
                  </button>
                </div>
                {rsvp && (
                  <p className="mt-2.5 text-[11px] italic text-[#14261E]">
                    {rsvp === 'yes'
                      ? 'JazakAllah! We look forward to welcoming you.'
                      : 'Shukriya for your warm blessings and prayers.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* INTERMEDIATE STAGE: Glowing Monogram Crest H · U right before handwriting starts */}
      {phase === 'monogram' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#FBF6EC] animate-compact-scene-fade">
          <div className="w-32 h-32 rounded-full border-2 border-[#C8A45D] flex items-center justify-center shadow-[0_0_50px_rgba(200,164,93,0.3)]">
            <span className="font-display text-5xl font-semibold text-[#14261E] tracking-wide">
              {monogramLeft}<span className="text-[#B08943] text-3xl mx-1">&amp;</span>{monogramRight}
            </span>
          </div>
          <div className="mt-5 flex items-center gap-2 text-[#8E6D3B] text-[10px] uppercase tracking-[0.34em]">
            <Flame className="w-3.5 h-3.5 animate-candle-flicker" />
            <span>Unfolding Your Invitation</span>
          </div>
        </div>
      )}

      {/* CLOSED COVER: 3D EMERALD VELVET ENVELOPE + GOLD WAX SEAL (ZERO FULL NAMES!) */}
      {(phase === 'envelope' || phase === 'cracking') && (
        <div className="absolute inset-0 z-40 envelope-perspective flex items-center justify-center overflow-hidden">
          <img
            src={chandelierBallroomArt}
            alt="Candlelit royal ballroom backdrop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover brightness-[0.35] blur-[1px]"
          />

          {/* Decorative Hanging Ivory Rose Corner Accents */}
          <svg
            className="pointer-events-none absolute top-0 left-0 w-32 h-28 z-20"
            viewBox="0 0 128 112"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="18" cy="18" r="16" fill="#FFF7ED" fillOpacity="0.92" />
            <circle cx="42" cy="12" r="12" fill="#FDE68A" fillOpacity="0.88" />
            <circle cx="14" cy="44" r="13" fill="#FFF1F2" fillOpacity="0.9" />
            <circle cx="38" cy="36" r="10" fill="#D1FAE5" fillOpacity="0.65" />
          </svg>
          <svg
            className="pointer-events-none absolute bottom-0 right-0 w-32 h-28 rotate-180 z-20"
            viewBox="0 0 128 112"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="18" cy="18" r="16" fill="#FFF7ED" fillOpacity="0.92" />
            <circle cx="42" cy="12" r="12" fill="#FDE68A" fillOpacity="0.88" />
            <circle cx="14" cy="44" r="13" fill="#FFF1F2" fillOpacity="0.9" />
            <circle cx="38" cy="36" r="10" fill="#D1FAE5" fillOpacity="0.65" />
          </svg>

          {/* 3D Velvet Pocket Envelope */}
          <div className="relative z-30 w-[86%] max-w-[330px] h-[250px] shadow-[0_30px_70px_rgba(0,0,0,0.65)]">
            {/* Back Envelope Body */}
            <div className="absolute inset-0 rounded-md bg-[#0E2219] border border-[#C8A45D]/70" />

            {/* Lower Fold Pocket */}
            <div
              className={`env-pocket-3d absolute inset-0 rounded-md overflow-hidden ${
                phase === 'cracking' ? 'is-open' : ''
              }`}
            >
              <svg viewBox="0 0 330 250" className="w-full h-full" preserveAspectRatio="none">
                <polygon points="0,250 0,30 165,140" fill="#17382A" stroke="#C8A45D" strokeWidth="1" />
                <polygon points="330,250 330,30 165,140" fill="#143225" stroke="#C8A45D" strokeWidth="1" />
                <polygon points="0,250 330,250 165,120" fill="#1B4332" stroke="#C8A45D" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Top Triangular Flap */}
            <div
              className={`env-flap-3d absolute inset-x-0 top-0 h-[155px] ${
                phase === 'cracking' ? 'is-open' : ''
              }`}
            >
              <svg viewBox="0 0 330 155" className="w-full h-full" preserveAspectRatio="none">
                <polygon
                  points="0,0 330,0 165,152"
                  fill="#1F4B38"
                  stroke="#E0C079"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Center Gold Wax Seal — Monogram Only, NO Full Names! */}
            <button
              type="button"
              onClick={handleBreakSeal}
              aria-label="Break the wax seal to open invitation"
              className={`absolute left-1/2 top-[134px] -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full flex items-center justify-center cursor-pointer z-40 transition-transform hover:scale-105 ${
                phase === 'cracking' ? 'animate-seal-break' : 'animate-video-glow'
              }`}
              style={{
                background: 'radial-gradient(circle at 35% 30%, #FDE68A, #C8A45D 55%, #7A5C26 100%)',
                boxShadow: '0 8px 28px rgba(0,0,0,0.55), inset 0 2px 6px rgba(255,255,255,0.5)',
              }}
            >
              <div className="w-16 h-16 rounded-full border border-[#5A4218]/60 flex items-center justify-center">
                <span className="font-display text-xl font-bold text-[#3D2B10]">
                  {monogramLeft}·{monogramRight}
                </span>
              </div>
            </button>
          </div>

          <div
            className={`absolute bottom-14 inset-x-0 text-center z-30 transition-opacity duration-300 ${
              phase === 'cracking' ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <p className="font-display text-xl italic text-[#FDE68A]">
              By Royal Invitation Only
            </p>
            <p className="mt-1.5 text-[10px] uppercase tracking-[0.3em] text-white/80 font-semibold">
              Tap the Gold Wax Seal
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
