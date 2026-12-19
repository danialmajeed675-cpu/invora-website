import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { CollectionConfig, InvitationCategory, InvitationTemplate, SiteSettings } from '../types';
import { ALL_CATEGORIES } from '../types';
import { formatPkr } from '../utils/api';
import { InvitationCardRenderer } from '../components/templates/InvitationCardRenderer';
import { isBespokeTemplateId } from '../components/invitation/BespokeTemplateStage';

interface CatalogPageProps {
  templates: InvitationTemplate[];
  settings?: SiteSettings | null;
  fixedCategory?: InvitationCategory;
  onNavigate: (path: string) => void;
}

const DEFAULT_COLLECTIONS: CollectionConfig[] = [
  { id: 'new', name: 'New 25 Collection', label: 'New' },
  { id: 'lab', name: '5 Bespoke Lab', label: 'Lab' },
  { id: 'premium', name: '20 Premium', label: 'Premium' },
  { id: 'original', name: 'Original 30', label: 'Studio Classic' },
];

const CATEGORY_HEADINGS: Record<InvitationCategory, { title: string; subtitle: string }> = {
  Wedding: {
    title: 'Shadi & Wedding Video Invitations',
    subtitle: 'Handcrafted Nikkah, Barat, and Valima animated video suites with royal Mughal arches, opening palace doors, and custom music.',
  },
  Mehndi: {
    title: 'Mehndi & Dholki Video Invitations',
    subtitle: 'Vibrant swaying marigold garlands, dholki beats, glowing diyas, and brass lantern animations for Rasm-e-Heena.',
  },
  Birthday: {
    title: 'Birthday Video Invitations',
    subtitle: 'Festive animated birthday cake galas, sparklers, confetti physics, and milestone portrait invitations.',
  },
  Engagement: {
    title: 'Engagement & Mangni Video Invitations',
    subtitle: 'Romantic Baat Pakki and diamond ring ceremony animated videos adorned with motia jasmine and roses.',
  },
  Anniversary: {
    title: 'Anniversary Video Invitations',
    subtitle: 'Candlelit rose garden arch animations and heirloom jubilee keepsakes honouring milestone years together.',
  },
  Party: {
    title: 'Party Video Invitations',
    subtitle: 'Celebratory gatherings and private dinner animated invitations.',
  },
};

