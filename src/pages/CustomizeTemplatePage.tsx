import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Save, Sparkles } from 'lucide-react';
import type { InvitationDetails, InvitationTemplate } from '../types';
import { formatPkr } from '../utils/api';
import { loadCustomizeDraft, saveCustomizeDraft } from '../utils/customizeDraft';
import { InvitationFormFields } from '../components/invitation/InvitationFormFields';
import { InvitationCardRenderer } from '../components/templates/InvitationCardRenderer';
import { BespokeTemplateStage, isBespokeTemplateId } from '../components/invitation/BespokeTemplateStage';

interface CustomizeTemplatePageProps {
  template: InvitationTemplate | null;
  loading: boolean;
  onNavigate: (path: string) => void;
}

export const CustomizeTemplatePage: React.FC<CustomizeTemplatePageProps> = ({
  template,
  loading,
  onNavigate,
}) => {
  const [details, setDetails] = useState<InvitationDetails>({
    eventTitle: '',
    eventDate: '',
    eventTime: '',
    venueName: '',
    venueAddress: '',
    message: '',
    contactWhatsapp: '',
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!template) return;
    const existing = loadCustomizeDraft(template.id);
    setDetails(existing ? { ...template.sampleData, ...existing } : { ...template.sampleData });
  }, [template?.id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center text-sm text-[#5B635E]">
        Loading customization studio...
      </div>
    );
  }

  if (!template) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#1D2420]">Template Not Found</h1>
        <p className="text-sm text-[#5B635E]">Please choose a template from our catalog to customize.</p>
        <button
          type="button"
          onClick={() => onNavigate('/invitations')}
          className="px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const bespoke = isBespokeTemplateId(template.id);

  const handleSave = () => {
    saveCustomizeDraft(template.id, details);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleSaveAndOrder = () => {
    saveCustomizeDraft(template.id, details);
    onNavigate(`/order/${template.id}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate(`/template/${template.id}`)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B635E] hover:text-[#1D2420] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Preview
        </button>

        <div className="text-xs text-[#6B736E]">
          {template.category} · <span className="font-semibold text-[#0E4032]">{formatPkr(template.pricePkr)}</span>
        </div>
      </div>

      <div className="mt-4 pb-6 border-b border-[#E5DCCB] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
            <Sparkles className="w-3.5 h-3.5" />
            Live Customization Studio
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1D2420] mt-1">
            Customize {template.name}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5B635E]">
            Apne naam, date, venue aur message yahan likhein — live preview foran update hota hai. Save kar ke seedha Order Now par jayein!
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-[#D4C5AA] text-[#1D2420] bg-white hover:bg-[#FAF7F2] rounded-lg cursor-pointer whitespace-nowrap"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5 text-[#0E4032]" /> : <Save className="w-3.5 h-3.5" />}
            {savedNotice ? 'Saved!' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={handleSaveAndOrder}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer whitespace-nowrap"
          >
            Order Now
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Instant Live Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#8E6D3B] mb-2.5 text-center">
            Instant Live Preview
          </div>
          {bespoke ? (
            <BespokeTemplateStage templateId={template.id} details={details} startOpen />
          ) : (
            <InvitationCardRenderer template={template} details={details} interactive />
          )}
        </div>

        {/* Right: Editable Fields Form */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5DCCB] p-5 sm:p-7 space-y-6">
          <InvitationFormFields
            category={template.category}
            supportsPhoto={template.supportsPhoto}
            value={details}
            onChange={setDetails}
          />

          <div className="pt-4 border-t border-[#F0E9DC] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 py-3 px-4 text-xs font-semibold border border-[#D4C5AA] text-[#1D2420] hover:bg-[#FAF7F2] rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {savedNotice ? <Check className="w-4 h-4 text-[#0E4032]" /> : <Save className="w-4 h-4" />}
              {savedNotice ? 'Changes Saved!' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={handleSaveAndOrder}
              className="flex-1 py-3 px-5 text-sm font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Save &amp; Order Now ({formatPkr(template.pricePkr)})
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
