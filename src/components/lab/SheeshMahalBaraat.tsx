import React, { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, MapPin, Sparkles } from 'lucide-react';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';
import { musicEngine } from '../../utils/musicEngine';
import { FairyLightWire, getLabFrameClasses, LabControlsBar, type LabInvitationProps } from './LabShared';
import sheeshBaraatArt from '../../assets/images/lab_sheesh_baraat_1797618011675.jpg';
import palaceCourtyardArt from '../../assets/images/mela_palace_courtyard_1797507034273.jpg';
import fireworksPalaceArt from '../../assets/images/mela_fireworks_palace_1797507035628.jpg';
import neelamShahiArt from '../../assets/images/sig_neelam_shahi_1797615597127.jpg';

const MIRROR_GRID = Array.from({ length: 12 }, (_, i) => i);

const SLIDES = [
  { id: 0, label: 'Darbar', art: sheeshBaraatArt },
  { id: 1, label: 'Baraat', art: fireworksPalaceArt },
  { id: 2, label: 'Fort Map', art: neelamShahiArt },
  { id: 3, label: 'Chadar', art: palaceCourtyardArt },
];

export const SheeshMahalBaraat: React.FC<LabInvitationProps> = ({
  expanded,
  onToggleExpand,
  customData,
  startOpen = false,
}) => {
  const bride = customData?.brideName || 'Maham';
  const groom = customData?.groomName || 'Bilal';
  const evTitle = customData?.eventTitle || 'Shahi Baraat & Fireworks';
  const evDate = customData?.eventDate || '9 May 2027';
  const evTime = customData?.eventTime || '7:30 PM';
  const venue = customData?.venueName || 'Pearl Continental Fort Lawn';
  const address = customData?.venueAddress || 'Club Road, Karachi';
  const msg =
    customData?.message ||
    'Sheesh Mahal ki chamak aur dhol-shahnai ke saath shahi Baraat mein khush aamdeed!';

  const [phase, setPhase] = useState<'doors' | 'swinging' | 'open'>(startOpen ? 'open' : 'doors');
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [petalsCount, setPetalsCount] = useState(0);

  useEffect(() => {
    if (phase !== 'open' || paused) return;
    const t = window.setInterval(() => {
      setSlide((s) => (s + 1) % SLIDES.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, [phase, paused]);

  const handleOpenDoors = () => {
    if (phase !== 'doors') return;
    setPhase('swinging');
    setBurstKey((k) => k + 1);
    if (!muted) {
      musicEngine.playUnlockFlourish('Wedding');
      musicEngine.start('wedding-velvet-strings', 0.3);
      musicEngine.setMuted(false);
    }
    window.setTimeout(() => {
      setPhase('open');
      setSlide(0);
    }, 1750);
  };

  const handleReplay = () => {
    setPhase('doors');
    setSlide(0);
    setPaused(false);
    setPetalsCount(0);
    musicEngine.stop();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    musicEngine.setMuted(next);
    if (!next && phase !== 'doors' && !musicEngine.getIsPlaying()) {
      musicEngine.start('wedding-velvet-strings', 0.3);
      musicEngine.setMuted(false);
    }
  };

  const showerPetals = () => {
    setPetalsCount((c) => c + 1);
    setBurstKey((k) => k + 1);
    if (!muted) musicEngine.playTingBell(petalsCount, 'Wedding');
  };

  const doorsSwung = phase === 'swinging' || phase === 'open';

  return (
    <div
      className={`relative mx-auto overflow-hidden border-2 border-[#E11D48]/60 shadow-[0_24px_70px_rgba(0,0,0,0.55)] bg-[#0A1D2E] text-white ${getLabFrameClasses(expanded)}`}
    >
      {/* Live Fireworks & Rose Shower Canvas */}
      <MelaParticleCanvas mode="starry-fireworks" active paused={paused} burstKey={burstKey} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <FairyLightWire color="#FDE047" />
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

      {/* OPENED: Horizontal Sliding Royal Story Deck (NOT a vertical scroll!) */}
      <div className="relative h-full w-full overflow-hidden">
        <div
          className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${slide * 100}%)` }}
        >
          {SLIDES.map((s) => (
            <div key={s.id} className="relative w-full h-full shrink-0 overflow-hidden">
              <img
                src={s.art}
                alt={s.label}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(10,20,34,0.55) 0%, rgba(10,20,34,0.22) 45%, rgba(10,20,34,0.92) 100%)',
                }}
              />

              {/* Slide 0: Mughal Jharokha Proclamation */}
              {s.id === 0 && (
                <div className="relative z-20 h-full flex flex-col items-center justify-end pb-20 px-6 text-center">
                  <div className="w-full max-w-[300px] border-2 border-[#FDE047]/80 rounded-t-full pt-12 pb-6 px-5 bg-[#0B2235]/65 backdrop-blur-sm shadow-2xl">
                    <div className="text-[10px] uppercase tracking-[0.3em] text-[#FDE047] font-bold">
                      {evTitle}
                    </div>
                    <h2 className="font-display text-5xl font-semibold mt-2 leading-none">
                      {bride}
                    </h2>
                    <div className="font-display italic text-xl text-[#FB7185] my-1">weds</div>
                    <h2 className="font-display text-5xl font-semibold leading-none">
                      {groom}
                    </h2>
                    <p className="mt-3 text-xs text-white/85">
                      {msg}
                    </p>
                  </div>
                </div>
              )}

              {/* Slide 1: Baraat Procession Highlights */}
              {s.id === 1 && (
                <div className="relative z-20 h-full flex flex-col justify-end pb-20 px-6">
                  <div className="text-center mb-4">
                    <span className="text-[10px] uppercase tracking-[0.3em] text-[#FDE047] font-bold">
                      Royal Procession Schedule
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { t: '7:30 PM', h: 'Baraat Arrival', d: 'Lantern procession, dhol & rose garlands' },
                      { t: '8:15 PM', h: 'Milni & Phoolon ki Chadar', d: 'Crimson rose arch & fireworks show' },
                      { t: '9:30 PM', h: 'Rukhsati & Royal Feast', d: 'Dinner by the candlelit reflection pool' },
                    ].map((row) => (
                      <div
                        key={row.t}
                        className="flex items-center gap-3.5 rounded-lg bg-[#081928]/82 border border-[#FDE047]/55 px-4 py-3 backdrop-blur-md"
                      >
                        <div className="font-mono text-xs font-bold text-[#FDE047] tabular-nums w-16 shrink-0">
                          {row.t}
                        </div>
                        <div>
                          <div className="font-display text-xl font-semibold leading-tight">{row.h}</div>
                          <div className="text-[11px] text-white/80">{row.d}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Slide 2: Royal Fort Venue & Jewel Palette */}
              {s.id === 2 && (
                <div className="relative z-20 h-full flex flex-col justify-end pb-20 px-6 text-center">
                  <div className="rounded-xl bg-[#091C2C]/86 border-2 border-[#FDE047]/70 p-5 backdrop-blur-md space-y-3 shadow-2xl">
                    <div className="text-[10px] uppercase tracking-[0.28em] text-[#FB7185] font-bold">
                      Venue · {evDate}
                    </div>
                    <h3 className="font-display text-3xl font-semibold">
                      {venue}
                    </h3>
                    <div className="flex items-center justify-center gap-2 text-xs text-white/85">
                      <Calendar className="w-3.5 h-3.5 text-[#FDE047]" />
                      <span>{evDate}</span>
                      <span>·</span>
                      <Clock className="w-3.5 h-3.5 text-[#FDE047]" />
                      <span>{evTime}</span>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-white/80">
                      <MapPin className="w-3.5 h-3.5 text-[#FDE047]" />
                      <span>{address}</span>
                    </div>
                    <div className="pt-2 flex items-center justify-center gap-2.5">
                      {[
                        { c: '#E11D48', n: 'Crimson' },
                        { c: '#0F4C81', n: 'Royal Blue' },
                        { c: '#047857', n: 'Emerald' },
                        { c: '#FDE047', n: 'Gold' },
                      ].map((j) => (
                        <div key={j.n} className="flex flex-col items-center gap-1">
                          <span
                            className="w-6 h-6 rounded-sm rotate-45 border border-white/60 block"
                            style={{ backgroundColor: j.c }}
                          />
                          <span className="text-[9px] text-white/80 mt-0.5">{j.n}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Slide 3: Interactive Phoolon ki Chadar Shower */}
              {s.id === 3 && (
                <div className="relative z-20 h-full flex flex-col items-center justify-end pb-24 px-6 text-center">
                  <p className="font-display text-2xl italic text-[#FEF08A] leading-relaxed drop-shadow">
                    “Aap ki tashreef-aawari se hamari Baraat ki raunaq dugni hogi.”
                  </p>
                  <p className="mt-2 text-[11px] uppercase tracking-[0.26em] text-white/80">
                    Families of {bride} &amp; {groom}
                  </p>
                  <button
                    type="button"
                    onClick={showerPetals}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E11D48] text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#BE123C] shadow-[0_0_25px_rgba(225,29,72,0.65)] cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Fireworks &amp; Rose Shower ({petalsCount})
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Deck Prev / Next Arrows & Diamond Dots */}
        {phase === 'open' && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setSlide((s) => (s - 1 + SLIDES.length) % SLIDES.length)}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full bg-black/50 border border-[#FDE047]/50 flex items-center justify-center hover:bg-black/80 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-[#FDE047]" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setSlide((s) => (s + 1) % SLIDES.length)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full bg-black/50 border border-[#FDE047]/50 flex items-center justify-center hover:bg-black/80 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 text-[#FDE047]" />
            </button>

            <div className="absolute bottom-5 inset-x-0 z-40 flex items-center justify-center gap-3">
              {SLIDES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlide(s.id)}
                  aria-label={`Slide ${s.label}`}
                  className={`w-2.5 h-2.5 rotate-45 border border-[#FDE047] transition-all cursor-pointer ${
                    slide === s.id ? 'bg-[#FDE047] scale-125' : 'bg-transparent opacity-60'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* CLOSED COVER: 3D CARVED MIRROR-MOSAIC PALACE DOORS (ZERO NAMES!) */}
      {phase !== 'open' && (
        <div className="absolute inset-0 z-40 door-stage-perspective overflow-hidden">
          {/* Blinding Center Seam of Light */}
          {doorsSwung && (
            <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 bg-gradient-to-b from-white via-[#FDE047] to-[#FB7185] z-30 animate-seam-beam" />
          )}

          {/* Left Carved Mirror Door */}
          <div
            className={`door-3d-left absolute top-0 bottom-0 left-0 w-1/2 border-r-2 border-[#FDE047] bg-gradient-to-br from-[#4A0D1C] via-[#7F1D1D] to-[#2A0710] z-20 p-3 flex flex-col justify-between ${
              doorsSwung ? 'is-open' : ''
            }`}
          >
            <div className="grid grid-cols-2 grid-rows-6 gap-1.5 h-full opacity-90">
              {MIRROR_GRID.map((i) => (
                <div
                  key={i}
                  className="border border-[#FDE047]/55 bg-gradient-to-tr from-[#0B2942]/70 via-[#E2E8F0]/15 to-[#FDE047]/20 rounded-sm"
                />
              ))}
            </div>
            {/* Brass Ring Knocker */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-4 border-[#FDE047] shadow-[0_0_20px_rgba(253,224,71,0.55)] bg-[#3B0A16]" />
          </div>

          {/* Right Carved Mirror Door */}
          <div
            className={`door-3d-right absolute top-0 bottom-0 right-0 w-1/2 border-l-2 border-[#FDE047] bg-gradient-to-bl from-[#4A0D1C] via-[#7F1D1D] to-[#2A0710] z-20 p-3 flex flex-col justify-between ${
              doorsSwung ? 'is-open' : ''
            }`}
          >
            <div className="grid grid-cols-2 grid-rows-6 gap-1.5 h-full opacity-90">
              {MIRROR_GRID.map((i) => (
                <div
                  key={i}
                  className="border border-[#FDE047]/55 bg-gradient-to-tl from-[#0B2942]/70 via-[#E2E8F0]/15 to-[#FDE047]/20 rounded-sm"
                />
              ))}
            </div>
            {/* Brass Ring Knocker */}
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-4 border-[#FDE047] shadow-[0_0_20px_rgba(253,224,71,0.55)] bg-[#3B0A16]" />
          </div>

          {/* Crimson Rose & Jasmine Garland draped across top */}
          <div className="pointer-events-none absolute top-0 inset-x-0 z-30 flex justify-center gap-1 pt-1" aria-hidden="true">
            {Array.from({ length: 13 }).map((_, i) => (
              <span
                key={i}
                className="w-6 h-6 rounded-full shadow-md border border-white/40"
                style={{
                  backgroundColor: i % 2 === 0 ? '#E11D48' : '#FFF7ED',
                  marginTop: Math.abs(i - 6) * 1.6,
                }}
              />
            ))}
          </div>

          {/* Center Tap Trigger — NO NAMES! */}
          <button
            type="button"
            onClick={handleOpenDoors}
            className={`absolute inset-0 z-40 flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
              doorsSwung ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <div className="rounded-xl bg-black/55 backdrop-blur-md border border-[#FDE047]/80 px-6 py-4 text-center shadow-2xl">
              <div className="text-[10px] uppercase tracking-[0.34em] text-[#FDE047] font-bold">
                Royal Fort Darbar
              </div>
              <p className="font-display text-2xl italic text-white mt-1">
                Shahi Baraat Ka Darwaza
              </p>
              <div className="mt-3 inline-block px-4 py-1.5 rounded-full bg-[#FDE047] text-[#3B0A16] text-[10px] font-bold uppercase tracking-[0.22em]">
                Touch the Doors to Enter
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
