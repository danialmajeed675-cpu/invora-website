import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type {
  AnimationStyle,
  ExperienceSettings,
  InvitationDetails,
  InvitationTemplate,
} from '../../types';
import { InvitationCardRenderer } from '../templates/InvitationCardRenderer';
import { musicEngine } from '../../utils/musicEngine';

interface AnimatedEnvelopeStageProps {
  template: InvitationTemplate;
  details: InvitationDetails;
  experience?: ExperienceSettings;
  showMusicControls?: boolean;
  startOpened?: boolean;
  fullPage?: boolean;
}

type EnvelopePhase = 'closed' | 'unsealing' | 'sliding' | 'opened';

const PACE_DURATIONS: Record<
  ExperienceSettings['animationPace'],
  { unsealMs: number; slideMs: number }
> = {
  brisk: { unsealMs: 850, slideMs: 1750 }, // ~2.6s total
  standard: { unsealMs: 1200, slideMs: 2600 }, // ~3.8s total
  graceful: { unsealMs: 1500, slideMs: 3200 }, // ~4.7s total
};

const PETAL_SPECS = [
  { left: '8%', delay: '0s', alt: false },
  { left: '22%', delay: '1.1s', alt: true },
  { left: '37%', delay: '0.5s', alt: false },
  { left: '53%', delay: '1.9s', alt: true },
  { left: '68%', delay: '0.8s', alt: false },
  { left: '83%', delay: '1.5s', alt: true },
  { left: '91%', delay: '2.4s', alt: false },
];

function getParticleColor(template: InvitationTemplate): string {
  switch (template.category) {
    case 'Mehndi':
      return '#E59A1A';
    case 'Birthday':
      return '#D68990';
    case 'Anniversary':
      return '#2E7054';
    case 'Engagement':
      return '#C7A05A';
    default:
      return '#D8B372';
  }
}

function getRevealClass(style: AnimationStyle): string {
  switch (style) {
    case 'royal-arch':
      return 'reveal-royal-arch';
    case 'silk-slide':
      return 'reveal-silk-slide';
    case 'velvet-bloom':
      return 'reveal-velvet-bloom';
    case 'marigold-swirl':
      return 'reveal-marigold-swirl';
    case 'peony-float':
      return 'reveal-peony-float';
    case 'starlight-shimmer':
      return 'reveal-starlight-shimmer';
    case 'petals-drift':
      return 'reveal-petals-drift';
  }
}

function PetalParticles({ color, visible }: { color: string; visible: boolean }) {
  if (!visible) return null;
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-20"
      aria-hidden="true"
    >
      {PETAL_SPECS.map((p, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          className={`absolute top-0 w-4 h-4 opacity-0 ${
            p.alt ? 'animate-petal-drift-alt' : 'animate-petal-fall'
          }`}
          style={{ left: p.left, animationDelay: p.delay }}
        >
          {idx % 2 === 0 ? (
            <path
              d="M12 2C16 6 19 11 16 17C14 21 9 21 7 17C4 11 8 6 12 2Z"
              fill={color}
              fillOpacity="0.55"
            />
          ) : (
            <circle cx="12" cy="12" r="3.2" fill="#DFBD7C" fillOpacity="0.65" />
          )}
        </svg>
      ))}
    </div>
  );
}

