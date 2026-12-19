import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Flame, MapPin, Star } from 'lucide-react';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';
import { musicEngine } from '../../utils/musicEngine';
import { FairyLightWire, getLabFrameClasses, LabControlsBar, type LabInvitationProps } from './LabShared';
import chandFireworksArt from '../../assets/images/lab_chand_fireworks_1797618011290.jpg';
import fireworksPalaceArt from '../../assets/images/mela_fireworks_palace_1797507035628.jpg';
import lanternPavilionArt from '../../assets/images/mela_lantern_pavilion_1797507035069.jpg';
import walimaChandeliersArt from '../../assets/images/lab_walima_chandeliers_1797618013375.jpg';

const SCENES = [
  { id: 0, label: 'Night Sky', art: chandFireworksArt },
  { id: 1, label: 'Celebration', art: fireworksPalaceArt },
  { id: 2, label: 'Venue Pass', art: walimaChandeliersArt },
  { id: 3, label: 'Send Dua', art: lanternPavilionArt },
];

export const ChandTaronMehfil: React.FC<LabInvitationProps> = ({
  expanded,
  onToggleExpand,
  customData,
  startOpen = false,
}) => {
  const bride = customData?.brideName || 'Areeba';
  const groom = customData?.groomName || 'Saad';
  const evTitle = customData?.eventTitle || 'Grand Walima Evening';
  const evDate = customData?.eventDate || '18 April 2027';
  const evTime = customData?.eventTime || '8:00 PM Onwards';
  const venue = customData?.venueName || 'Serena Hotel — Garden Lawn';
  const address = customData?.venueAddress || 'Sector G-5/1, Islamabad';
  const msg =
    customData?.message ||
    'Aasman pe chamakte sitaron aur aatishbazi ki roshni mein aap ko dil se khush aamdeed.';

  const [phase, setPhase] = useState<'sealed' | 'launching' | 'open'>(startOpen ? 'open' : 'sealed');
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [wishLanterns, setWishLanterns] = useState<number[]>([]);

  useEffect(() => {
    if (phase !== 'open' || paused) return;
    const t = window.setInterval(() => {
      setScene((prev) => (prev + 1) % SCENES.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, [phase, paused]);

  const handleReleaseLantern = () => {
    if (phase !== 'sealed') return;
    setPhase('launching');
    setBurstKey((k) => k + 1);
    if (!muted) {
      musicEngine.playUnlockFlourish('Wedding');
      musicEngine.start('wedding-sitar-harp', 0.28);
      musicEngine.setMuted(false);
    }
    window.setTimeout(() => {
      setBurstKey((k) => k + 1);
      setPhase('open');
      setScene(0);
    }, 1500);
  };

  const handleReplay = () => {
    setPhase('sealed');
    setScene(0);
    setPaused(false);
    setWishLanterns([]);
    musicEngine.stop();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    musicEngine.setMuted(next);
    if (!next && phase !== 'sealed' && !musicEngine.getIsPlaying()) {
      musicEngine.start('wedding-sitar-harp', 0.28);
      musicEngine.setMuted(false);
    }
  };

  const sendWishLantern = () => {
    const id = Date.now() + Math.floor(Math.random() * 999);
    setWishLanterns((prev) => [...prev.slice(-6), id]);
    setBurstKey((k) => k + 1);
    if (!muted) musicEngine.playTingBell(wishLanterns.length, 'Wedding');
  };

  const activeArt = phase === 'open' ? SCENES[scene].art : chandFireworksArt;

  return (
    <div
      className={`relative mx-auto overflow-hidden border border-[#F5D07B]/50 shadow-[0_24px_70px_rgba(0,0,0,0.55)] bg-[#060E20] text-white ${getLabFrameClasses(expanded)}`}
    >
      {/* Full-bleed cross-fading night garden & fireworks cinema */}
      <img
        src={activeArt}
        alt="Starlit garden wedding celebration with fireworks and chandeliers"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-[1100ms] animate-ken-burns ${
          paused ? 'animate-ken-burns-paused' : ''
        } ${phase === 'sealed' ? 'brightness-[0.72] scale-105' : 'brightness-[0.82]'}`}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(4,9,24,0.72) 0%, rgba(6,14,32,0.28) 42%, rgba(4,9,24,0.88) 100%)',
        }}
      />

      {/* Live Fireworks Canvas */}
      <MelaParticleCanvas mode="starry-fireworks" active paused={paused} burstKey={burstKey} />

      {/* Top Fairy Lights */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <FairyLightWire color="#FDE68A" />
      </div>

      <LabControlsBar
        opened={phase === 'open'}
        paused={paused}
        muted={muted}
        expanded={expanded}
        onTogglePause={() => setPaused((p) => !p)}
        onToggleMute={toggleMute}
        onReplay={handleReplay}
        onToggleExpand={onToggleExpand}
      />

      {/* INTERACTIVE WISH LANTERNS */}
      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
        {wishLanterns.map((id, i) => (
          <div
            key={id}
            className="absolute bottom-14 animate-lab-wish-lantern"
            style={{ left: `${18 + ((i * 21) % 64)}%` }}
          >
            <div className="w-8 h-10 rounded-t-full rounded-b-md bg-gradient-to-b from-[#FEF08A] via-[#FB923C] to-[#EA580C] shadow-[0_0_24px_rgba(253,224,71,0.85)] opacity-90 flex items-end justify-center pb-1">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
          </div>
        ))}
      </div>

      {/* CLOSED COVER: NO COUPLE NAMES! Floating glowing sky-lantern release */}
      {phase !== 'open' && (
        <button
          type="button"
          onClick={handleReleaseLantern}
          className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 cursor-pointer focus-visible:outline-none"
        >
          {/* Floating Golden Sky Lantern SVG */}
          <div className={phase === 'launching' ? 'animate-lab-lantern-soar' : 'animate-float-slow'}>
            <div className="relative flex flex-col items-center">
              <div className="w-28 h-36 rounded-t-[54px] rounded-b-xl bg-gradient-to-b from-[#FFFBEB] via-[#FBBF24] to-[#C2410C] shadow-[0_0_80px_rgba(251,191,36,0.72)] border border-[#FEF08A]/80 flex flex-col items-center justify-center">
                <div className="w-14 h-14 rounded-full border border-[#7C2D12]/35 bg-[#FFFBEB]/40 flex items-center justify-center">
                  <Flame className="w-7 h-7 text-[#9A3412] animate-candle-flicker" />
                </div>
                <span className="mt-1.5 text-[10px] tracking-[0.26em] uppercase font-bold text-[#7C2D12]">
                  Fanoos
                </span>
              </div>
              <div className="w-16 h-2.5 bg-[#78350F] rounded-b-md shadow-inner" />
              <div className="w-px h-10 bg-gradient-to-b from-[#FDE68A] to-transparent" />
              <div className="w-2 h-2 rounded-full bg-[#FDE047] shadow-[0_0_12px_#FDE047]" />
            </div>
          </div>

          <div
            className={`mt-10 text-center transition-opacity duration-500 ${
              phase === 'launching' ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <p className="font-display text-2xl italic text-[#FEF3C7] drop-shadow">
              Ek raat, sitaron aur aatishbazi ke naam
            </p>
            <p className="mt-2 text-[11px] uppercase tracking-[0.28em] text-[#F5D07B] font-semibold">
              Tap the Lantern to Release
            </p>
          </div>
        </button>
      )}

      {/* OPENED: 4-Scene Full-Bleed Cinema Reel with Vertical Star Constellation Nav */}
      {phase === 'open' && (
        <div className="relative z-30 h-full flex flex-col">
          {/* Thin Cinema Story Progress Bar */}
          <div className="absolute top-3 left-3 right-36 flex gap-1.5 z-50">
            {SCENES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Jump to ${s.label}`}
                onClick={() => setScene(s.id)}
                className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
              >
                {s.id < scene && <div className="h-full w-full bg-[#F5D07B]" />}
                {s.id === scene && (
                  <div
                    key={`${scene}-${paused}`}
                    className={`h-full w-full bg-[#F5D07B] ${
                      paused ? '' : 'animate-lab-progress'
                    }`}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Left Constellation Star Dots */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-3">
            {SCENES.map((s, idx) => (
              <React.Fragment key={s.id}>
                <button
                  type="button"
                  onClick={() => setScene(s.id)}
                  title={s.label}
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                    scene === s.id ? 'scale-125' : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  <Star
                    className="w-3.5 h-3.5"
                    fill={scene === s.id ? '#F5D07B' : 'transparent'}
                    color="#F5D07B"
                  />
                </button>
                {idx < SCENES.length - 1 && (
                  <span className="w-px h-6 bg-[#F5D07B]/40" aria-hidden="true" />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Active Cinema Scene */}
          <div className="flex-1 flex flex-col justify-end px-12 pb-12 pt-16">
            {scene === 0 && (
              <div key="s0" className="text-center animate-video-title">
                <div className="mx-auto w-20 h-20 rounded-full border border-[#F5D07B]/70 flex items-center justify-center mb-4 bg-[#060E20]/40 backdrop-blur-sm">
                  <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
                    <path
                      d="M30 8C20.5 10 14 18.2 14 27.5c0 5.4 2.2 10.2 5.8 13.5C11.4 39.2 6 31.6 6 22.8 6 12.6 14.3 4.5 24.4 4.5c2 0 3.9.4 5.6 1Z"
                      fill="#F5D07B"
                    />
                    <circle cx="34" cy="18" r="2" fill="#FEF08A" />
                    <circle cx="39" cy="27" r="1.4" fill="#FEF08A" />
                  </svg>
                </div>
                <p className="text-[10px] uppercase tracking-[0.32em] text-[#F5D07B]">
                  {evTitle}
                </p>
                <h2 className="font-display text-5xl font-semibold mt-2 leading-[1.05] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
                  {bride}
                  <span className="block italic text-2xl font-normal text-[#F5D07B] my-0.5">&amp;</span>
                  {groom}
                </h2>
                <p className="mt-3 text-xs text-[#E2E8F0] leading-relaxed max-w-[260px] mx-auto">
                  {msg}
                </p>
              </div>
            )}

            {scene === 1 && (
              <div key="s1" className="space-y-4 animate-compact-scene-fade">
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#F5D07B] text-center">
                  Order of Celebration
                </p>
                {[
                  { time: '7:30 PM', title: 'Floral Arch Welcome', sub: 'Lantern-lit pathway & tea' },
                  { time: '8:15 PM', title: 'Grand Fireworks Entry', sub: 'Gold shower & rose petals' },
                  { time: '9:00 PM', title: 'Starlit Walima Dinner', sub: 'Under garden chandeliers' },
                ].map((row) => (
                  <div
                    key={row.time}
                    className="flex items-baseline gap-4 border-b border-[#F5D07B]/30 pb-3"
                  >
                    <span className="font-mono text-xs text-[#F5D07B] tabular-nums shrink-0">
                      {row.time}
                    </span>
                    <div>
                      <div className="font-display text-2xl leading-none text-white">{row.title}</div>
                      <div className="text-[11px] text-white/75 mt-1">{row.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {scene === 2 && (
              <div
                key="s2"
                className="animate-compact-scene-fade bg-[#081329]/82 backdrop-blur-md border border-[#F5D07B]/60 rounded-xl overflow-hidden shadow-2xl"
              >
                <div className="px-5 py-4 border-b border-dashed border-[#F5D07B]/45">
                  <div className="text-[10px] uppercase tracking-[0.28em] text-[#F5D07B]">
                    Royal Entry Pass
                  </div>
                  <div className="font-display text-2xl font-semibold mt-1">
                    {venue}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-white/80">
                    <MapPin className="w-3.5 h-3.5 text-[#F5D07B]" />
                    <span>{address}</span>
                  </div>
                </div>
                <div className="px-5 py-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-[#F5D07B]" />
                      <span>{evDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-white/80 mt-1">
                      <Clock className="w-3.5 h-3.5 text-[#F5D07B]" />
                      <span>{evTime}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5" title="Dress Palette: Ivory, Sapphire, Gold">
                    {['#FAF7F2', '#1E3A8A', '#F5D07B'].map((sw) => (
                      <span
                        key={sw}
                        className="w-5 h-5 rounded-full border border-white/60"
                        style={{ backgroundColor: sw }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {scene === 3 && (
              <div key="s3" className="text-center animate-compact-scene-fade">
                <p className="font-display text-2xl italic text-[#FEF3C7] leading-relaxed">
                  “Har khushi mein aap ki duaa aur shirkat ka intezar rahega.”
                </p>
                <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-[#F5D07B]">
                  Families of {bride} &amp; {groom}
                </p>
                <button
                  type="button"
                  onClick={sendWishLantern}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5D07B] text-[#0B1426] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#FDE68A] transition-colors cursor-pointer shadow-[0_0_25px_rgba(245,208,123,0.45)]"
                >
                  <Flame className="w-3.5 h-3.5" />
                  Release a Dua Lantern ({wishLanterns.length})
                </button>
              </div>
            )}

            {/* Bottom Scene Label Switcher */}
            <div className="mt-6 flex items-center justify-center gap-4 text-[10px] uppercase tracking-[0.2em] text-white/65">
              {SCENES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScene(s.id)}
                  className={`pb-0.5 border-b transition-colors cursor-pointer whitespace-nowrap ${
                    scene === s.id
                      ? 'border-[#F5D07B] text-[#F5D07B] font-semibold'
                      : 'border-transparent hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
