import React from 'react';
import type { SiteSettings } from '../../types';
import { normalizeTelegramHref, normalizeWhatsappHref } from '../../utils/api';

interface FloatingSupportWidgetProps {
  settings: SiteSettings | null;
  hidden?: boolean;
}

const DEFAULT_WHATSAPP_MSG =
  'Assalam-o-Alaikum Invora! I have a question about an invitation card.';

export const FloatingSupportWidget: React.FC<FloatingSupportWidgetProps> = ({
  settings,
  hidden = false,
}) => {
  if (hidden || !settings) return null;

  const cleanWhatsapp = (settings.whatsappNumber || '').replace(/[^0-9]/g, '');
  const showWhatsapp = settings.whatsappEnabled !== false && cleanWhatsapp.length > 0;

  const cleanTelegram = (settings.telegramUsername || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/\s+/g, '');
  const showTelegram = settings.telegramEnabled !== false && cleanTelegram.length > 0;

  if (!showWhatsapp && !showTelegram) return null;

  const whatsappHref = normalizeWhatsappHref(
    cleanWhatsapp,
    settings.whatsappMessage?.trim() || DEFAULT_WHATSAPP_MSG,
  );
  const telegramHref = normalizeTelegramHref(cleanTelegram);

  return (
    <div
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5"
      aria-label="Customer support chat links"
    >
      {showTelegram && (
        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on Telegram Support"
          title="Telegram Support"
          className="group relative flex items-center justify-center w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#229ED9] hover:bg-[#1A8BC2] text-white shadow-[0_8px_24px_rgba(34,158,217,0.38)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#229ED9]"
        >
          <span className="pointer-events-none hidden sm:block absolute right-full mr-3 px-2.5 py-1 rounded-md bg-[#1D2420] text-white text-[11px] font-medium whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-md">
            Telegram Support
          </span>
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6 -ml-0.5"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M21.94 4.66a1.1 1.1 0 0 0-1.15-.18L2.76 11.7a1.06 1.06 0 0 0 .06 1.98l4.46 1.47 1.72 5.42a.9.9 0 0 0 1.5.36l2.53-2.56 4.46 3.31a1.1 1.1 0 0 0 1.72-.66l2.92-15.12a1.09 1.09 0 0 0-.19-1.24ZM9.42 14.37l-.34 3.55-1.17-3.68 9.95-6.4-8.44 6.53Z" />
          </svg>
        </a>
      )}

      {showWhatsapp && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp Support"
          title="WhatsApp Support"
          className="group relative flex items-center justify-center w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-[0_8px_24px_rgba(37,211,102,0.4)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#25D366]"
        >
          <span className="pointer-events-none hidden sm:block absolute right-full mr-3 px-2.5 py-1 rounded-md bg-[#1D2420] text-white text-[11px] font-medium whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-md">
            WhatsApp Support
          </span>
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.51 2 2 6.48 2 11.98c0 1.93.55 3.79 1.59 5.4L2.5 21.5l4.26-1.1A10.02 10.02 0 0 0 12.04 22C17.56 22 22 17.52 22 12.02 22 6.48 17.56 2 12.04 2Zm5.83 14.17c-.24.68-1.41 1.3-1.95 1.38-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.78-.37.2 0 .39 0 .56.01.18.01.42-.07.66.51.24.59.83 2.04.9 2.19.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.63.18.3.79 1.31 1.7 2.12 1.17 1.04 2.16 1.37 2.47 1.52.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.96.3.15.5.22.57.35.08.13.08.73-.17 1.41Z" />
          </svg>
        </a>
      )}
    </div>
  );
};
