import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, Lock, Maximize2, ShieldCheck } from 'lucide-react';
import type { InvitationCategory, InvitationDetails, InvitationTemplate, SiteSettings } from '../types';
import { api, normalizeWhatsappHref } from '../utils/api';
import { InvitationFormFields } from '../components/invitation/InvitationFormFields';
import { InvitationCardRenderer } from '../components/templates/InvitationCardRenderer';
import { AnimatedEnvelopeStage } from '../components/invitation/AnimatedEnvelopeStage';
import { isMelaVideoStyle } from '../utils/melaArtworks';

interface CustomerEditPageProps {
  token: string;
  settings: SiteSettings | null;
  onNavigate: (path: string) => void;
}

export const CustomerEditPage: React.FC<CustomerEditPageProps> = ({
  token,
  settings,
  onNavigate,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [category, setCategory] = useState<InvitationCategory>('Wedding');
  const [expiresAt, setExpiresAt] = useState('');
  const [template, setTemplate] = useState<InvitationTemplate | null>(null);
  const [details, setDetails] = useState<InvitationDetails | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedMessage, setSavedMessage] = useState('');
  const [previewMode, setPreviewMode] = useState<'card' | 'envelope'>('card');
  const [fullPagePreview, setFullPagePreview] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getEditPayload(token)
      .then((res) => {
        if (!active) return;
        setOrderId(res.orderId);
        setCustomerName(res.customerName);
        setCategory(res.category);
        setExpiresAt(res.expiresAt);
        setTemplate(res.template);
        setDetails(res.invitationData);
        if (isMelaVideoStyle(res.template.animationStyle)) {
          setPreviewMode('envelope');
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'This private one-time edit link is invalid, expired, or has already been used.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details || !template) return;
    setSaveError('');
    setSaving(true);
    try {
      const payload: InvitationDetails = {
        ...details,
        photoUrl: template.supportsPhoto ? details.photoUrl : undefined,
      };
      const res = await api.saveEditChanges(token, payload);
      setDetails(payload);
      setSavedMessage(res.message);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Could not save your changes. Please check your details and try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-[#5B635E]">
        Verifying your private one-time edit link...
      </div>
    );
  }

  // Full-Page Edge-to-Edge Preview Overlay (available both while editing AND after saving)
  if (fullPagePreview && template && details) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <button
          type="button"
          onClick={() => setFullPagePreview(false)}
          className="fixed top-3.5 left-3.5 z-50 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg backdrop-blur-md border shadow-md cursor-pointer transition-transform hover:scale-105"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            borderColor: `${template.palette.accent}80`,
            color: '#FFFFFF',
          }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {savedMessage ? 'Back to Summary' : 'Back to Editor'}
        </button>

        <AnimatedEnvelopeStage
          template={template}
          details={details}
          experience={settings?.experience}
          showMusicControls
          startOpened={false}
          fullPage
        />
      </div>
    );
  }

  // Confirmation + After-Edit Live Invitation Preview state after saving
  if (savedMessage && template && details) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <div className="bg-white rounded-2xl border border-[#C8DFD1] p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#E9F5EE] text-[#0E4032] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0E4032]">
            Order {orderId} · Under Review
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1D2420]">
            Changes Saved &amp; Link Closed
          </h1>
          <p className="text-sm sm:text-base text-[#3E4741] leading-relaxed max-w-xl mx-auto">
            {savedMessage}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setFullPagePreview(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#B89352] text-white hover:bg-[#9C793D] rounded-lg transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              View Full-Page After-Edit Preview
            </button>
            {settings && (
              <a
                href={normalizeWhatsappHref(
                  settings.whatsappNumber,
                  `Assalam-o-Alaikum INVORA, I have saved my invitation details for Order ${orderId} and it is now pending review.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white rounded-lg"
              >
                Message INVORA on WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-5 py-2.5 text-xs font-semibold border border-[#D4C5AA] rounded-lg cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
              After-Edit Preview
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D2420] mt-1">
              How Your Final Invitation Looks
            </h2>
          </div>
          <AnimatedEnvelopeStage
            template={template}
            details={details}
            experience={settings?.experience}
            showMusicControls
            startOpened
          />
        </div>
      </div>
    );
  }

  // Invalid / Expired / Revoked / Already-Used Token State
  if (error || !template || !details) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white rounded-2xl border border-[#E8D5D5] p-7 sm:p-10 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1D2420]">
            Private Edit Link Unavailable
          </h1>
          <p className="text-sm text-[#5B635E] leading-relaxed">{error}</p>
          {settings && (
            <div className="pt-3">
              <a
                href={normalizeWhatsappHref(
                  settings.whatsappNumber,
                  'Assalam-o-Alaikum INVORA, I need assistance with my private invitation edit link.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white rounded-lg"
              >
                Request Assistance on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="p-4 rounded-xl bg-[#EEF5F0] border border-[#C8DFD1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[#0E4032] shrink-0 mt-0.5 sm:mt-0" />
          <div className="text-xs text-[#244334]">
            <strong>Private One-Time Edit Session for {customerName}</strong> (Order{' '}
            <span className="font-mono font-semibold">{orderId}</span>). Once you click{' '}
            <strong>Save Changes</strong>, this link closes permanently and your invitation enters INVORA Review.
          </div>
        </div>
        <div className="text-[11px] font-mono text-[#4B6B5A] shrink-0">
          Expires {new Date(expiresAt).toLocaleDateString('en-PK')}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSaveChanges}
          className="lg:col-span-6 bg-white rounded-xl border border-[#E5DCCB] p-5 sm:p-7 space-y-6"
        >
          <div className="border-b border-[#F0E9DC] pb-4">
            <div className="text-xs uppercase tracking-[0.2em] text-[#8E6D3B] font-semibold">
              {category} · {template.name}
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#1D2420] mt-1">
              Edit Your Invitation Details
            </h1>
          </div>

          <InvitationFormFields
            category={category}
            supportsPhoto={template.supportsPhoto}
            value={details}
            onChange={setDetails}
          />

          {saveError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
              {saveError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFullPagePreview(true)}
              className="w-full py-3.5 px-4 text-xs sm:text-sm font-semibold border border-[#B89352] text-[#7A5B27] hover:bg-[#FAF6EE] rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
              Full-Page Preview
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 px-5 text-sm font-semibold bg-[#0E4032] text-white hover:bg-[#145542] disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving &amp; Closing Link...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
          <p className="text-[11px] text-center text-[#6B736E]">
            Tip: Click Full-Page Preview anytime to see how your final edited invite will look edge-to-edge before saving.
          </p>
        </form>

        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#8E6D3B]">
              After-Edit Live Preview
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#EFE8DB] rounded-lg">
              <button
                type="button"
                onClick={() => setPreviewMode('card')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  previewMode === 'card'
                    ? 'bg-white text-[#0E4032] shadow-sm'
                    : 'text-[#545D57] hover:text-[#1D2420]'
                }`}
              >
                Card Preview
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('envelope')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  previewMode === 'envelope'
                    ? 'bg-white text-[#0E4032] shadow-sm'
                    : 'text-[#545D57] hover:text-[#1D2420]'
                }`}
              >
                Envelope &amp; Music
              </button>
              <button
                type="button"
                onClick={() => setFullPagePreview(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md text-[#0E4032] hover:bg-white/70 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                Full Screen
              </button>
            </div>
          </div>

          {previewMode === 'card' ? (
            <InvitationCardRenderer template={template} details={details} interactive />
          ) : (
            <AnimatedEnvelopeStage
              template={template}
              details={details}
              experience={settings?.experience}
              showMusicControls
            />
          )}
        </div>
      </div>
    </div>
  );
};
