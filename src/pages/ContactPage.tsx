import React from 'react';
import { Mail, MessageCircle, Send, ShieldCheck } from 'lucide-react';
import type { InvitationTemplate, SiteSettings } from '../types';
import { normalizeTelegramHref, normalizeWhatsappHref } from '../utils/api';

interface ContactPageProps {
  templates?: InvitationTemplate[];
  settings: SiteSettings | null;
  onNavigate: (path: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ templates, settings, onNavigate }) => {
  const showWhatsapp = Boolean(
    settings && settings.whatsappEnabled !== false && settings.whatsappNumber.trim(),
  );
  const showTelegram = Boolean(
    settings && settings.telegramEnabled !== false && settings.telegramUsername.trim(),
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
          INVORA Concierge · Pakistan
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1D2420] mt-2">
          Contact Us
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#5B635E] leading-relaxed">
          Need help selecting a design, verifying your JazzCash/Easypaisa/Bank transfer, or requesting a replacement edit link? Reach our studio directly via WhatsApp or Telegram.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 sm:p-7 space-y-4">
          <div className="w-10 h-10 rounded-lg bg-[#E9F5EE] text-[#0E4032] flex items-center justify-center">
            <MessageCircle className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
            Instant Support &amp; Payment Verification
          </h2>
          <p className="text-sm text-[#5B635E] leading-relaxed">
            Share your Order ID and payment screenshot to receive your private one-time Edit Link.
          </p>
          {settings && (
            <div className="pt-2 space-y-3">
              {showWhatsapp && (
                <div className="font-mono text-sm font-semibold text-[#0E4032]">
                  {settings.whatsappDisplay || settings.whatsappNumber}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2.5">
                {showWhatsapp && (
                  <a
                    href={normalizeWhatsappHref(
                      settings.whatsappNumber,
                      settings.whatsappMessage ||
                        'Assalam-o-Alaikum Invora! I have a question about an invitation card.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Open WhatsApp Chat
                  </a>
                )}
                {showTelegram && (
                  <a
                    href={normalizeTelegramHref(settings.telegramUsername)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#229ED9] text-white hover:bg-[#1A8BC2] rounded-lg transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Telegram Support
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 sm:p-7 space-y-4">
          <div className="w-10 h-10 rounded-lg bg-[#F5EFE2] text-[#8E6D3B] flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
            Studio Inquiries
          </h2>
          <p className="text-sm text-[#5B635E] leading-relaxed">
            For bespoke event suites or corporate gatherings across Lahore, Karachi, and Islamabad.
          </p>
          {settings && (
            <div className="pt-2 space-y-3">
              <div className="font-mono text-sm font-medium text-[#1D2420]">
                {settings.supportEmail}
              </div>
              {settings.contactAddress && (
                <div className="text-xs text-[#5B635E]">{settings.contactAddress}</div>
              )}
              {settings.contactHours && (
                <div className="text-xs text-[#5B635E]">{settings.contactHours}</div>
              )}
              <button
                type="button"
                onClick={() => onNavigate('/invitations')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold border border-[#D4C5AA] text-[#1D2420] hover:bg-[#FAF7F2] rounded-lg transition-colors cursor-pointer"
              >
                {templates && templates.length > 0
                  ? `Browse All ${templates.length} Designs`
                  : 'Browse All Designs'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 p-6 rounded-xl bg-[#F3EDE2] border border-[#E5DCCB] flex items-start gap-3.5 text-xs sm:text-sm text-[#4D5650]">
        <ShieldCheck className="w-5 h-5 text-[#0E4032] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[#1D2420]">How INVORA protects your invitation:</strong> Only verified orders receive private single-use Edit Links, and final public invitation links are activated exclusively by our studio after reviewing your saved event details.
        </div>
      </div>
    </div>
  );
};
