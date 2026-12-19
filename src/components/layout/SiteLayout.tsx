import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { SiteSettings } from '../../types';
import { normalizeTelegramHref, normalizeWhatsappHref } from '../../utils/api';
import { FloatingSupportWidget } from './FloatingSupportWidget';

interface SiteLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  settings: SiteSettings | null;
  hideFloatingSupport?: boolean;
  children: React.ReactNode;
}

export const SiteLayout: React.FC<SiteLayoutProps> = ({
  currentPath,
  onNavigate,
  settings,
  hideFloatingSupport = false,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Invitations', path: '/invitations' },
    { label: 'Wedding', path: '/wedding' },
    { label: 'Mehndi', path: '/mehndi' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1D2420]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E5DCCB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single clean wordmark */}
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.16em] text-[#0E4032] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4032] rounded"
          >
            INVORA
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4D5650]">
            {navItems.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleNav(e, item.path)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b ${
                    active
                      ? 'text-[#0E4032] border-[#B89352] font-semibold'
                      : 'border-transparent hover:text-[#1D2420] hover:border-[#D3C4A8]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action + Mobile toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/invitations')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0E4032] hover:bg-[#145542] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Invitations
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-[#1D2420] hover:bg-[#EFE8DB] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E5DCCB] bg-[#FAF7F2] px-4 py-4 space-y-1">
            {[
              ...navItems,
              { label: 'Birthday', path: '/birthday' },
              { label: 'Engagement', path: '/engagement' },
              { label: 'Anniversary', path: '/anniversary' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  currentPath === item.path
                    ? 'bg-[#EFE8DB] text-[#0E4032] font-semibold'
                    : 'text-[#3F4742] hover:bg-[#F3EDE2]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('/invitations');
                }}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0E4032] rounded-lg cursor-pointer"
              >
                Browse All Templates
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#E5DCCB] bg-[#F3EDE2] text-[#3E4741]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="font-display text-2xl font-semibold tracking-[0.16em] text-[#0E4032]">
              INVORA
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5B635E]">
              Every Celebration Deserves a Beautiful Invitation. Handcrafted digital stationery for weddings and milestone gatherings across Pakistan.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0E4032]">
              Collections
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {(settings?.categories && settings.categories.length > 0
                ? [...settings.categories]
                    .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
                    .map((c) => ({
                      label: `${c.name} Invitations`,
                      path:
                        c.id === 'Party'
                          ? '/invitations?category=Party'
                          : `/${c.id.toLowerCase()}`,
                    }))
                : [
                    { label: 'Wedding Invitations', path: '/wedding' },
                    { label: 'Mehndi Invitations', path: '/mehndi' },
                    { label: 'Birthday Invitations', path: '/birthday' },
                    { label: 'Engagement Invitations', path: '/engagement' },
                    { label: 'Anniversary Invitations', path: '/anniversary' },
                    { label: 'Party Invitations', path: '/invitations?category=Party' },
                  ]
              ).map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => handleNav(e, link.path)}
                    className="hover:text-[#0E4032] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0E4032]">
              Studio &amp; Support
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href="/invitations"
                  onClick={(e) => handleNav(e, '/invitations')}
                  className="hover:text-[#0E4032] transition-colors"
                >
                  Browse All Designs
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleNav(e, '/contact')}
                  className="hover:text-[#0E4032] transition-colors"
                >
                  Contact Concierge
                </a>
              </li>
              {settings && settings.whatsappEnabled !== false && settings.whatsappNumber && (
                <li>
                  <a
                    href={normalizeWhatsappHref(
                      settings.whatsappNumber,
                      settings.whatsappMessage ||
                        'Assalam-o-Alaikum Invora! I have a question about an invitation card.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0E4032] transition-colors"
                  >
                    WhatsApp ({settings.whatsappDisplay || settings.whatsappNumber})
                  </a>
                </li>
              )}
              {settings && settings.telegramEnabled !== false && settings.telegramUsername && (
                <li>
                  <a
                    href={normalizeTelegramHref(settings.telegramUsername)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0E4032] transition-colors"
                  >
                    Telegram (@{settings.telegramUsername.replace(/^@+/, '')})
                  </a>
                </li>
              )}
              <li>
                <a
                  href="/admin/login"
                  onClick={(e) => handleNav(e, '/admin/login')}
                  className="hover:text-[#0E4032] transition-colors"
                >
                  Studio Admin Portal
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0E4032]">
              Policies
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="hover:text-[#0E4032] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="hover:text-[#0E4032] transition-colors cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#6B736E]">
              Payments accepted manually via JazzCash, Easypaisa &amp; Bank Transfer in PKR.
            </p>
          </div>
        </div>

        <div className="border-t border-[#E5DCCB] py-4 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B736E]">
            <span>&copy; {new Date().getFullYear()} INVORA Studio Pakistan. All rights reserved.</span>
            <span>Handcrafted Digital Invitations</span>
          </div>
        </div>
      </footer>

      {/* Privacy / Terms Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF7F2] border border-[#E5DCCB] rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DCCB] pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#0E4032]">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg hover:bg-[#EFE8DB] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 text-sm text-[#4D5650] space-y-3 leading-relaxed max-h-[60vh] overflow-y-auto">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    INVORA collects only the event details, contact WhatsApp number, and optional uploaded celebration photo needed to design and publish your invitation.
                  </p>
                  <p>
                    Private edit links use cryptographically random single-use tokens that permanently close once your edits are saved. Public invitations remain view-only and are activated exclusively by INVORA after your review.
                  </p>
                  <p>
                    We never sell customer contact numbers or private event details to third parties.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All invitation orders are confirmed after manual verification of your JazzCash, Easypaisa, or Bank Transfer payment receipt submitted via WhatsApp.
                  </p>
                  <p>
                    Once payment is verified, you receive a private one-time edit link to finalize your event details. After saving, INVORA reviews and activates your public invitation link.
                  </p>
                  <p>
                    Pricing is listed in Pakistani Rupees (PKR). Please ensure venue names, dates, and Google Maps links are accurate prior to saving.
                  </p>
                </>
              )}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      <FloatingSupportWidget settings={settings} hidden={hideFloatingSupport} />
    </div>
  );
};
