import React, { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, ShieldAlert } from 'lucide-react';
import type { InvitationCategory, OrderStatus, PaymentMethod, PaymentStatus, SiteSettings } from '../types';
import { api, formatPkr, normalizeWhatsappHref } from '../utils/api';

interface PaymentInstructionsPageProps {
  orderId: string;
  settings: SiteSettings | null;
  onNavigate: (path: string) => void;
}

interface OrderSummary {
  id: string;
  customerName: string;
  category: InvitationCategory;
  templateId: string;
  templateName: string;
  supportsPhoto: boolean;
  pricePkr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
}

export const PaymentInstructionsPage: React.FC<PaymentInstructionsPageProps> = ({
  orderId,
  settings,
  onNavigate,
}) => {
  const [summary, setSummary] = useState<OrderSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getPaymentSummary(orderId)
      .then((res) => {
        if (active) setSummary(res.order);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Order not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  const copyText = async (key: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#5B635E]">
        Loading order &amp; payment instructions...
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold">Order Not Found</h1>
        <p className="mt-2 text-sm text-[#5B635E]">{error || 'Please verify your Order ID.'}</p>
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

  const whatsappMessage = `Assalam-o-Alaikum INVORA! I have placed an invitation order.\nOrder ID: ${summary.id}\nTemplate: ${summary.templateName} (${summary.category})\nAmount: ${formatPkr(summary.pricePkr)}\nPreferred Method: ${summary.paymentMethod}\nPlease find my payment screenshot/reference attached.`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="bg-white rounded-2xl border border-[#E5DCCB] p-6 sm:p-9 space-y-7">
        <div className="border-b border-[#E5DCCB] pb-5">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
            Order Received · Manual Payment Required
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1D2420] mt-1.5">
            Complete Your Payment
          </h1>
          <p className="mt-2 text-sm text-[#5B635E]">
            Your order is currently <strong className="text-[#9A6700]">{summary.paymentStatus}</strong>. Transfer the total below and send your payment proof on WhatsApp so our studio can verify it and send your private one-time edit link.
          </p>
        </div>

        {/* Order Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF7F2] rounded-xl border border-[#E5DCCB] p-5 text-sm">
          <div>
            <div className="text-xs text-[#6B736E]">Order ID</div>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="font-mono font-semibold text-[#0E4032]">{summary.id}</span>
              <button
                type="button"
                onClick={() => copyText('orderId', summary.id)}
                className="text-xs text-[#6B736E] hover:text-[#1D2420] inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'orderId' ? <Check className="w-3.5 h-3.5 text-[#0E4032]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B736E]">Total Amount</div>
            <div className="mt-0.5 text-lg font-semibold text-[#0E4032] tabular-nums">
              {formatPkr(summary.pricePkr)}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B736E]">Selected Template</div>
            <div className="mt-0.5 font-medium">
              {summary.templateName} ({summary.category})
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B736E]">Customer</div>
            <div className="mt-0.5 font-medium">{summary.customerName}</div>
          </div>
        </div>

        {/* Manual Account Details */}
        {settings && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
              Official INVORA Payment Accounts
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-[#E5DCCB] bg-[#FAF7F2]/60 space-y-1.5">
                <div className="font-semibold text-sm text-[#0E4032]">JazzCash</div>
                <div className="text-[#5B635E]">{settings.jazzcashTitle}</div>
                <div className="font-mono font-semibold text-[#1D2420]">{settings.jazzcashNumber}</div>
                <button
                  type="button"
                  onClick={() => copyText('jc', settings.jazzcashNumber)}
                  className="pt-1 inline-flex items-center gap-1 font-semibold text-[#0E4032] hover:underline cursor-pointer"
                >
                  {copiedKey === 'jc' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'jc' ? 'Copied' : 'Copy Number'}
                </button>
              </div>

              <div className="p-4 rounded-xl border border-[#E5DCCB] bg-[#FAF7F2]/60 space-y-1.5">
                <div className="font-semibold text-sm text-[#0E4032]">Easypaisa</div>
                <div className="text-[#5B635E]">{settings.easypaisaTitle}</div>
                <div className="font-mono font-semibold text-[#1D2420]">{settings.easypaisaNumber}</div>
                <button
                  type="button"
                  onClick={() => copyText('ep', settings.easypaisaNumber)}
                  className="pt-1 inline-flex items-center gap-1 font-semibold text-[#0E4032] hover:underline cursor-pointer"
                >
                  {copiedKey === 'ep' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'ep' ? 'Copied' : 'Copy Number'}
                </button>
              </div>

              <div className="p-4 rounded-xl border border-[#E5DCCB] bg-[#FAF7F2]/60 space-y-1.5">
                <div className="font-semibold text-sm text-[#0E4032]">Bank Transfer</div>
                <div className="font-medium text-[#1D2420]">{settings.bankName}</div>
                <div className="text-[#5B635E]">{settings.bankAccountTitle}</div>
                <div className="font-mono font-semibold text-[#1D2420] break-all">{settings.bankAccountNumber}</div>
                <div className="font-mono text-[11px] text-[#5B635E] break-all">IBAN: {settings.bankIban}</div>
                <button
                  type="button"
                  onClick={() => copyText('bank', settings.bankIban || settings.bankAccountNumber)}
                  className="pt-1 inline-flex items-center gap-1 font-semibold text-[#0E4032] hover:underline cursor-pointer"
                >
                  {copiedKey === 'bank' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'bank' ? 'Copied' : 'Copy IBAN'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notice: Manual Verification */}
        <div className="p-4 rounded-xl bg-[#FEF9EC] border border-[#EAD498] flex items-start gap-3 text-xs text-[#6B4E08]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Manual Verification Notice:</strong> INVORA does not auto-verify payments. Once you send your screenshot or Transaction ID on WhatsApp, our team manually verifies your transfer and sends your private one-time Edit Link.
          </div>
        </div>

        {/* WhatsApp CTA */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          {settings && (
            <a
              href={normalizeWhatsappHref(settings.whatsappNumber, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Send Payment Proof on WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/invitations')}
            className="py-3.5 px-5 text-sm font-semibold border border-[#D4C5AA] text-[#1D2420] hover:bg-[#FAF7F2] rounded-lg transition-colors cursor-pointer"
          >
            Back to Catalog
          </button>
        </div>
      </div>
    </div>
  );
};
