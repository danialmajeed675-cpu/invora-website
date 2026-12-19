import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Image as ImageIcon, MapPin, Maximize2, Music, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { ExperienceSettings, InvitationTemplate } from '../types';
import { formatPkr } from '../utils/api';
import { musicEngine } from '../utils/musicEngine';
import { AnimatedEnvelopeStage } from '../components/invitation/AnimatedEnvelopeStage';
import { BespokeTemplateStage, isBespokeTemplateId } from '../components/invitation/BespokeTemplateStage';
import { PREMIUM_20_TEMPLATES } from '../components/premium20/premium20Data';
import { getInnerModeMeta } from '../components/premium20/innerModeConfig';
import { InvitationCardRenderer } from '../components/templates/InvitationCardRenderer';
import { getTemplateSceneConfig, isMelaVideoStyle, type OpeningMechanism } from '../utils/melaArtworks';

const OPENING_STYLE_LABELS: Record<OpeningMechanism, string> = {
  'rose-pluck': 'Interactive Gulab Petal Plucking (6 Petals · Crystal Ting)',
  'diya-circle': 'Interactive 5 Mehndi Diyas & Emerald Marigold Curtains',
  'balloon-pop': 'Interactive 5 Balloon Pops & Confetti Burst',
  'lantern-sky': 'Interactive 5 Glowing Sky Fanoos Lanterns',
  'firework-launch': 'Interactive 4 Fireworks Sky-Rockets Launch',
  'wax-seal': 'Royal Mughal Wax Seal & Silk Ribbons Reveal',
  'iris-mandala': 'Rotating Shahi Shamsa Mandala & Bridal Veil Lift',
  'ring-constellation': 'Interlocking Diamond Rings & Starlight Portal',
};

interface TemplatePreviewPageProps {
  template: InvitationTemplate | null;
  loading: boolean;
  experience?: ExperienceSettings;
  onFullScreenChange?: (fullScreen: boolean) => void;
  onNavigate: (path: string) => void;
}

const ANIMATION_LABELS: Record<InvitationTemplate['animationStyle'], string> = {
  'royal-arch': 'Royal Shadi Arch & Opening Doors',
  'silk-slide': 'Royal Doors & Silk Story Slide',
  'velvet-bloom': 'Velvet Chandelier & Sparkle Reveal',
  'marigold-swirl': 'Swaying Marigolds & Dholki Courtyard',
  'peony-float': 'Festive Sparkle & Confetti Reveal',
  'starlight-shimmer': 'Night Fireworks & Fairy Lights',
  'petals-drift': 'Candlelit Garden Arch & Rose Petals',
  'palace-gates': 'Mughal Palace Gates Opening',
  'marigold-dholki': 'Swinging Marigolds & Dholki Courtyard',
  'starry-fireworks': 'Night Fireworks & Fairy Lights',
  'sky-lanterns': 'Floating Fanoos Sky Lanterns',
  'chandelier-sparkle': 'Swaying Chandelier & Golden Sparkles',
};

