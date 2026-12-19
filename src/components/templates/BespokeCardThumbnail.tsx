import React from 'react';
import {
  BookOpen,
  Compass,
  Drum,
  Flame,
  Heart,
  Layers,
  Mail,
  Play,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import type { InvitationTemplate } from '../../types';
import { PREMIUM_20_TEMPLATES, type PremiumOpeningStyle } from '../premium20/premium20Data';
import { getInnerModeMeta } from '../premium20/innerModeConfig';
import { MelaParticleCanvas } from '../invitation/MelaParticleCanvas';

import chandFireworksArt from '../../assets/images/lab_chand_fireworks_1797618011290.jpg';
import mehndiJashnArt from '../../assets/images/lab_mehndi_jashn_1797618010931.jpg';
import walimaChandeliersArt from '../../assets/images/lab_walima_chandeliers_1797618013375.jpg';
import sheeshBaraatArt from '../../assets/images/lab_sheesh_baraat_1797618011675.jpg';
import nikkahPhoolonArt from '../../assets/images/lab_nikkah_phoolon_1797618013073.jpg';

interface LabThumbMeta {
  artwork: string;
  collection: string;
  openingLabel: string;
  innerLabel: string;
  particleMode: 'starry-fireworks' | 'mehndi-marigold' | 'shadi-royal' | 'sky-lanterns';
  motif: 'lantern' | 'dhol' | 'envelope' | 'mirror' | 'scroll';
  accent: string;
  bg: string;
}

const LAB_THUMB_META: Record<string, LabThumbMeta> = {
  'lab-chand-taron': {
    artwork: chandFireworksArt,
    collection: 'Bespoke Lab',
    openingLabel: 'Sky Lantern Release',
    innerLabel: '4-Scene Cinema Reel',
    particleMode: 'starry-fireworks',
    motif: 'lantern',
    accent: '#F5D07B',
    bg: '#060E20',
  },
  'lab-rang-mehndi': {
    artwork: mehndiJashnArt,
    collection: 'Bespoke Lab',
    openingLabel: 'Interactive Dhol Beat',
    innerLabel: 'Saffron Scrapbook',
    particleMode: 'mehndi-marigold',
    motif: 'dhol',
    accent: '#FBBF24',
    bg: '#2A1405',
  },
  'lab-jashn-shama': {
    artwork: walimaChandeliersArt,
    collection: 'Bespoke Lab',
    openingLabel: 'Wax Seal Ballroom',
    innerLabel: 'Keyhole Story Reveal',
    particleMode: 'shadi-royal',
    motif: 'envelope',
    accent: '#E8C98A',
    bg: '#160B12',
  },
  'lab-sheesh-mahal': {
    artwork: sheeshBaraatArt,
    collection: 'Bespoke Lab',
    openingLabel: 'Mirror Palace Arch',
    innerLabel: 'Royal Baraat Reveal',
    particleMode: 'starry-fireworks',
    motif: 'mirror',
    accent: '#F3D89A',
    bg: '#1B070B',
  },
  'lab-gulzar-nikkah': {
    artwork: nikkahPhoolonArt,
    collection: 'Bespoke Lab',
    openingLabel: 'Emerald Silk Scroll',
    innerLabel: 'Live Calligraphy Ink',
    particleMode: 'sky-lanterns',
    motif: 'scroll',
    accent: '#DFBE7E',
    bg: '#052218',
  },
};

function renderOpeningEmblem(style: PremiumOpeningStyle | LabThumbMeta['motif'], accent: string) {
  switch (style) {
    case 'book-cover':
      return (
        <div
          className="w-16 h-20 rounded-r-md rounded-l-[2px] border-2 flex flex-col items-center justify-center shadow-[0_14px_30px_rgba(0,0,0,0.55)] backdrop-blur-sm relative"
          style={{
            background: `linear-gradient(135deg, rgba(20,10,12,0.82), rgba(45,18,24,0.68))`,
            borderColor: accent,
            borderLeftWidth: '5px',
          }}
        >
          <BookOpen className="w-5 h-5" style={{ color: accent }} />
          <span className="mt-1 text-[8px] uppercase tracking-[0.2em]" style={{ color: accent }}>
            Open
          </span>
        </div>
      );
    case 'heart-split':
      return (
        <div
          className="w-16 h-16 rounded-full border flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.5)] backdrop-blur-sm"
          style={{ backgroundColor: 'rgba(65,10,24,0.72)', borderColor: `${accent}CC` }}
        >
          <Heart className="w-7 h-7 fill-current" style={{ color: '#F43F5E' }} />
        </div>
      );
    case 'velvet-envelope':
    case 'wax-seal-letter':
    case 'envelope':
      return (
        <div
          className="w-20 h-14 rounded-md border relative flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-sm overflow-hidden"
          style={{ backgroundColor: 'rgba(18,12,10,0.62)', borderColor: `${accent}B0` }}
        >
          <svg className="absolute inset-0 w-full h-full opacity-55" viewBox="0 0 80 56" fill="none">
            <path d="M0 0L40 31L80 0" stroke={accent} strokeWidth="1.2" />
          </svg>
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center border shadow"
            style={{ backgroundColor: accent, borderColor: '#FFF7E0', color: '#1B1105' }}
          >
            <Mail className="w-3.5 h-3.5" />
          </div>
        </div>
      );
    case 'ribbon-bow':
      return (
        <div
          className="w-16 h-16 rounded-lg border relative flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-sm overflow-hidden"
          style={{ backgroundColor: 'rgba(20,16,14,0.55)', borderColor: `${accent}B0` }}
        >
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2.5 opacity-80" style={{ backgroundColor: accent }} />
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2.5 opacity-80" style={{ backgroundColor: accent }} />
          <div className="w-6 h-6 rounded-full border-2 relative z-10 bg-black/50" style={{ borderColor: '#FFF7E0' }} />
        </div>
      );
    case 'paisley-scroll':
    case 'scroll':
      return (
        <div className="flex flex-col items-center gap-0.5 drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]">
          <div className="w-20 h-2 rounded-full border" style={{ backgroundColor: accent, borderColor: '#FFF6D8' }} />
          <div
            className="w-16 h-14 px-2 flex flex-col items-center justify-center border-x backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(8,34,24,0.72)', borderColor: `${accent}AA` }}
          >
            <ScrollText className="w-5 h-5" style={{ color: accent }} />
          </div>
          <div className="w-20 h-2 rounded-full border" style={{ backgroundColor: accent, borderColor: '#FFF6D8' }} />
        </div>
      );
    case 'dhol':
      return (
        <div
          className="w-16 h-16 rounded-full border-2 flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.5)] backdrop-blur-sm"
          style={{ backgroundColor: 'rgba(72,26,4,0.74)', borderColor: accent }}
        >
          <Drum className="w-7 h-7" style={{ color: accent }} />
        </div>
      );
    case 'lantern':
    case 'fireworks-lantern':
      return (
        <div
          className="w-16 h-16 rounded-full border flex items-center justify-center shadow-[0_12px_30px_rgba(245,208,123,0.3)] backdrop-blur-sm"
          style={{ backgroundColor: 'rgba(8,18,40,0.68)', borderColor: `${accent}CC` }}
        >
          <Flame className="w-7 h-7" style={{ color: accent }} />
        </div>
      );
    case 'peacock-curtains':
    case 'zari-curtains':
      return (
        <div
          className="w-16 h-16 rounded-full border flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.5)] backdrop-blur-sm"
          style={{ backgroundColor: 'rgba(22,8,20,0.68)', borderColor: `${accent}CC` }}
        >
          <Sparkles className="w-6 h-6" style={{ color: accent }} />
        </div>
      );
    case 'mirror':
    case 'mosaic-doors':
    case 'ornamental-doors':
    case 'palace-arch-doors':
    default:
      return (
        <div
          className="w-16 h-20 rounded-t-full border-2 flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.5)] backdrop-blur-sm"
          style={{ backgroundColor: 'rgba(10,12,20,0.62)', borderColor: accent }}
        >
          <Compass className="w-6 h-6" style={{ color: accent }} />
        </div>
      );
  }
}

export const BespokeCardThumbnail: React.FC<{ template: InvitationTemplate }> = ({ template }) => {
  const lab = LAB_THUMB_META[template.id];
  const prem = PREMIUM_20_TEMPLATES.find((p) => p.id === template.id);

  const artwork = lab?.artwork || prem?.artwork || template.artworkUrl || '';
  const collection = lab?.collection || (prem ? `Premium · ${prem.collection}` : 'INVORA Signature');
  const openingLabel = lab?.openingLabel || prem?.openingLabel || 'Animated Reveal';
  const innerMeta = prem ? getInnerModeMeta(prem.id, prem.artwork) : null;
  const innerLabel = lab?.innerLabel || innerMeta?.label || 'Interactive Scene';
  const accent = lab?.accent || prem?.palette.accent || template.palette.accent;
  const bg = lab?.bg || prem?.palette.bg || template.palette.bg;
  const particleMode = lab?.particleMode || prem?.particleMode || 'shadi-royal';
  const motif = lab?.motif || prem?.openingStyle || 'ornamental-doors';

  return (
    <div
      className="relative overflow-hidden rounded-xl border-2 min-h-[340px] flex flex-col justify-between shadow-md text-white group"
      style={{ backgroundColor: bg, borderColor: accent }}
    >
      {/* Full-bleed genuine bespoke wallpaper (NO old parting doors) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {artwork && (
          <img
            src={artwork}
            alt={template.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,6,10,0.52) 0%, rgba(6,6,10,0.08) 42%, rgba(6,6,10,0.88) 100%)',
          }}
        />
      </div>

      {/* Subtle atmospheric shimmer */}
      <div className="pointer-events-none absolute inset-0 z-[2] opacity-65" aria-hidden="true">
        <MelaParticleCanvas mode={particleMode} active paused={false} />
      </div>

      {/* Decorative inner hairline border */}
      <div
        className="pointer-events-none absolute inset-2.5 rounded-lg border z-[3]"
        style={{ borderColor: `${accent}55` }}
        aria-hidden="true"
      />

      {/* Top row: Collection + Inner Mode */}
      <div className="relative z-[10] p-3.5 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] uppercase tracking-[0.14em] font-bold shadow-sm"
          style={{ backgroundColor: accent, color: '#1B1105' }}
        >
          {collection}
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/55 border border-white/20 text-[10px] font-medium text-white/90 backdrop-blur-sm">
          <Layers className="w-2.5 h-2.5" style={{ color: accent }} />
          {innerLabel}
        </span>
      </div>

      {/* Center: True opening mechanic emblem (zero couple names on cover!) */}
      <div className="relative z-[10] flex flex-col items-center justify-center gap-2 transition-transform duration-500 group-hover:scale-105">
        {renderOpeningEmblem(motif, accent)}
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] uppercase tracking-[0.16em] font-semibold bg-black/55 border backdrop-blur-sm"
          style={{ color: accent, borderColor: `${accent}70` }}
        >
          <Play className="w-2.5 h-2.5 fill-current" />
          {openingLabel}
        </div>
      </div>

      {/* Bottom plate: Template identity only */}
      <div className="relative z-[10] p-3.5">
        <div
          className="rounded-xl border px-3.5 py-2.5 text-center backdrop-blur-[5px]"
          style={{
            backgroundColor: 'rgba(10, 6, 10, 0.62)',
            borderColor: `${accent}75`,
          }}
        >
          <div className="font-display text-xl font-semibold text-white leading-tight truncate">
            {template.name}
          </div>
          <div className="mt-0.5 text-[11px] text-white/80 truncate">
            Tap to experience live opening
          </div>
        </div>
      </div>
    </div>
  );
};
