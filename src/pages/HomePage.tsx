import React from 'react';
import { ArrowRight, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import type { InvitationCategory, InvitationTemplate, SiteSettings } from '../types';
import { ALL_CATEGORIES } from '../types';
import { formatPkr, normalizeWhatsappHref } from '../utils/api';
import { InvitationCardRenderer } from '../components/templates/InvitationCardRenderer';

const CATEGORY_ROUTE: Record<InvitationCategory, string> = {
  Wedding: '/wedding',
  Mehndi: '/mehndi',
  Birthday: '/birthday',
  Engagement: '/engagement',
  Anniversary: '/anniversary',
  Party: '/invitations?category=Party',
};

const CATEGORY_COPY: Record<InvitationCategory, string> = {
  Wedding: 'Nikkah, Barat & Valima suites crafted in ivory, gold, and emerald.',
  Mehndi: 'Marigold garlands, dholki beats, and glowing evening lantern designs.',
  Birthday: 'Boutique milestone soirées, peony watercolors, and keepsake portraits.',
  Engagement: 'Baat Pakki & ring ceremony invitations with delicate floral crests.',
  Anniversary: 'Heirloom jubilee keepsakes celebrating enduring milestones.',
  Party: 'Evening dinner and celebratory gatherings.',
};


interface HomePageProps {
  templates: InvitationTemplate[];
  settings: SiteSettings | null;
  loading?: boolean;
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  templates,
  settings,
  loading = false,
  onNavigate,
}) => {
  const isInitialLoading = loading && templates.length === 0;
  const lowestPrice = templates.length ? Math.min(...templates.map((t) => t.pricePkr)) : 1500;
  const newCount = templates.filter(
    (t) =>
      t.collection === 'new' ||
      t.collection === 'lab' ||
      t.collection === 'premium' ||
      t.id.startsWith('lab-') ||
      t.id.startsWith('prem-'),
  ).length;

  const explicitFeatured = templates
    .filter((t) => t.isFeatured)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  const fallbackFeatured = [
    templates.find((t) => t.id === 'lab-chand-taron'),
    templates.find((t) => t.id === 'lab-rang-mehndi'),
    templates.find((t) => t.id === 'prem-christmas-book'),
    templates.find((t) => t.id === 'prem-emerald-mosaic'),
    templates.find((t) => t.id === 'prem-velvet-heart'),
    templates.find((t) => t.id === 'lab-gulzar-nikkah'),
  ].filter(Boolean) as InvitationTemplate[];
  const featured = explicitFeatured.length > 0 ? explicitFeatured : fallbackFeatured;

  const heroEyebrow = settings?.heroEyebrow || 'INVORA Digital Invitation Studio · Pakistan';
  const heroHeading =
    settings?.heroHeading || 'Every Celebration Deserves a Beautiful Invitation.';
  const heroSubheading =
    settings?.heroSubheading ||
    'Create bespoke animated video & digital invitations for Weddings, Mehndi, Birthdays, Engagements, and Anniversaries—with live customization, Google Maps directions, and curated instrumental music.';
  const categoriesEyebrow = settings?.categoriesEyebrow || 'Curated Occasions';
  const categoriesHeading = settings?.categoriesHeading || 'Browse by Celebration';
  const featuredEyebrow =
    settings?.featuredEyebrow ||
    settings?.collections?.find((c) => c.id === 'new')?.name ||
    'New 25 Bespoke Collection';
  const featuredHeading = settings?.featuredHeading || 'Featured Animated Designs';

  const visibleCategories = (
    settings?.categories && settings.categories.length > 0
      ? [...settings.categories]
          .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
          .filter((c) => c.showOnHomepage !== false)
      : ALL_CATEGORIES.map((id, idx) => ({
          id,
          name: id,
          description: CATEGORY_COPY[id],
          catalogTitle: `${id} Video Invitations`,
          catalogSubtitle: CATEGORY_COPY[id],
          displayOrder: idx + 1,
          showOnHomepage: true,
        }))
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#E5DCCB] bg-[#FAF7F2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6D3B]">
              {heroEyebrow}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-[#1D2420] mt-3 leading-[1.06] text-balance">
              {heroHeading}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#545D57] leading-relaxed max-w-xl">
              {heroSubheading}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('/invitations')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {isInitialLoading ? 'Explore All Designs' : `Explore All ${templates.length} Designs`}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/template/lab-chand-taron')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-[#CFC1A7] text-[#1D2420] hover:bg-[#F3EDE2] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Watch Animated Video Demo
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E5DCCB] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5B635E]">
              <span>Starting from {formatPkr(lowestPrice)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {isInitialLoading
                  ? 'Studio & Animated Designs'
                  : `${templates.length} Studio & Animated Designs`}
              </span>
              <span aria-hidden="true">·</span>
              <span>JazzCash, Easypaisa &amp; Bank Transfer</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative flex items-stretch">
            <div className="relative w-full rounded-2xl overflow-hidden border border-[#DFD2BC] bg-[#EFE8DB] min-h-[320px] lg:h-full shadow-sm">
              <img
                src="/src/assets/images/hero_luxury_invitation_1797476118270.jpg"
                alt="Luxury ivory and champagne gold INVORA wedding invitation suite"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-[#EFE0BF]">
                    {isInitialLoading
                      ? 'Occasion-Matched Video Cards'
                      : `${templates.length} Occasion-Matched Video Cards`}
                  </div>
                  <div className="font-display text-2xl font-semibold mt-0.5">
                    Animated Video &amp; Curated Music
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/template/prem-christmas-book')}
                  className="px-3.5 py-2 text-xs font-semibold bg-white text-[#1D2420] rounded-lg hover:bg-[#FAF7F2] transition-colors shrink-0 cursor-pointer"
                >
                  Tap to Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DCCB] pb-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
              {categoriesEyebrow}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1D2420] mt-1">
              {categoriesHeading}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/invitations')}
            className="text-sm font-semibold text-[#0E4032] hover:underline inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            {isInitialLoading ? 'View All Designs' : `View All ${templates.length} Designs`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {visibleCategories.map((catConfig) => {
            const cat = catConfig.id;
            const catTemplates = templates.filter((t) => t.category === cat);
            const minPrice = catTemplates.length
              ? Math.min(...catTemplates.map((t) => t.pricePkr))
              : 0;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onNavigate(CATEGORY_ROUTE[cat])}
                className="text-left p-5 rounded-xl bg-white border border-[#E5DCCB] hover:border-[#B89352] transition-all hover:-translate-y-0.5 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#6B736E]">
                    <span>
                      {isInitialLoading ? 'Loading...' : `${catTemplates.length} Designs`}
                    </span>
                    {minPrice > 0 && <span className="tabular-nums">From {formatPkr(minPrice)}</span>}
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#1D2420] mt-2">
                    {catConfig.name || cat}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#5B635E] leading-relaxed">
                    {catConfig.description || CATEGORY_COPY[cat]}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F0E9DC] text-xs font-semibold text-[#0E4032] inline-flex items-center gap-1">
                  Explore {catConfig.name || cat}
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Invitations Grid */}
      <section className="bg-[#F3EDE2]/70 border-y border-[#E5DCCB] py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
                {featuredEyebrow}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1D2420] mt-1">
                {featuredHeading}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => onNavigate('/invitations?collection=new')}
                className="px-4 py-2 text-xs font-semibold border border-[#B89352] bg-[#FAF4E8] text-[#6B4F1F] hover:bg-[#F3E7CE] rounded-lg transition-colors cursor-pointer"
              >
                {isInitialLoading ? 'View All New Designs' : `View All ${newCount} New Designs`}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/invitations')}
                className="px-4 py-2 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg transition-colors cursor-pointer"
              >
                {isInitialLoading ? 'Browse All' : `Browse All ${templates.length}`}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((tpl) => (
              <div
                key={tpl.id}
                className="bg-white rounded-xl border border-[#E5DCCB] p-4 flex flex-col justify-between hover:border-[#B89352] transition-colors"
              >
                <div>
                  <div
                    onClick={() => onNavigate(`/template/${tpl.id}`)}
                    className="cursor-pointer"
                  >
                    <InvitationCardRenderer template={tpl} details={tpl.sampleData} compact />
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center gap-2 text-xs text-[#6B736E]">
                      <span>{tpl.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tpl.supportsPhoto ? 'Photo-Enabled' : 'Classic Typography'}</span>
                    </div>
                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl font-semibold text-[#1D2420]">
                        {tpl.name}
                      </h3>
                      <span className="text-sm font-semibold text-[#0E4032] tabular-nums shrink-0">
                        {formatPkr(tpl.pricePkr)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#5B635E] leading-relaxed">
                      {tpl.tagline}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F0E9DC] grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/template/${tpl.id}`)}
                    className="py-2 px-2 text-xs font-semibold border border-[#D4C5AA] text-[#1D2420] hover:bg-[#FAF7F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/customize/${tpl.id}`)}
                    className="py-2 px-2 text-xs font-semibold border border-[#B89352] bg-[#FAF4E8] text-[#6B4F1F] hover:bg-[#F3E7CE] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Customize
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/order/${tpl.id}`)}
                    className="py-2 px-2 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
            Guided Studio Workflow
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1D2420] mt-1">
            How INVORA Works
          </h2>
          <p className="mt-2 text-sm text-[#5B635E]">
            Every invitation is personally verified and activated by our studio before your guests receive the final link.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01. Select & Customize',
              body: `Choose from ${templates.length > 0 ? templates.length : 'our'} handcrafted & animated templates, fill in your celebration details, and preview your invitation live.`,
            },
            {
              step: '02. Manual PKR Payment',
              body: 'Transfer via JazzCash, Easypaisa, or Bank Transfer and send your payment receipt with your Order ID on WhatsApp.',
            },
            {
              step: '03. Private One-Time Edit Link',
              body: 'Once verified, you receive a private single-use Edit Link to refine your details and save them securely.',
            },
            {
              step: '04. Review & Share',
              body: 'Our team reviews your saved invitation, activates your public keepsake URL, and sends it to you via WhatsApp.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="p-5 rounded-xl bg-white border border-[#E5DCCB]"
            >
              <h3 className="font-display text-xl font-semibold text-[#0E4032]">
                {item.step}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#5B635E] leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & WhatsApp Concierge */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-2xl bg-[#0E4032] text-[#FAF7F2] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#DFBD7C]">
              <ShieldCheck className="w-4 h-4" />
              <span>Dedicated WhatsApp Concierge</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2 text-balance">
              Questions or custom wedding suite requests?
            </h2>
            <p className="mt-2 text-sm text-[#D6E0DA] leading-relaxed">
              Speak directly with the INVORA team on WhatsApp for payment verification, custom wording assistance, or multi-event wedding packages.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {settings && (
              <a
                href={normalizeWhatsappHref(
                  settings.whatsappNumber,
                  'Assalam-o-Alaikum INVORA, I would like to inquire about a digital invitation.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#DFBD7C] text-[#1D2420] hover:bg-[#E9CC93] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-white/25 text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Contact Details
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