export const AnimatedEnvelopeStage: React.FC<AnimatedEnvelopeStageProps> = ({
  template,
  details,
  experience,
  showMusicControls = true,
  startOpened = false,
  fullPage = false,
}) => {
  const [phase, setPhase] = useState<EnvelopePhase>(startOpened ? 'opened' : 'closed');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const timersRef = useRef<number[]>([]);

  const enablePetals = experience?.enablePetals ?? true;
  const allowMusic = (experience?.enableMusicControls ?? true) && showMusicControls;
  const pace = experience?.animationPace ?? 'standard';
  const defaultVol = experience?.defaultMusicVolume ?? 0.28;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      musicEngine.stop();
    };
  }, []);

  const startOpeningSequence = () => {
    if (phase !== 'closed') return;
    clearTimers();

    if (allowMusic && !musicPlaying && !muted) {
      musicEngine.start(template.musicPreset || template.category, defaultVol);
      musicEngine.setMuted(false);
      setMusicPlaying(true);
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setPhase('opened');
      return;
    }

    const { unsealMs, slideMs } = PACE_DURATIONS[pace];
    setPhase('unsealing');
    const t1 = window.setTimeout(() => {
      setPhase('sliding');
    }, unsealMs);
    const t2 = window.setTimeout(() => {
      setPhase('opened');
    }, unsealMs + slideMs);
    timersRef.current.push(t1, t2);
  };

  const handleReplay = () => {
    clearTimers();
    setPhase('closed');
  };

  const togglePlay = () => {
    if (musicPlaying) {
      musicEngine.stop();
      setMusicPlaying(false);
    } else {
      musicEngine.start(template.musicPreset || template.category, defaultVol);
      musicEngine.setMuted(muted);
      setMusicPlaying(true);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    musicEngine.setMuted(next);
  };

  const coupleHeading =
    template.category === 'Birthday' || template.category === 'Party'
      ? details.celebrantName || 'Guest of Honour'
      : `${details.brideName || 'Bride'} & ${details.groomName || 'Groom'}`;

  const envBg = template.palette.dark ? template.palette.surface : template.palette.bg || '#FAF2E6';
  const envText = template.palette.dark ? template.palette.text : template.palette.text || '#1D2420';
  const envMuted = template.palette.dark ? template.palette.muted : template.palette.muted || '#5B635E';
  const envBorder = template.palette.border || '#D5C3A2';
  const envAccent = template.palette.accent || '#B89352';

  return (
    <div
      className={
        fullPage
          ? 'relative w-full min-h-[100dvh] flex flex-col justify-center overflow-hidden'
          : 'space-y-5 relative'
      }
      style={
        fullPage
          ? {
              backgroundColor: template.palette.bg,
              backgroundImage: `radial-gradient(circle at top, ${envAccent}24, transparent 70%)`,
            }
          : undefined
      }
    >
      {/* Controls: Studio Toolbar OR Minimal Floating Corner Icons on Full-Page Public View */}
      {fullPage ? (
        (allowMusic || phase === 'opened') && (
          <div className="fixed top-3.5 right-3.5 z-40 flex items-center gap-1.5">
            {phase === 'opened' && (
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay Animation"
                title="Replay Animation"
                className="w-9 h-9 rounded-lg flex items-center justify-center backdrop-blur-md border transition-transform hover:scale-105 cursor-pointer shadow-sm"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.34)',
                  borderColor: `${envAccent}66`,
                  color: '#FFFFFF',
                }}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            {allowMusic && (
              <>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={musicPlaying ? 'Pause Music' : 'Play Music'}
                  title={musicPlaying ? 'Pause Music' : 'Play Music'}
                  className="w-9 h-9 rounded-lg flex items-center justify-center backdrop-blur-md border transition-transform hover:scale-105 cursor-pointer shadow-sm"
                  style={{
                    backgroundColor: musicPlaying ? envAccent : 'rgba(0, 0, 0, 0.34)',
                    borderColor: `${envAccent}80`,
                    color: musicPlaying
                      ? envAccent === '#C2410C' || envAccent === '#0E4032'
                        ? '#FFFFFF'
                        : '#1B1105'
                      : '#FFFFFF',
                  }}
                >
                  {musicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                  title={muted ? 'Unmute audio' : 'Mute audio'}
                  className="w-9 h-9 rounded-lg flex items-center justify-center backdrop-blur-md border transition-transform hover:scale-105 cursor-pointer shadow-sm"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.34)',
                    borderColor: `${envAccent}66`,
                    color: '#FFFFFF',
                  }}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </>
            )}
          </div>
        )
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white/90 border border-[#E5DCCB]">
          <div className="flex items-center gap-2.5 text-xs text-[#4D5650] min-w-0">
            <span className="font-semibold text-[#0E4032] shrink-0">INVORA</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {musicEngine.getPresetLabel(template.musicPreset, template.category)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {phase === 'opened' && (
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4D5650] hover:text-[#1D2420] border border-[#DCD2BF] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay Animation
              </button>
            )}
            {allowMusic && (
              <>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg transition-colors cursor-pointer"
                >
                  {musicPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {musicPlaying ? 'Pause Music' : 'Play Music'}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                  className="p-2 text-[#4D5650] hover:text-[#1D2420] border border-[#DCD2BF] rounded-lg transition-colors cursor-pointer"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Stage Container */}
      <div
        className={
          fullPage
            ? 'relative w-full min-h-[100dvh] flex flex-col justify-center'
            : 'relative min-h-[420px]'
        }
      >
        <PetalParticles
          color={getParticleColor(template)}
          visible={enablePetals && phase !== 'closed'}
        />

        {phase !== 'opened' ? (
          <div
            className={`relative mx-auto w-full envelope-perspective ${
              fullPage ? 'max-w-2xl px-4 py-6 sm:py-10' : 'max-w-xl py-8 sm:py-12'
            }`}
          >
            {/* Sliding Card Preview Emerging from Envelope */}
            {phase === 'sliding' && (
              <div className="relative z-20 mx-4 sm:mx-8 -mb-24 animate-card-slide-out shadow-xl rounded-xl overflow-hidden border border-[#DFD2BC]">
                <InvitationCardRenderer template={template} details={details} compact />
              </div>
            )}

            {/* Luxury Closed / Opening Envelope */}
            <div
              role="button"
              tabIndex={0}
              aria-label="Tap to Open Invitation"
              onClick={startOpeningSequence}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  startOpeningSequence();
                }
              }}
              className={`relative rounded-2xl border-2 shadow-2xl overflow-hidden p-8 sm:p-12 text-center transition-all duration-700 ${
                fullPage ? 'min-h-[78dvh] sm:min-h-[82dvh] flex flex-col justify-center' : ''
              } ${
                phase === 'closed' ? 'cursor-pointer hover:-translate-y-1' : 'pointer-events-none'
              } ${phase === 'sliding' ? 'opacity-65 translate-y-4 scale-95' : 'opacity-100'}`}
              style={{
                backgroundColor: envBg,
                borderColor: envBorder,
                color: envText,
              }}
            >
              {/* Floral & Ornamental Corner Filigree */}
              <svg
                className="absolute top-3 left-3 w-14 h-14 opacity-50 pointer-events-none"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 44C4 20 20 4 44 4"
                  stroke={envAccent}
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <circle cx="14" cy="14" r="3" fill={envAccent} fillOpacity="0.6" />
                <path d="M18 10C22 10 25 14 22 18C18 16 16 13 18 10Z" fill={envAccent} fillOpacity="0.45" />
              </svg>
              <svg
                className="absolute bottom-3 right-3 w-14 h-14 opacity-50 rotate-180 pointer-events-none"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 44C4 20 20 4 44 4"
                  stroke={envAccent}
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <circle cx="14" cy="14" r="3" fill={envAccent} fillOpacity="0.6" />
                <path d="M18 10C22 10 25 14 22 18C18 16 16 13 18 10Z" fill={envAccent} fillOpacity="0.45" />
              </svg>

              {/* Envelope Top Flap (rotates open on click) */}
              <div
                className={`envelope-flap absolute inset-x-0 top-0 h-40 pointer-events-none ${
                  phase !== 'closed' ? 'envelope-flap-open' : ''
                }`}
              >
                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 400 160" fill="none">
                  <path
                    d="M0 0H400L200 135L0 0Z"
                    fill={template.palette.dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.45)'}
                    stroke={envAccent}
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>

              {/* Envelope Body Pocket Lines */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
                preserveAspectRatio="none"
                viewBox="0 0 400 280"
                fill="none"
              >
                <path d="M0 280L155 150M400 280L245 150" stroke={envAccent} strokeWidth="1" />
              </svg>

              {/* Center Content + Golden INVORA Wax Seal */}
              <div className="relative z-10 py-6 flex flex-col items-center">
                <div
                  className="text-[11px] uppercase tracking-[0.26em] font-semibold"
                  style={{ color: envAccent }}
                >
                  {template.category} Invitation Suite
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2.5">
                  {coupleHeading}
                </h2>
                <p className="text-sm mt-1" style={{ color: envMuted }}>
                  {details.eventTitle}
                </p>

                {/* Embossed Golden Wax Seal */}
                <div
                  className={`mt-8 flex flex-col items-center ${
                    phase === 'unsealing' ? 'animate-wax-release' : ''
                  }`}
                >
                  <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#DFBD7C] via-[#BA8E44] to-[#8C6526] text-white shadow-lg flex flex-col items-center justify-center border-2 border-[#F6E8C8]/80 transition-transform duration-300 hover:scale-105">
                    <div className="absolute inset-1.5 rounded-full border border-[#FFF5DB]/40 pointer-events-none" />
                    <span className="font-display text-xl font-semibold tracking-[0.18em]">
                      INVORA
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.2em] opacity-90 mt-0.5">
                      Seal
                    </span>
                  </div>

                  <span
                    className="mt-4 px-5 py-2 text-xs font-semibold rounded-lg shadow-sm"
                    style={{
                      backgroundColor: envAccent,
                      color:
                        envAccent === '#C2410C' || envAccent === '#0E4032' ? '#FFFFFF' : '#1B1105',
                    }}
                  >
                    {phase === 'closed' ? 'Tap to Open Invitation' : 'Opening Your Invitation...'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`relative z-10 ${
              fullPage ? 'w-full min-h-[100dvh]' : 'max-w-2xl mx-auto'
            } ${getRevealClass(template.animationStyle)}`}
          >
            <InvitationCardRenderer
              template={template}
              details={details}
              interactive
              fullPage={fullPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};
