import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import type { InvitationDetails, InvitationTemplate, PaymentMethod } from '../types';
import { api, formatPkr } from '../utils/api';
import { clearCustomizeDraft, loadCustomizeDraft } from '../utils/customizeDraft';
import { InvitationFormFields } from '../components/invitation/InvitationFormFields';
import { InvitationCardRenderer } from '../components/templates/InvitationCardRenderer';
import { BespokeTemplateStage, isBespokeTemplateId } from '../components/invitation/BespokeTemplateStage';

interface OrderPageProps {
  templates: InvitationTemplate[];
  initialTemplateId?: string;
  onNavigate: (path: string) => void;
}

export const OrderPage: React.FC<OrderPageProps> = ({
  templates,
  initialTemplateId,
  onNavigate,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialTemplateId || templates[0]?.id || '',
  );

  const selectedTemplate =
    templates.find((t) => t.id === selectedId) || templates[0] || null;

  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('JazzCash');
  const [details, setDetails] = useState<InvitationDetails>(() =>
    selectedTemplate
      ? { ...selectedTemplate.sampleData }
      : {
          eventTitle: '',
          eventDate: '',
          eventTime: '',
          venueName: '',
          venueAddress: '',
          message: '',
          contactWhatsapp: '',
        },
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [draftLoaded, setDraftLoaded] = useState(false);

  useEffect(() => {
    if (initialTemplateId && templates.some((t) => t.id === initialTemplateId)) {
      setSelectedId(initialTemplateId);
    }
  }, [initialTemplateId, templates]);

  useEffect(() => {
    if (!selectedTemplate) return;
    const draft = loadCustomizeDraft(selectedTemplate.id);
    if (draft) {
      setDetails({
        ...selectedTemplate.sampleData,
        ...draft,
        photoUrl: selectedTemplate.supportsPhoto
          ? draft.photoUrl || selectedTemplate.sampleData.photoUrl
          : undefined,
      });
      setDraftLoaded(true);
    } else {
      setDetails((prev) => ({
        ...selectedTemplate.sampleData,
        photoUrl: selectedTemplate.supportsPhoto
          ? prev.photoUrl || selectedTemplate.sampleData.photoUrl
          : undefined,
      }));
      setDraftLoaded(false);
    }
  }, [selectedTemplate?.id]);

  if (!selectedTemplate) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#5B635E]">
        Loading templates...
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload: InvitationDetails = {
        ...details,
        photoUrl: selectedTemplate.supportsPhoto ? details.photoUrl : undefined,
      };
      const res = await api.createOrder({
        customerName,
        customerWhatsapp,
        templateId: selectedTemplate.id,
        paymentMethod,
        invitationData: payload,
      });
      clearCustomizeDraft(selectedTemplate.id);
      onNavigate(`/payment/${res.order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => onNavigate(`/template/${selectedTemplate.id}`)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B635E] hover:text-[#1D2420] cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Preview
      </button>

      <div className="mt-4 pb-6 border-b border-[#E5DCCB] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
            Customize &amp; Place Order
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1D2420] mt-1">
            Personalize Your Invitation
          </h1>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-xs text-[#6B736E]">{selectedTemplate.category} · {selectedTemplate.name}</div>
          <div className="text-xl font-semibold text-[#0E4032] tabular-nums">
            Total: {formatPkr(selectedTemplate.pricePkr)}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white rounded-xl border border-[#E5DCCB] p-5 sm:p-7 space-y-6"
        >
          {/* Template Switcher */}
          <div>
            <label className="block text-xs font-semibold text-[#3B443E] mb-1.5">
              Selected Template
            </label>
            <select
              value={selectedTemplate.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD2BF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E4032]/25"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.category} — {t.name} ({formatPkr(t.pricePkr)}{t.supportsPhoto ? ' · Photo' : ''})
                </option>
              ))}
            </select>
          </div>

          {draftLoaded && (
            <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#065F46] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your saved customizations from the Customize screen are pre-filled below.</span>
            </div>
          )}

          <InvitationFormFields
            category={selectedTemplate.category}
            supportsPhoto={selectedTemplate.supportsPhoto}
            value={details}
            onChange={setDetails}
            showCustomerInfo
            customerName={customerName}
            customerWhatsapp={customerWhatsapp}
            onCustomerChange={(name, wa) => {
              setCustomerName(name);
              setCustomerWhatsapp(wa);
              if (!details.contactWhatsapp) {
                setDetails((prev) => ({ ...prev, contactWhatsapp: wa }));
              }
            }}
          />

          {/* Preferred Manual Payment Method */}
          <div className="pt-4 border-t border-[#E5DCCB]">
            <label className="block text-xs font-semibold text-[#3B443E] mb-2">
              Preferred Manual Payment Method *
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(['JazzCash', 'Easypaisa', 'Bank Transfer'] as PaymentMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-2.5 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    paymentMethod === method
                      ? 'bg-[#0E4032] text-white border-[#0E4032]'
                      : 'bg-white text-[#3F4742] border-[#DCD2BF] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#6B736E]">
              Payment details and WhatsApp proof instructions will appear on the next screen.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-5 text-sm font-semibold bg-[#0E4032] text-white hover:bg-[#145542] disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Order...
              </>
            ) : (
              <>
                Proceed to Payment Instructions ({formatPkr(selectedTemplate.pricePkr)})
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Right: Sticky Live Preview */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#5B635E]">
            <span className="font-semibold uppercase tracking-wider text-[#8E6D3B]">
              Live Invitation Preview
            </span>
            <span>Updates as you type</span>
          </div>
          {isBespokeTemplateId(selectedTemplate.id) ? (
            <BespokeTemplateStage
              templateId={selectedTemplate.id}
              details={details}
              startOpen
            />
          ) : (
            <InvitationCardRenderer
              template={selectedTemplate}
              details={details}
              interactive
            />
          )}
        </div>
      </div>
    </div>
  );
};
