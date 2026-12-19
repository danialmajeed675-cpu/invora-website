import React, { useRef, useState } from 'react';
import { Calendar, Clock, MapPin, Music } from 'lucide-react';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';
import { musicEngine } from '../../utils/musicEngine';
import {
  FairyLightWire,
  getLabFrameClasses,
  LabControlsBar,
  useSmoothAutoScroll,
  type LabInvitationProps,
} from './LabShared';
import mehndiJashnArt from '../../assets/images/lab_mehndi_jashn_1797618010931.jpg';
import melaMehndiArt from '../../assets/images/mela_mehndi_courtyard_1797507034695.jpg';
import marigoldArt from '../../assets/images/mehndi_marigold_festive_1797476118597.jpg';
import fireworksArt from '../../assets/images/mela_fireworks_palace_1797507035628.jpg';

const DRESS_SWATCHES = [
  { name: 'Sarson Gold', hex: '#FACC15' },
  { name: 'Rani Pink', hex: '#DB2777' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Marigold', hex: '#EA580C' },
];

export const RangEMehndiHaveli: React.FC<LabInvitationProps> = ({
  expanded,
  onToggleExpand,
  customData,
  startOpen = false,
}) => {
  const bride = customData?.brideName || 'Zainab';
  const groom = customData?.groomName || 'Hamza';
  const evTitle = customData?.eventTitle || 'Jashn-e-Rasm-e-Heena';
  const evDate = customData?.eventDate || '24 April 2027';
  const evTime = customData?.eventTime || '8:00 PM';
  const venue = customData?.venueName || 'Barood Khana Haveli';
  const address = customData?.venueAddress || 'Gulberg III, Lahore';
  const msg =
    customData?.message ||
    'Dhol ki thaap, gende ke phool aur roshni se bhara aangan — Mehndi ki raat yaadgar banayein!';

  const [phase, setPhase] = useState<'curtains' | 'opening' | 'open'>(startOpen ? 'open' : 'curtains');
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [dholBeats, setDholBeats] = useState(0);
  const [beating, setBeating] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  useSmoothAutoScroll(scrollRef, phase === 'open', paused, 32, 1600);

  const triggerDhol = () => {
    setBeating(true);
    setBurstKey((k) => k + 1);
    setDholBeats((c) => c + 1);
    if (!muted) musicEngine.playTingBell(dholBeats, 'Mehndi');
    window.setTimeout(() => setBeating(false), 450);
  };

  const handleOpen = () => {
    if (phase !== 'curtains') return;
    setPhase('opening');
    setBeating(true);
    setBurstKey((k) => k + 1);
    if (!muted) {
      musicEngine.playUnlockFlourish('Mehndi');
      musicEngine.start('mehndi-genda-dholki', 0.3);
      musicEngine.setMuted(false);
    }
    window.setTimeout(() => {
      setBeating(false);
      setPhase('open');
    }, 1350);
  };

  const handleReplay = () => {
    setPhase('curtains');
    setPaused(false);
    setDholBeats(0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    musicEngine.stop();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    musicEngine.setMuted(next);
    if (!next && phase !== 'curtains' && !musicEngine.getIsPlaying()) {
      musicEngine.start('mehndi-genda-dholki', 0.3);
      musicEngine.setMuted(false);
    }
  };

  const curtainsOpen = phase === 'opening' || phase === 'open';

  return (
    <div
      className={`relative mx-auto overflow-hidden border-2 border-[#D97706]/60 shadow-[0_24px_70px_rgba(0,0,0,0.4)] bg-[#FFF8E7] text-[#3B1906] ${getLabFrameClasses(expanded)}`}
    >
      {/* Subtle Live Marigold Showers behind and over courtyard */}
      <MelaParticleCanvas mode="mehndi-marigold" active paused={paused} burstKey={burstKey} />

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

      {/* OPENED: Bright Saffron & Ivory Scrapbook Haveli Scroll (Totally opposite of dark overlays!) */}
      <div
        ref={scrollRef}
        onWheel={() => setPaused(true)}
        onTouchStart={() => setPaused(true)}
        className="relative z-10 h-full overflow-y-auto pb-16"
        style={{ scrollbarWidth: 'none' }}
      >
        {/* Top Marigold Courtyard Hero Window */}
        <div className="relative h-64 overflow-hidden">
          <img
            src={mehndiJashnArt}
            alt="Marigold decorated mehndi haveli courtyard with dhol and guests"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#FFF8E7]" />
          <div className="absolute inset-x-0 top-0">
            <FairyLightWire color="#FDE047" />
          </div>
          {/* Hanging Scalloped Jhoola Banner */}
          <div className="absolute bottom-2 inset-x-6 text-center">
            <span className="inline-block px-4 py-1 bg-[#B45309] text-[#FEF3C7] text-[10px] font-bold uppercase tracking-[0.26em] rounded-full shadow-md">
              {evTitle}
            </span>
          </div>
        </div>

        {/* Name Reveal — Warm Turmeric Paper & Marigold Rosettes */}
        <div className="px-6 pt-3 pb-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2" aria-hidden="true">
            {['#EA580C', '#FACC15', '#DB2777', '#FACC15', '#EA580C'].map((c, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 rounded-full inline-block shadow-sm"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <h2 className="font-display text-5xl font-bold text-[#7C2D12] leading-tight">
            {bride} <span className="text-[#EA580C] italic font-normal">&amp;</span> {groom}
          </h2>
          <p className="mt-2 text-xs text-[#6B3410] leading-relaxed max-w-[290px] mx-auto">
            {msg}
          </p>
        </div>

        {/* Tilted Scrapbook Polaroid Trail */}
        <div className="px-5 space-y-5">
          {[
            {
              title: 'Rasm-e-Heena',
              time: '8:00 PM',
              desc: 'Henna platters, marigold swing & folk singing',
              img: marigoldArt,
              rotate: '-rotate-2',
              tape: '#F97316',
            },
            {
              title: 'Dholki & Dance Floor',
              time: '9:15 PM',
              desc: 'Live dhol beats, bhangra & courtyard lights',
              img: melaMehndiArt,
              rotate: 'rotate-2',
              tape: '#DB2777',
            },
            {
              title: 'Aatishbazi & Chai Dastarkhwan',
              time: '10:30 PM',
              desc: 'Garam jalebi, gol gappay & night sky fireworks',
              img: fireworksArt,
              rotate: '-rotate-1',
              tape: '#059669',
            },
          ].map((item) => (
            <div
              key={item.title}
              className={`relative bg-white p-2.5 pb-4 rounded-lg shadow-[0_10px_28px_rgba(124,45,18,0.16)] border border-[#F3D5A5] transform transition-transform hover:rotate-0 ${item.rotate}`}
            >
              <div
                className="w-14 h-3 mx-auto -mt-4 mb-2 rounded-sm opacity-80 shadow-sm"
                style={{ backgroundColor: item.tape }}
                aria-hidden="true"
              />
              <div className="h-32 overflow-hidden rounded">
                <img
                  src={item.img}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-2.5 px-1 flex items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-bold text-[#7C2D12]">{item.title}</h3>
                <span className="font-mono text-[11px] font-semibold text-[#B45309] tabular-nums shrink-0">
                  {item.time}
                </span>
              </div>
              <p className="px-1 text-[11px] text-[#78350F]">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Venue & Festive Dress Color Swatches */}
        <div className="mt-7 mx-5 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/60 p-5 text-center space-y-3">
          <div className="text-[10px] uppercase tracking-[0.24em] font-bold text-[#B45309]">
            Haveli Venue &amp; Dress Colours
          </div>
          <div className="font-display text-2xl font-bold text-[#7C2D12]">
            {venue}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#78350F]">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#EA580C]" /> {evDate}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#EA580C]" /> {evTime}
            </span>
          </div>
          <div className="text-[11px] text-[#78350F] flex items-center justify-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#EA580C]" /> {address}
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            {DRESS_SWATCHES.map((sw) => (
              <div key={sw.name} className="flex flex-col items-center gap-1">
                <span
                  className="w-7 h-7 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: sw.hex }}
                />
                <span className="text-[9px] font-semibold text-[#7C2D12]">{sw.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Dhol Beat Button */}
        <div className="mt-6 text-center px-5">
          <button
            type="button"
            onClick={triggerDhol}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EA580C] text-white text-xs font-bold uppercase tracking-[0.16em] shadow-lg hover:bg-[#C2410C] transition-colors cursor-pointer"
          >
            <Music className="w-3.5 h-3.5" />
            Beat the Dhol for Marigolds ({dholBeats})
          </button>
        </div>
      </div>

      {/* CLOSED COVER: DUAL MARIGOLD & VELVET CURTAINS + BRASS DHOL (ZERO NAMES!) */}
      {phase !== 'open' && (
        <div className="absolute inset-0 z-40 overflow-hidden">
          {/* Top Heavy Brass Curtain Rod + Marigold Garland */}
          <div className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#92400E] via-[#F59E0B] to-[#78350F] z-30 shadow-md" />
          <div className="absolute inset-x-0 top-3 z-30 flex justify-around pointer-events-none" aria-hidden="true">
            {Array.from({ length: 11 }).map((_, idx) => (
              <span
                key={idx}
                className="w-7 h-7 rounded-full -mt-1 shadow-md border border-[#FEF08A]/50"
                style={{
                  backgroundColor: idx % 3 === 0 ? '#EA580C' : idx % 3 === 1 ? '#FACC15' : '#DB2777',
                }}
              />
            ))}
          </div>

          {/* Left Gathering Curtain */}
          <div
            className={`lab-curtain-left absolute top-0 bottom-0 left-0 w-[51%] z-20 shadow-[10px_0_30px_rgba(0,0,0,0.45)] ${
              curtainsOpen ? 'is-open' : ''
            }`}
            style={{
              background:
                'repeating-linear-gradient(90deg, #9D174D 0px, #BE185D 14px, #831843 26px, #BE185D 38px)',
            }}
          >
            <div className="absolute inset-y-0 right-0 w-3 bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#EA580C]" />
          </div>

          {/* Right Gathering Curtain */}
          <div
            className={`lab-curtain-right absolute top-0 bottom-0 right-0 w-[51%] z-20 shadow-[-10px_0_30px_rgba(0,0,0,0.45)] ${
              curtainsOpen ? 'is-open' : ''
            }`}
            style={{
              background:
                'repeating-linear-gradient(90deg, #BE185D 0px, #831843 14px, #9D174D 26px, #BE185D 38px)',
            }}
          >
            <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#EA580C]" />
          </div>

          {/* Center Interactive Brass Dhol — NO NAMES! */}
          <button
            type="button"
            onClick={handleOpen}
            className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 cursor-pointer focus-visible:outline-none"
          >
            <div className={`relative ${beating ? 'animate-lab-dhol-beat' : 'animate-float-slow'}`}>
              {beating && (
                <div className="absolute inset-0 rounded-full border-4 border-[#FDE047] animate-lab-ripple pointer-events-none" />
              )}
              <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-[0_14px_26px_rgba(0,0,0,0.55)]">
                {/* Wooden Barrel */}
                <path
                  d="M28 24 Q90 8 152 24 L152 96 Q90 112 28 96 Z"
                  fill="url(#dholWood)"
                  stroke="#FDE047"
                  strokeWidth="2.5"
                />
                {/* Rope Zig-zag lacing */}
                <path
                  d="M36 26 L56 95 L76 22 L96 98 L116 22 L136 95 L146 26"
                  stroke="#FEF08A"
                  strokeWidth="2.6"
                  fill="none"
                  strokeLinejoin="round"
                />
                {/* Left & Right Parchment Heads */}
                <ellipse cx="28" cy="60" rx="14" ry="37" fill="#FEF3C7" stroke="#92400E" strokeWidth="3" />
                <ellipse cx="152" cy="60" rx="14" ry="37" fill="#FEF3C7" stroke="#92400E" strokeWidth="3" />
                <ellipse cx="28" cy="60" rx="7" ry="18" fill="#78350F" opacity="0.25" />
                <ellipse cx="152" cy="60" rx="7" ry="18" fill="#78350F" opacity="0.25" />
                <defs>
                  <linearGradient id="dholWood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="50%" stopColor="#B45309" />
                    <stop offset="100%" stopColor="#7C2D12" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div
              className={`mt-5 text-center transition-opacity duration-300 ${
                curtainsOpen ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <div className="font-display text-3xl font-semibold text-[#FEF3C7] drop-shadow">
                Mehndi &amp; Dholki Night
              </div>
              <div className="mt-2 inline-block px-4 py-1.5 rounded-full bg-[#FACC15] text-[#7C2D12] text-[11px] font-bold uppercase tracking-[0.2em] shadow-lg">
                Beat the Dhol to Open
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