export const TemplatePreviewPage: React.FC<TemplatePreviewPageProps> = ({
  template,
  loading,
  experience,
  onFullScreenChange,
  onNavigate,
}) => {
  const [viewMode, setViewMode] = useState<'card' | 'envelope'>('envelope');
  const [fullPagePreview, setFullPagePreview] = useState(true);

  useEffect(() => {
    onFullScreenChange?.(fullPagePreview);
    return () => {
      onFullScreenChange?.(false);
    };
  }, [fullPagePreview, onFullScreenChange]);

  useEffect(() => {
    if (!template) return;
    setFullPagePreview(true);
    if (
      isMelaVideoStyle(template.animationStyle) ||
      (typeof window !== 'undefined' && window.location.search.includes('mode=envelope'))
    ) {
      setViewMode('envelope');
    } else {
      setViewMode('card');
    }
  }, [template?.id, template?.animationStyle]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center text-sm text-[#5B635E]">
        Loading template preview...
      </div>
    );
  }

  if (!template) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold">Template Not Found</h1>
        <p className="mt-2 text-sm text-[#5B635E]">
          This invitation template is unavailable or has been retired.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/invitations')}
          className="mt-6 px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer"
        >
          Browse Invitations
        </button>
      </div>
    );
  }

  if (fullPagePreview) {
    return (
      <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#090608] flex flex-col items-center justify-center p-0">
        <button
          type="button"
          onClick={() => setFullPagePreview(false)}
          className="fixed top-3.5 left-3.5 z-[110] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full backdrop-blur-md border shadow-lg cursor-pointer transition-transform hover:scale-105"
          style={{
            backgroundColor: 'rgba(10, 8, 12, 0.78)',
            borderColor: `${template.palette.accent}80`,
            color: '#FFFFFF',
          }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Details &amp; Order
        </button>

        <div className="w-full h-full flex items-center justify-center">
          {isBespokeTemplateId(template.id) ? (
            <BespokeTemplateStage
              templateId={template.id}
              details={template.sampleData}
              expanded
              onToggleExpand={() => setFullPagePreview(false)}
            />
          ) : (
            <AnimatedEnvelopeStage
              template={template}
              details={template.sampleData}
              experience={experience}
              showMusicControls
              startOpened={false}
              fullPage
              onToggleExpand={() => setFullPagePreview(false)}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => onNavigate('/invitations')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B635E] hover:text-[#1D2420] cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Catalog
      </button>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Interactive Preview */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            {isBespokeTemplateId(template.id) ? (
              <div className="flex items-center justify-between w-full gap-2 px-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8E6D3B]">
                  Interactive Bespoke Preview
                </span>
                <button
                  type="button"
                  onClick={() => setFullPagePreview(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#EFE8DB] text-[#0E4032] hover:bg-[#E5DCCB] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Full Page
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 p-1 bg-[#EFE8DB] rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode('card')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    viewMode === 'card'
                      ? 'bg-white text-[#0E4032] shadow-sm'
                      : 'text-[#545D57] hover:text-[#1D2420]'
                  }`}
                >
                  Invitation Card View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('envelope')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    viewMode === 'envelope'
                      ? 'bg-white text-[#0E4032] shadow-sm'
                      : 'text-[#545D57] hover:text-[#1D2420]'
                  }`}
                >
                  {isMelaVideoStyle(template.animationStyle)
                    ? 'Animated Video Stage'
                    : 'Envelope & Music Experience'}
                </button>
                <button
                  type="button"
                  onClick={() => setFullPagePreview(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md text-[#0E4032] hover:bg-white/70 transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Full Page
                </button>
              </div>
            )}
          </div>

          {isBespokeTemplateId(template.id) ? (
            <BespokeTemplateStage
              templateId={template.id}
              details={template.sampleData}
              onToggleExpand={() => setFullPagePreview(true)}
            />
          ) : viewMode === 'card' ? (
            <InvitationCardRenderer
              template={template}
              details={template.sampleData}
              interactive
            />
          ) : (
            <AnimatedEnvelopeStage
              template={template}
              details={template.sampleData}
              experience={experience}
              showMusicControls
            />
          )}
        </div>

        {/* Right: Specifications & Order CTA */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-xl border border-[#E5DCCB] p-6 sm:p-7 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6B736E]">
              <span>{template.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{template.id}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1D2420] mt-1.5">
              {template.name}
            </h1>
            <div className="mt-3 text-2xl font-semibold text-[#0E4032] tabular-nums">
              {formatPkr(template.pricePkr)}
            </div>
            <p className="mt-3 text-sm text-[#5B635E] leading-relaxed">
              {template.description}
            </p>
          </div>

          <div className="border-t border-[#F0E9DC] pt-5 space-y-3 text-xs text-[#3F4742]">
            <div className="flex items-center gap-2.5">
              <ImageIcon className="w-4 h-4 text-[#B89352] shrink-0" />
              <span>
                {template.supportsPhoto
                  ? 'Photo-Enabled: Supports custom couple or celebrant photo upload'
                  : 'Classic Typography: Pure typographic & botanical layout (no photo upload)'}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#B89352] shrink-0" />
              <span>
                {(() => {
                  const prem = PREMIUM_20_TEMPLATES.find((p) => p.id === template.id);
                  if (prem) {
                    const inner = getInnerModeMeta(prem.id, prem.artwork);
                    return `Opening: ${prem.openingLabel} · Inner View: ${inner.label}`;
                  }
                  const labLabels: Record<string, string> = {
                    'lab-chand-taron': 'Opening: Sky Lantern Release & Fireworks · Inner View: 4-Scene Cinema Reel',
                    'lab-rang-mehndi': 'Opening: Interactive Brass Dhol Beat · Inner View: Saffron Haveli Scrapbook',
                    'lab-jashn-shama': 'Opening: Wax Seal Envelope · Inner View: Ballroom Keyhole Reveal',
                    'lab-sheesh-mahal': 'Opening: Sheesh Mahal Mirror Arch · Inner View: Royal Baraat Showcase',
                    'lab-gulzar-nikkah': 'Opening: Emerald Silk Scroll · Inner View: Live Calligraphy Ink',
                  };
                  if (labLabels[template.id]) return labLabels[template.id];
                  return `Opening Style: ${OPENING_STYLE_LABELS[getTemplateSceneConfig(template).openingStyle]} · ${ANIMATION_LABELS[template.animationStyle] || 'Signature Reveal'}`;
                })()}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Music className="w-4 h-4 text-[#B89352] shrink-0" />
              <span>
                Curated Audio: {musicEngine.getPresetLabel(template.musicPreset, template.category)}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#B89352] shrink-0" />
              <span>Includes interactive Google Maps &amp; WhatsApp RSVP buttons</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-[#B89352] shrink-0" />
              <span>Private one-time edit link sent after manual payment verification</span>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate(`/customize/${template.id}`)}
              className="w-full py-3 px-5 text-sm font-semibold border border-[#B89352] bg-[#FAF4E8] text-[#6B4F1F] hover:bg-[#F3E7CE] rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Customize This Design
            </button>
            <button
              type="button"
              onClick={() => onNavigate(`/order/${template.id}`)}
              className="w-full py-3.5 px-5 text-sm font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Order This Invitation ({formatPkr(template.pricePkr)})
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-center text-[#6B736E]">
              Manual payment via JazzCash, Easypaisa, or Bank Transfer
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