function matchesTemplateCollection(t: InvitationTemplate, filter: string): boolean {
  if (filter === 'all') return true;
  const col =
    t.collection ||
    (t.id.startsWith('lab-') ? 'lab' : t.id.startsWith('prem-') ? 'premium' : 'original');
  if (filter === 'new') {
    return col === 'new' || col === 'lab' || col === 'premium' || isBespokeTemplateId(t.id);
  }
  if (filter === 'classic' || filter === 'original') {
    return (
      col === 'original' ||
      (!isBespokeTemplateId(t.id) && col !== 'lab' && col !== 'premium' && col !== 'new')
    );
  }
  return col === filter;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  templates,
  settings,
  fixedCategory,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<InvitationCategory | 'All'>(() => {
    if (fixedCategory) return fixedCategory;
    if (typeof window !== 'undefined') {
      const c = new URLSearchParams(window.location.search).get('category') as InvitationCategory | null;
      if (c && ALL_CATEGORIES.includes(c)) return c;
    }
    return 'All';
  });
  const [collectionFilter, setCollectionFilter] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('collection');
      if (p) return p === 'classic' ? 'original' : p;
    }
    return 'all';
  });
  const [photoFilter, setPhotoFilter] = useState<'all' | 'photo' | 'non-photo'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCategory = fixedCategory || selectedCategory;

  const filtered = useMemo(() => {
    const matches = templates.filter((t) => {
      if (!matchesTemplateCollection(t, collectionFilter)) return false;
      if (activeCategory !== 'All' && t.category !== activeCategory) return false;
      if (photoFilter === 'photo' && !t.supportsPhoto) return false;
      if (photoFilter === 'non-photo' && t.supportsPhoto) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.name.toLowerCase().includes(q) ||
          t.tagline.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...matches].sort((a, b) => {
      const rank = (id: string) => (id.startsWith('lab-') ? 0 : id.startsWith('prem-') ? 1 : 2);
      const rDiff = rank(a.id) - rank(b.id);
      if (rDiff !== 0) return rDiff;
      return (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
    });
  }, [templates, collectionFilter, activeCategory, photoFilter, searchQuery]);

  const activeCollections =
    settings?.collections && settings.collections.length > 0
      ? settings.collections
      : DEFAULT_COLLECTIONS;

  const getCategoryDisplayName = (cat: InvitationCategory) =>
    settings?.categories?.find((c) => c.id === cat)?.name || cat;

  const getFixedCategoryHeading = (cat: InvitationCategory) => {
    const cfg = settings?.categories?.find((c) => c.id === cat);
    return {
      title: cfg?.catalogTitle || CATEGORY_HEADINGS[cat].title,
      subtitle: cfg?.catalogSubtitle || CATEGORY_HEADINGS[cat].subtitle,
    };
  };

  const dynamicTitle = (() => {
    if (fixedCategory) return getFixedCategoryHeading(fixedCategory).title;
    if (selectedCategory !== 'All' && collectionFilter === 'all') {
      return `${filtered.length} ${getCategoryDisplayName(selectedCategory)} Designs`;
    }
    if (collectionFilter === 'new' && selectedCategory === 'All') {
      return `${filtered.length} New Designs`;
    }
    if (collectionFilter === 'lab' && selectedCategory === 'All') {
      return `${filtered.length} Bespoke Lab Designs`;
    }
    if (collectionFilter === 'premium' && selectedCategory === 'All') {
      return `${filtered.length} Premium Designs`;
    }
    if ((collectionFilter === 'original' || collectionFilter === 'classic') && selectedCategory === 'All') {
      return `${filtered.length} Original Designs`;
    }
    if (collectionFilter !== 'all' && selectedCategory === 'All') {
      const foundCol = activeCollections.find((c) => c.id === collectionFilter);
      return `${filtered.length} ${foundCol?.name || collectionFilter} Designs`;
    }
    if (selectedCategory !== 'All') {
      return `${filtered.length} ${getCategoryDisplayName(selectedCategory)} Designs`;
    }
    return templates.length > 0
      ? `All ${templates.length} Animated Video Invitations`
      : 'Animated Video Invitations';
  })();

  const heading = fixedCategory
    ? getFixedCategoryHeading(fixedCategory)
    : {
        title: dynamicTitle,
        subtitle:
          'Every Wedding, Mehndi, Birthday, Engagement, and Anniversary card features occasion-matched animated video scenes, live particles, and curated music.',
      };

  const orderedCategories =
    settings?.categories && settings.categories.length > 0
      ? [...settings.categories]
          .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
          .map((c) => c.id)
      : ALL_CATEGORIES;

  const availableCategories = orderedCategories.filter((cat) =>
    templates.some((t) => t.category === cat),
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D3B]">
          INVORA Studio Catalog
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1D2420] mt-2">
          {heading.title}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#5B635E] leading-relaxed">
          {heading.subtitle}
        </p>
      </div>

      {/* Collection Strip */}
      <div className="mt-7 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCollectionFilter('all')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
            collectionFilter === 'all'
              ? 'bg-[#0E4032] text-white border-[#0E4032] shadow-sm'
              : 'bg-white text-[#4A534E] border-[#DCD2BF] hover:bg-[#FAF7F2]'
          }`}
        >
          All Designs ({templates.length})
        </button>
        {activeCollections.map((col) => {
          const colCount = templates.filter((t) => matchesTemplateCollection(t, col.id)).length;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => setCollectionFilter(col.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                collectionFilter === col.id
                  ? 'bg-[#0E4032] text-white border-[#0E4032] shadow-sm'
                  : col.id === 'new'
                    ? 'bg-[#FAF4E8] text-[#6B4F1F] border-[#B89352] hover:bg-[#F3E7CE]'
                    : 'bg-white text-[#4A534E] border-[#DCD2BF] hover:bg-[#FAF7F2]'
              }`}
            >
              {col.name} ({colCount})
            </button>
          );
        })}
      </div>

      {/* Filters Toolbar */}
      <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E5DCCB]">
        {!fixedCategory ? (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFE8DB] rounded-lg">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'All'
                  ? 'bg-white text-[#0E4032] shadow-sm'
                  : 'text-[#545D57] hover:text-[#1D2420]'
              }`}
            >
              All ({templates.length})
            </button>
            {availableCategories.map((cat) => {
              const count = templates.filter((t) => t.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-white text-[#0E4032] shadow-sm'
                      : 'text-[#545D57] hover:text-[#1D2420]'
                  }`}
                >
                  {getCategoryDisplayName(cat)} ({count})
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-medium text-[#5B635E]">
            <span>Showing {filtered.length} {fixedCategory} designs</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('/invitations')}
              className="text-[#0E4032] font-semibold hover:underline cursor-pointer"
            >
              Browse all categories
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#EFE8DB] rounded-lg">
            {(
              [
                { id: 'all', label: 'All Types' },
                { id: 'photo', label: 'With Photo' },
                { id: 'non-photo', label: 'Text Only' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPhotoFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  photoFilter === opt.id
                    ? 'bg-white text-[#0E4032] shadow-sm'
                    : 'text-[#545D57] hover:text-[#1D2420]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:flex-initial sm:w-56">
            <Search className="w-4 h-4 text-[#757E78] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search designs..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#DCD2BF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E4032]/20"
            />
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-xl border border-[#E5DCCB] mt-8 p-6">
          <p className="font-display text-2xl font-semibold text-[#1D2420]">
            No matching templates found
          </p>
          <p className="mt-1.5 text-sm text-[#5B635E]">
            Try clearing your search or switching the photo filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setCollectionFilter('all');
              setPhotoFilter('all');
              setSearchQuery('');
              if (!fixedCategory) setSelectedCategory('All');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => (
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
                    <span>{tpl.supportsPhoto ? 'Photo-Enabled' : 'Non-Photo'}</span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-xl font-semibold text-[#1D2420]">
                      {tpl.name}
                    </h2>
                    <span className="text-sm font-semibold text-[#0E4032] tabular-nums shrink-0">
                      {formatPkr(tpl.pricePkr)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5B635E] leading-relaxed">{tpl.tagline}</p>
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
      )}
    </div>
  );
};
