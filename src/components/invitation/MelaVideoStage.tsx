import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ExperienceSettings,
  InvitationDetails,
  InvitationTemplate,
} from '../../types';
import {
  getTemplateSceneConfig,
} from '../../utils/melaArtworks';
import { isSafeExternalUrl, normalizeWhatsappHref } from '../../utils/api';
import { musicEngine } from '../../utils/musicEngine';
import { MelaParticleCanvas } from './MelaParticleCanvas';

interface MelaVideoStageProps {
  template: InvitationTemplate;
  details: InvitationDetails;
  experience?: ExperienceSettings;
  showMusicControls?: boolean;
  startOpened?: boolean;
  fullPage?: boolean;
}

type VideoAct = 'cover' | 'prelude' | 'names' | 'location';

const DEFAULT_FALLBACK_PHOTO = '/src/assets/images/sample_couple_portrait_1797476119069.jpg';

const PACE_PRELUDE_MS: Record<ExperienceSettings['animationPace'], number> = {
  brisk: 2700,
  standard: 3600,
  graceful: 4500,
};

function getContrastInk(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#1B1105';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#1B1105' : '#FFFFFF';
}

export const MelaVideoStage: React.FC<MelaVideoStageProps> = ({
  template,
  details,
  experience,
  showMusicControls = true,
  startOpened = false,
  fullPage = false,
}) => {
  const scene = getTemplateSceneConfig(template, details);
  const accent = template.palette.accent || '#F7C644';
  const allowMusic = (experience?.enableMusicControls ?? true) && showMusicControls;
  const enableParticles = experience?.enablePetals ?? true;
  const pace = experience?.animationPace ?? 'standard';
  const defaultVol = experience?.defaultMusicVolume ?? 0.32;
  const preludeDuration = PACE_PRELUDE_MS[pace];

  const [act, setAct] = useState<VideoAct>(startOpened ? 'names' : 'cover');
  const [doorsOpen, setDoorsOpen] = useState<boolean>(startOpened);
  const [preludeProgress, setPreludeProgress] = useState<number>(startOpened ? 100 : 0);
  const [paused, setPaused] = useState<boolean>(false);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [burstKey, setBurstKey] = useState<number>(0);

  const touchStartX = useRef<number | null>(null);
  const preludeTimerRef = useRef<number | null>(null);
  const progressRafRef = useRef<number | null>(null);

  const clearPreludeTimers = () => {
    if (preludeTimerRef.current !== null) {
      window.clearTimeout(preludeTimerRef.current);
      preludeTimerRef.current = null;
    }
    if (progressRafRef.current !== null) {
      window.cancelAnimationFrame(progressRafRef.current);
      progressRafRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPreludeTimers();
      musicEngine.stop();
    };
  }, []);

  const startPreludeSequence = () => {
    clearPreludeTimers();
    setPaused(false);
    setAct('prelude');
    setDoorsOpen(false);
    setPreludeProgress(0);
    setBurstKey((k) => k + 1);

    if (allowMusic && !musicPlaying) {
      musicEngine.start(template.musicPreset || template.category, defaultVol);
      musicEngine.setMuted(muted);
      setMusicPlaying(true);
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setDoorsOpen(true);
      setPreludeProgress(100);
      setAct('names');
      return;
    }

    window.setTimeout(() => {
      setDoorsOpen(true);
    }, 90);

    const startTime = performance.now();
    const animateProgress = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / preludeDuration) * 100);
      setPreludeProgress(pct);
      if (pct < 100) {
        progressRafRef.current = window.requestAnimationFrame(animateProgress);
      }
    };
    progressRafRef.current = window.requestAnimationFrame(animateProgress);

    preludeTimerRef.current = window.setTimeout(() => {
      setPreludeProgress(100);
      setAct('names');
      setBurstKey((k) => k + 1);
    }, preludeDuration);
  };

  const handleReplay = () => {
    clearPreludeTimers();
    setDoorsOpen(false);
    setPreludeProgress(0);
    setPaused(false);
    setAct('cover');
  };

  const togglePlayPause = () => {
    if (act === 'cover') {
      startPreludeSequence();
      return;
    }
    const nextPaused = !paused;
    setPaused(nextPaused);
    if (allowMusic) {
      if (nextPaused && musicPlaying) {
        musicEngine.stop();
        setMusicPlaying(false);
      } else if (!nextPaused && !musicPlaying) {
        musicEngine.start(template.musicPreset || template.category, defaultVol);
        musicEngine.setMuted(muted);
        setMusicPlaying(true);
      }
    }
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    musicEngine.setMuted(nextMuted);
  };

  const jumpToAct = (target: Exclude<VideoAct, 'cover'>) => {
    if (target === 'prelude') {
      startPreludeSequence();
      return;
    }
    clearPreludeTimers();
    setDoorsOpen(true);
    setPreludeProgress(100);
    setAct(target);
    if (allowMusic && !musicPlaying && !muted) {
      musicEngine.start(template.musicPreset || template.category, defaultVol);
      musicEngine.setMuted(false);
      setMusicPlaying(true);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (delta > 38 && act === 'names') {
      jumpToAct('location');
    } else if (delta < -38 && act === 'location') {
      jumpToAct('names');
    }
    touchStartX.current = null;
  };

  const isBirthday = template.category === 'Birthday' || template.category === 'Party';
  const primaryHeading = isBirthday
    ? details.celebrantName || details.brideName || 'Guest of Honour'
    : `${details.brideName || 'Bride'} & ${details.groomName || 'Groom'}`;

  const hasMap = isSafeExternalUrl(details.googleMapsUrl);
  const hasWa = Boolean(details.contactWhatsapp && details.contactWhatsapp.trim().length >= 7);
  const ctaTextColor = getContrastInk(accent);

  const stageFrameClass = fullPage
    ? 'relative w-full min-h-[100dvh] sm:min-h-0 sm:h-[92dvh] sm:max-h-[860px] sm:max-w-[460px] sm:rounded-[28px] sm:border sm:shadow-[0_30px_90px_rgba(0,0,0,0.88)] overflow-hidden flex flex-col justify-between bg-[#0B080A]'
    : 'relative w-full max-w-[440px] mx-auto min-h-[640px] rounded-[26px] border-2 shadow-2xl overflow-hidden flex flex-col justify-between bg-[#0B080A]';

  return (
    <div
      className={
        fullPage
          ? 'relative w-full min-h-[100dvh] flex items-center justify-center sm:p-4 overflow-hidden bg-[#090608]'
          : 'py-2'
      }
    >
      {/* Desktop Ambient Theatre Backdrop behind 9:16 Cinema Frame */}
      {fullPage && (
        <div className="hidden sm:block pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={scene.artworkSrc}
            alt=""
            className="w-full h-full object-cover scale-110 blur-2xl opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/75" />
        </div>
      )}

      {/* 9:16 Vertical Animated Video Cinema Stage */}
      <div
        className={stageFrameClass}
        style={{ borderColor: `${accent}66` }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* LAYER 1: Full-Bleed Animated Ken Burns Painting */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={scene.artworkSrc}
            alt=""
            className={`w-full h-full object-cover animate-ken-burns ${
              paused ? 'animate-ken-burns-paused' : ''
            }`}
          />
          {/* Rich Depth Vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,5,8,0.58) 0%, rgba(8,5,8,0.12) 34%, rgba(8,5,8,0.48) 64%, rgba(8,5,8,0.92) 100%)',
            }}
          />
        </div>

        {/* LAYER 2: Real-Time 60fps HTML5 Canvas Particle & Fireworks Engine */}
        <MelaParticleCanvas
          mode={scene.particleMode}
          active={enableParticles}
          paused={paused}
          burstKey={burstKey}
        />

        {/* LAYER 3: 3D Opening Doors / Shamiana Curtains Overlay (Cover + Prelude Sweep) */}
        {(act === 'cover' || act === 'prelude') && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {scene.gateMode === 'doors' && (
              <>
                <div
                  className={`door-3d-left absolute inset-y-0 left-0 w-1/2 border-r ${
                    doorsOpen ? 'is-open' : ''
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${template.palette.bg}D8, rgba(24,10,14,0.88))`,
                    borderColor: `${accent}B0`,
                    backdropFilter: 'blur(3px)',
                  }}
                >
                  <div
                    className="h-full w-full p-5 flex flex-col justify-between opacity-75"
                    style={{
                      backgroundImage: `repeating-linear-gradient(45deg, ${accent}16 0px, ${accent}16 1px, transparent 1px, transparent 18px)`,
                    }}
                  >
                    <div className="h-28 border-t-2 border-l-2 rounded-tl-[60px]" style={{ borderColor: accent }} />
                    <div className="self-end w-7 h-20 rounded-l-full border-2 flex items-center justify-center" style={{ borderColor: accent }}>
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accent }} />
                    </div>
                    <div className="h-20 border-b-2 border-l-2 rounded-bl-xl" style={{ borderColor: accent }} />
                  </div>
                </div>
                <div
                  className={`door-3d-right absolute inset-y-0 right-0 w-1/2 border-l ${
                    doorsOpen ? 'is-open' : ''
                  }`}
                  style={{
                    background: `linear-gradient(225deg, ${template.palette.bg}D8, rgba(24,10,14,0.88))`,
                    borderColor: `${accent}B0`,
                    backdropFilter: 'blur(3px)',
                  }}
                >
                  <div
                    className="h-full w-full p-5 flex flex-col justify-between opacity-75"
                    style={{
                      backgroundImage: `repeating-linear-gradient(-45deg, ${accent}16 0px, ${accent}16 1px, transparent 1px, transparent 18px)`,
                    }}
                  >
                    <div className="h-28 border-t-2 border-r-2 rounded-tr-[60px]" style={{ borderColor: accent }} />
                    <div className="self-start w-7 h-20 rounded-r-full border-2 flex items-center justify-center" style={{ borderColor: accent }}>
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accent }} />
                    </div>
                    <div className="h-20 border-b-2 border-r-2 rounded-br-xl" style={{ borderColor: accent }} />
                  </div>
                </div>
              </>
            )}

            {scene.gateMode === 'curtains' && (
              <>
                <div
                  className={`curtain-left absolute inset-y-0 left-0 w-1/2 border-r ${
                    doorsOpen ? 'is-open' : ''
                  }`}
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, rgba(124,45,18,0.88) 0px, rgba(180,83,9,0.78) 18px, rgba(124,45,18,0.9) 36px)',
                    borderColor: accent,
                  }}
                />
                <div
                  className={`curtain-right absolute inset-y-0 right-0 w-1/2 border-l ${
                    doorsOpen ? 'is-open' : ''
                  }`}
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, rgba(124,45,18,0.88) 0px, rgba(180,83,9,0.78) 18px, rgba(124,45,18,0.9) 36px)',
                    borderColor: accent,
                  }}
                />
              </>
            )}

            {scene.gateMode === 'chandelier' && (
              <>
                <div
                  className={`curtain-left absolute inset-y-0 left-0 w-1/2 border-r ${
                    doorsOpen ? 'is-open' : ''
                  }`}
                  style={{
                    background: `linear-gradient(90deg, rgba(35,8,24,0.88), ${template.palette.bg}C8)`,
                    borderColor: `${accent}88`,
                    backdropFilter: 'blur(4px)',
                  }}
                />
                <div
                  className={`curtain-right absolute inset-y-0 right-0 w-1/2 border-l ${
                    doorsOpen ? 'is-open' : ''
                  }`}
                  style={{
                    background: `linear-gradient(-90deg, rgba(35,8,24,0.88), ${template.palette.bg}C8)`,
                    borderColor: `${accent}88`,
                    backdropFilter: 'blur(4px)',
                  }}
                />
              </>
            )}
          </div>
        )}

        {/* LAYER 4: Top Reels Progress Bar & Minimal Floating Controls */}
        <div className="relative z-40 px-3.5 pt-3.5 space-y-2.5">
          {act !== 'cover' && (
            <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Invitation Story Scenes">
              {[
                { id: 'prelude' as const, label: '01 Opening' },
                { id: 'names' as const, label: '02 Invitation' },
                { id: 'location' as const, label: '03 Venue & Map' },
              ].map((seg, idx) => {
                const activeIdx = act === 'prelude' ? 0 : act === 'names' ? 1 : 2;
                const fillPct =
                  idx < activeIdx
                    ? 100
                    : idx > activeIdx
                      ? 0
                      : act === 'prelude'
                        ? preludeProgress
                        : 100;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => jumpToAct(seg.id)}
                    className="group text-left cursor-pointer py-1"
                    aria-label={seg.label}
                  >
                    <div className="h-1 w-full rounded-full bg-white/25 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${fillPct}%`,
                          backgroundColor: accent,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-[10px] uppercase tracking-[0.18em] text-white/90 font-semibold">
              <Sparkles className="w-3 h-3" style={{ color: accent }} />
              <span>{act === 'cover' ? 'Video Suite' : 'Live Motion'}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {act !== 'cover' && (
                <>
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    aria-label={paused ? 'Resume Video Motion' : 'Pause Video Motion'}
                    title={paused ? 'Resume' : 'Pause'}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/45 backdrop-blur-md border text-white hover:scale-105 transition-transform cursor-pointer"
                    style={{ borderColor: `${accent}70` }}
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label="Replay Video"
                    title="Replay Video"
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/45 backdrop-blur-md border text-white hover:scale-105 transition-transform cursor-pointer"
                    style={{ borderColor: `${accent}70` }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              {allowMusic && (
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
                  title={muted ? 'Unmute' : 'Mute'}
                  className="w-8 h-8 rounded-full flex items-center justify-center bg-black/45 backdrop-blur-md border text-white hover:scale-105 transition-transform cursor-pointer"
                  style={{ borderColor: `${accent}70` }}
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* LAYER 5: Scene Stage Content */}
        <div className="relative z-30 flex-1 flex flex-col justify-center p-4 sm:p-5 pb-7">
          {/* -------- COVER LOCK GATE (TAP TO PLAY) -------- */}
          {act === 'cover' && (
            <div className="my-auto text-center px-3 py-6">
              <div
                className="mx-auto max-w-sm rounded-3xl border px-6 py-8 backdrop-blur-[5px] shadow-2xl"
                style={{
                  backgroundColor: 'rgba(10, 6, 10, 0.48)',
                  borderColor: `${accent}88`,
                }}
              >
                <div
                  className="text-[11px] uppercase tracking-[0.26em] font-semibold"
                  style={{ color: accent }}
                >
                  {scene.suiteLabel}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white mt-2.5 leading-tight">
                  {primaryHeading}
                </h2>
                <p className="text-xs sm:text-sm text-white/85 mt-1.5">
                  {details.eventTitle}
                </p>

                <button
                  type="button"
                  onClick={startPreludeSequence}
                  className="mt-7 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-xs sm:text-sm font-bold shadow-xl cursor-pointer transition-transform hover:scale-105 animate-video-glow"
                  style={{
                    backgroundColor: accent,
                    color: ctaTextColor,
                  }}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{scene.playCta}</span>
                </button>
                <p className="mt-3 text-[11px] text-white/75">
                  Tap to begin animated video &amp; music
                </p>
              </div>
            </div>
          )}

          {/* -------- ACT 1: ROYAL OPENING PRELUDE (0 -> 3.6s) -------- */}
          {act === 'prelude' && (
            <div className="my-auto text-center px-4">
              <div
                className="mx-auto max-w-sm rounded-2xl border px-6 py-7 backdrop-blur-sm animate-video-title"
                style={{
                  backgroundColor: 'rgba(10, 6, 10, 0.44)',
                  borderColor: `${accent}66`,
                }}
              >
                <div
                  className="text-[11px] uppercase tracking-[0.28em] font-semibold"
                  style={{ color: accent }}
                >
                  {scene.preludeLead}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white mt-3">
                  {scene.preludeSubtitle}
                </h2>
                <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/85">
                  {details.eventTitle}
                </p>
                <button
                  type="button"
                  onClick={() => jumpToAct('names')}
                  className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold text-white/85 hover:text-white underline cursor-pointer"
                >
                  Skip Intro
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* -------- ACT 2 & 3: HORIZONTAL SLIDING VIDEO PANELS -------- */}
          {(act === 'names' || act === 'location') && (
            <div className="relative grid w-full my-auto">
              {/* PANEL 0: COUPLE NAMES & PORTRAIT HERO */}
              <div
                aria-hidden={act !== 'names'}
                className={`col-start-1 row-start-1 my-auto transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  act === 'names'
                    ? 'translate-x-0 opacity-100 pointer-events-auto'
                    : '-translate-x-full opacity-0 pointer-events-none'
                }`}
              >
                <div
                  className="relative rounded-t-[130px] rounded-b-2xl border px-5 py-6 sm:px-6 sm:py-7 text-center backdrop-blur-[4px] shadow-2xl animate-video-title"
                  style={{
                    backgroundColor: 'rgba(10, 6, 10, 0.44)',
                    borderColor: `${accent}88`,
                  }}
                >
                  <div
                    className="pointer-events-none absolute inset-2 rounded-t-[122px] rounded-b-xl border opacity-45"
                    style={{ borderColor: accent }}
                    aria-hidden="true"
                  />

                  <p
                    className="relative text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-semibold"
                    style={{ color: accent }}
                  >
                    {scene.preludeLead}
                  </p>

                  {template.supportsPhoto && (
                    <div
                      className="relative my-3.5 mx-auto w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-[3px] shadow-xl"
                      style={{ borderColor: accent }}
                    >
                      <img
                        src={details.photoUrl?.trim() || DEFAULT_FALLBACK_PHOTO}
                        alt="Celebration Portrait"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_FALLBACK_PHOTO;
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="relative text-[11px] uppercase tracking-[0.22em] font-semibold text-white/80 mt-2">
                    {details.eventTitle}
                  </div>

                  <h1 className="relative font-display text-3xl sm:text-4xl font-semibold text-white mt-2 leading-[1.08]">
                    {isBirthday ? (
                      details.celebrantName || details.brideName || 'Guest of Honour'
                    ) : (
                      <>
                        <span>{details.brideName || 'Bride'}</span>{' '}
                        <span className="italic font-normal mx-1" style={{ color: accent }}>
                          &amp;
                        </span>{' '}
                        <span>{details.groomName || 'Groom'}</span>
                      </>
                    )}
                  </h1>

                  <div
                    className="relative mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-semibold text-white"
                    style={{
                      borderColor: `${accent}70`,
                      backgroundColor: 'rgba(255,255,255,0.08)',
                    }}
                  >
                    <Calendar className="w-3.5 h-3.5" style={{ color: accent }} />
                    <span>{details.eventDate}</span>
                  </div>

                  <div className="relative mt-5 pt-4 border-t" style={{ borderColor: `${accent}45` }}>
                    <button
                      type="button"
                      onClick={() => jumpToAct('location')}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold rounded-xl shadow-lg cursor-pointer transition-transform hover:translate-x-0.5"
                      style={{
                        backgroundColor: accent,
                        color: ctaTextColor,
                      }}
                    >
                      <span>Slide for Venue, Timing &amp; Map</span>
                      <ChevronRight className="w-4 h-4 animate-nudge-right" />
                    </button>
                  </div>
                </div>
              </div>

              {/* PANEL 1: VENUE, TIMING, GOOGLE MAPS & WHATSAPP */}
              <div
                aria-hidden={act !== 'location'}
                className={`col-start-1 row-start-1 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  act === 'location'
                    ? 'translate-x-0 opacity-100 pointer-events-auto'
                    : 'translate-x-full opacity-0 pointer-events-none'
                }`}
              >
                <div
                  className="relative rounded-2xl border px-5 py-5 sm:px-6 sm:py-6 text-center backdrop-blur-[7px] shadow-2xl"
                  style={{
                    backgroundColor: 'rgba(10, 6, 10, 0.64)',
                    borderColor: `${accent}88`,
                  }}
                >
                  <div
                    className="flex items-center justify-between gap-2 pb-3 border-b"
                    style={{ borderColor: `${accent}40` }}
                  >
                    <button
                      type="button"
                      onClick={() => jumpToAct('names')}
                      className="inline-flex items-center gap-1 text-xs font-semibold hover:opacity-80 cursor-pointer"
                      style={{ color: accent }}
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Back to Names
                    </button>
                    <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-white/75">
                      Venue &amp; Details
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="font-display text-2xl font-semibold text-white leading-tight">
                      {primaryHeading}
                    </div>
                    <p className="mt-2 text-xs text-white/80 leading-relaxed line-clamp-3">
                      {details.message}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 text-left">
                    <div
                      className="p-3.5 rounded-xl border bg-white/8"
                      style={{ borderColor: `${accent}50` }}
                    >
                      <div
                        className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold"
                        style={{ color: accent }}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Date &amp; Timing</span>
                      </div>
                      <div className="text-sm font-semibold text-white mt-1">
                        {details.eventDate}
                      </div>
                      <div className="text-xs text-white/75 mt-0.5">{details.eventTime}</div>
                    </div>

                    <div
                      className="p-3.5 rounded-xl border bg-white/8"
                      style={{ borderColor: `${accent}50` }}
                    >
                      <div
                        className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold"
                        style={{ color: accent }}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Venue &amp; Location</span>
                      </div>
                      <div className="text-sm font-semibold text-white mt-1">
                        {details.venueName}
                      </div>
                      <div className="text-xs text-white/75 mt-0.5 leading-snug">
                        {details.venueAddress}
                      </div>
                    </div>
                  </div>

                  {details.additionalDetails && (
                    <div
                      className="mt-3 px-3.5 py-2 rounded-lg border text-[11px] italic text-white/80"
                      style={{ borderColor: `${accent}40` }}
                    >
                      {details.additionalDetails}
                    </div>
                  )}

                  {(hasMap || hasWa) && (
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                      {hasMap && (
                        <a
                          href={details.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl shadow-md transition-transform hover:-translate-y-0.5"
                          style={{
                            backgroundColor: accent,
                            color: ctaTextColor,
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
                          className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border border-white/40 text-white hover:bg-white/10 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp RSVP
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
