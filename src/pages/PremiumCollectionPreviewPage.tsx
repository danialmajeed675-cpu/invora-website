import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  Monitor,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  PREMIUM_20_TEMPLATES,
  PREMIUM_CATEGORIES,
  type PremiumCategory,
  type PremiumInvitationData,
  type PremiumTemplateDef,
} from '../components/premium20/premium20Data';
import { Premium20Stage } from '../components/premium20/Premium20Stage';
import { getInnerModeMeta } from '../components/premium20/innerModeConfig';
import { musicEngine } from '../utils/musicEngine';

interface PremiumCollectionPreviewPageProps {
  onNavigate: (path: string) => void;
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';
type EditorTab = 'details' | 'venue' | 'events' | 'style';

const FONT_OPTIONS: PremiumInvitationData['fontChoice'][] = [
  'Cormorant Garamond',
  'Playfair Display',
  'Cinzel',
  'Lora',
];

const ACCENT_SWATCHES = ['#D4AF6A', '#E8C27A', '#C29148', '#B08D44', '#E11D48', '#059669', '#38BDF8'];

export const PremiumCollectionPreviewPage: React.FC<PremiumCollectionPreviewPageProps> = ({
  onNavigate,
}) => {
  const [category, setCategory] = useState<PremiumCategory>('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('featured');

  const [previewTpl, setPreviewTpl] = useState<PremiumTemplateDef | null>(null);
  const [customTpl, setCustomTpl] = useState<PremiumTemplateDef | null>(null);
  const [draft, setDraft] = useState<PremiumInvitationData | null>(null);
  const [editorTab, setEditorTab] = useState<EditorTab>('details');
  const [deviceView, setDeviceView] = useState<'mobile' | 'desktop'>('mobile');
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [draftSavedToast, setDraftSavedToast] = useState(false);
  const [fullPageOpen, setFullPageOpen] = useState(true);

  useEffect(() => {
    return () => musicEngine.stop();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (fullPageOpen) {
        setFullPageOpen(false);
      } else if (previewTpl) {
        setPreviewTpl(null);
        musicEngine.stop();
      } else if (customTpl) {
        setCustomTpl(null);
        musicEngine.stop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullPageOpen, previewTpl, customTpl]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = PREMIUM_20_TEMPLATES.filter((t) => {
      if (category !== 'All' && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.collection.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.openingLabel.toLowerCase().includes(q)
      );
    });
    if (sort === 'price-asc') return [...list].sort((a, b) => a.pricePkr - b.pricePkr);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.pricePkr - a.pricePkr);
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [category, search, sort]);

  const openCustomize = (tpl: PremiumTemplateDef) => {
    setCustomTpl(tpl);
    setDraft(JSON.parse(JSON.stringify(tpl.defaultData)) as PremiumInvitationData);
    setEditorTab('details');
    setCopiedSlug(false);
    setDraftSavedToast(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => (prev ? { ...prev, couplePhotoUrl: String(reader.result || '') } : prev));
    };
    reader.readAsDataURL(file);
  };

  const sampleShareSlug = draft
    ? `${draft.brideName}-${draft.groomName}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'celebration'
    : 'celebration';

  const copyShareUrl = () => {
    const url = `${window.location.origin}/invite/${sampleShareSlug}`;
    navigator.clipboard?.writeText(url).catch(() => undefined);
    setCopiedSlug(true);
    window.setTimeout(() => setCopiedSlug(false), 2000);
  };

  const saveLocalPreviewDraft = () => {
    if (!customTpl || !draft) return;
    try {
      localStorage.setItem(`invora_preview_draft_${customTpl.id}`, JSON.stringify(draft));
    } catch {
      // ignore storage quota errors
    }
    setDraftSavedToast(true);
    window.setTimeout(() => setDraftSavedToast(false), 2200);
  };

  return (
    <div className="min-h-screen bg-[#0B0F10] text-[#F6F0E6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        {/* Top Bar Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBBFA8] hover:text-[#D4AF6A] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/preview-lab')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4AF6A]/40 text-xs font-medium text-[#D4AF6A] hover:bg-[#D4AF6A]/10 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            View 5 Bespoke Lab Cards
          </button>
        </div>

        {/* Hero Heading */}
        <header className="max-w-3xl pb-8 border-b border-[#D4AF6A]/20">
          <div className="text-xs text-[#D4AF6A] tracking-wide">
            Preview Collection · 20 Templates · Not Added to Catalog or Database Yet
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F6F0E6] mt-2 text-balance">
            INVORA Premium 20-Template Collection
          </h1>
          <p className="mt-3 text-sm text-[#BFB49F] leading-relaxed">
            Har design ka apna unique cover, opening animation (doors, velvet curtains, wax seal, satin ribbon, sky lantern, heart reveal, hardcover Christmas book), aur full live Customize editor shamil hai. Abhi sirf preview ke liye hai — aap approve karein ge tab database aur catalog mein add honge.
          </p>
        </header>

        {/* Category Filter Tabs + Search + Sort */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PREMIUM_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[#D4AF6A] text-[#0B0F10] font-semibold'
                    : 'bg-[#151B1D] text-[#CBBFA8] hover:text-white border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#A39884] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#151B1D] border border-white/10 text-xs text-[#F6F0E6] placeholder:text-[#8E8472] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort templates"
              className="px-3 py-2 rounded-lg bg-[#151B1D] border border-white/10 text-xs text-[#F6F0E6] focus:outline-none focus:border-[#D4AF6A] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="price-desc">Price: High–Low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>

        {/* Result Count */}
        <div className="mt-5 text-xs text-[#A39884]">
          Showing <span className="font-mono text-[#D4AF6A] tabular-nums">{filtered.length}</span> of 20 designs
        </div>

        {/* 2-Column Mobile Grid -> 3/4 Column Desktop */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {filtered.map((tpl) => (
            <article
              key={tpl.id}
              className="group rounded-2xl bg-[#13181A] border border-[#D4AF6A]/18 overflow-hidden flex flex-col transition-transform duration-300 hover:-translate-y-1 hover:border-[#D4AF6A]/55"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#0E1214]">
                <img
                  src={tpl.artwork}
                  alt={tpl.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, transparent 45%, rgba(11,15,16,0.92) 100%)',
                  }}
                />
                <div className="absolute bottom-2.5 inset-x-3">
                  <div className="text-[10px] text-[#D4AF6A] truncate">
                    {tpl.collection} · {tpl.category}
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F6F0E6] leading-tight">
                    {tpl.num}. {tpl.name}
                  </h2>
                </div>
              </div>

              <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] text-[#A89E8B] truncate">{tpl.openingLabel}</span>
                    <span className="font-mono text-xs font-semibold text-[#D4AF6A] tabular-nums shrink-0">
                      Rs {tpl.pricePkr.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1 text-[10px] font-medium text-[#D4AF6A]/90 truncate">
                    Inside: {getInnerModeMeta(tpl.id, tpl.artwork).label}
                  </div>
                  <p className="mt-1 text-[11px] text-[#BFB49F] line-clamp-2 leading-relaxed">
                    {tpl.tagline}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFullPageOpen(true);
                      setPreviewTpl(tpl);
                    }}
                    className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg border border-[#D4AF6A]/45 text-[11px] font-medium text-[#F6F0E6] hover:bg-[#D4AF6A]/15 cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3 h-3" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => openCustomize(tpl)}
                    className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-[#D4AF6A] text-[#0B0F10] text-[11px] font-semibold hover:bg-[#E5C686] cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    Customize
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* === LIVE PREVIEW MODAL === */}
      {previewTpl && (
        <div className="fixed inset-0 z-[95] bg-black/92 backdrop-blur-md flex items-center justify-center p-2 sm:p-6">
          {fullPageOpen ? (
            <button
              type="button"
              onClick={() => setFullPageOpen(false)}
              className="fixed top-3.5 left-3.5 z-[110] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full bg-black/75 text-white border border-white/25 backdrop-blur-md shadow-lg hover:bg-black cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setPreviewTpl(null);
                setFullPageOpen(true);
                musicEngine.stop();
              }}
              aria-label="Close preview"
              className="fixed top-4 right-4 z-[110] w-10 h-10 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className={fullPageOpen ? 'fixed inset-0 z-[105] bg-black flex items-center justify-center' : 'w-full max-w-[440px]'}>
            <Premium20Stage
              template={previewTpl}
              data={previewTpl.defaultData}
              expanded={fullPageOpen}
              onToggleExpand={() => setFullPageOpen((v) => !v)}
            />
            {!fullPageOpen && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => {
                    const t = previewTpl;
                    setPreviewTpl(null);
                    openCustomize(t);
                  }}
                  className="px-5 py-2 rounded-full bg-[#D4AF6A] text-[#0B0F10] text-xs font-semibold hover:bg-[#E5C686] cursor-pointer"
                >
                  Customize This Template
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* === LIVE CUSTOMIZATION EDITOR MODAL === */}
      {customTpl && draft && (
        <div className="fixed inset-0 z-[95] bg-[#0B0F10]/98 backdrop-blur-md overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 min-h-screen flex flex-col">
            {/* Editor Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF6A]/20">
              <div>
                <div className="text-[11px] text-[#D4AF6A]">
                  Live Customization Preview · {customTpl.collection}
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#F6F0E6]">
                  {customTpl.name}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1 p-1 bg-[#151B1D] rounded-lg border border-white/10">
                  <button
                    type="button"
                    onClick={() => setDeviceView('mobile')}
                    className={`p-1.5 rounded cursor-pointer ${
                      deviceView === 'mobile' ? 'bg-[#D4AF6A] text-[#0B0F10]' : 'text-[#CBBFA8]'
                    }`}
                    title="Mobile View"
                  >
                    <Smartphone className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceView('desktop')}
                    className={`p-1.5 rounded cursor-pointer ${
                      deviceView === 'desktop' ? 'bg-[#D4AF6A] text-[#0B0F10]' : 'text-[#CBBFA8]'
                    }`}
                    title="Wide View"
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={saveLocalPreviewDraft}
                  className="px-3.5 py-2 rounded-lg border border-[#D4AF6A]/45 text-xs font-medium text-[#D4AF6A] hover:bg-[#D4AF6A]/10 cursor-pointer whitespace-nowrap"
                >
                  {draftSavedToast ? 'Draft Saved!' : 'Save Draft'}
                </button>
                <button
                  type="button"
                  onClick={copyShareUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D4AF6A] text-[#0B0F10] text-xs font-semibold hover:bg-[#E5C686] cursor-pointer whitespace-nowrap"
                >
                  {copiedSlug ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedSlug ? 'Link Copied' : 'Share Link'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomTpl(null);
                    musicEngine.stop();
                  }}
                  aria-label="Close editor"
                  className="w-9 h-9 rounded-lg bg-[#1A2124] text-white hover:bg-[#273035] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Split Layout: Live Stage + Editable Form */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 items-start">
              {/* Live Invitation Preview */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className={deviceView === 'mobile' ? 'w-full max-w-[390px]' : 'w-full max-w-[490px]'}>
                  <Premium20Stage template={customTpl} data={draft} startOpen />
                </div>
                <div className="mt-3 text-[11px] text-[#A39884] font-mono">
                  Sample URL: invora.com/invite/{sampleShareSlug}
                </div>
              </div>

              {/* Controls Panel */}
              <div className="lg:col-span-7 bg-[#13181A] border border-[#D4AF6A]/20 rounded-2xl p-5 space-y-5">
                {/* Editor Section Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-white/10">
                  {(
                    [
                      ['details', 'Couple & Message'],
                      ['venue', 'Date, Venue & RSVP'],
                      ['events', 'Multi-Events'],
                      ['style', 'Font, Color & Photo'],
                    ] as [EditorTab, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setEditorTab(id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                        editorTab === id
                          ? 'bg-[#D4AF6A] text-[#0B0F10] font-semibold'
                          : 'text-[#CBBFA8] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {editorTab === 'details' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Bride Name / Host"
                      value={draft.brideName}
                      onChange={(v) => setDraft({ ...draft, brideName: v })}
                    />
                    <Field
                      label="Groom Name / Subtitle"
                      value={draft.groomName}
                      onChange={(v) => setDraft({ ...draft, groomName: v })}
                    />
                    <div className="sm:col-span-2">
                      <Field
                        label="Event Title"
                        value={draft.eventTitle}
                        onChange={(v) => setDraft({ ...draft, eventTitle: v })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Field
                        label="Parents' Names"
                        value={draft.parentsNames}
                        onChange={(v) => setDraft({ ...draft, parentsNames: v })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-[#CBBFA8] mb-1.5">
                        Invitation Message
                      </label>
                      <textarea
                        rows={4}
                        value={draft.message}
                        onChange={(e) => setDraft({ ...draft, message: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-lg bg-[#0B0F10] border border-white/15 text-xs text-[#F6F0E6] focus:outline-none focus:border-[#D4AF6A]"
                      />
                    </div>
                  </div>
                )}

                {editorTab === 'venue' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Event Date"
                      type="date"
                      value={draft.eventDate}
                      onChange={(v) => setDraft({ ...draft, eventDate: v })}
                    />
                    <Field
                      label="Event Time"
                      value={draft.eventTime}
                      onChange={(v) => setDraft({ ...draft, eventTime: v })}
                    />
                    <Field
                      label="Venue Name"
                      value={draft.venueName}
                      onChange={(v) => setDraft({ ...draft, venueName: v })}
                    />
                    <Field
                      label="Complete Venue Address"
                      value={draft.venueAddress}
                      onChange={(v) => setDraft({ ...draft, venueAddress: v })}
                    />
                    <div className="sm:col-span-2">
                      <Field
                        label="Google Maps Location Link"
                        value={draft.googleMapsUrl}
                        onChange={(v) => setDraft({ ...draft, googleMapsUrl: v })}
                      />
                    </div>
                    <Field
                      label="RSVP Contact Number"
                      value={draft.rsvpPhone}
                      onChange={(v) => setDraft({ ...draft, rsvpPhone: v })}
                    />
                    <Field
                      label="WhatsApp Number (digits)"
                      value={draft.whatsappNumber}
                      onChange={(v) => setDraft({ ...draft, whatsappNumber: v })}
                    />
                  </div>
                )}

                {editorTab === 'events' && (
                  <div className="space-y-3">
                    <p className="text-xs text-[#A89E8B]">
                      Enable or edit functions included in this invitation (Dholki, Mayun, Mehndi, Nikah, Baraat, Walima, Reception, Save the Date).
                    </p>
                    {draft.events.map((ev, idx) => (
                      <div
                        key={ev.id}
                        className="rounded-lg border border-white/10 bg-[#0B0F10] p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                      >
                        <label className="sm:col-span-3 flex items-center gap-2 text-xs font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={ev.enabled}
                            onChange={(e) => {
                              const next = [...draft.events];
                              next[idx] = { ...ev, enabled: e.target.checked };
                              setDraft({ ...draft, events: next });
                            }}
                            className="accent-[#D4AF6A]"
                          />
                          {ev.label}
                        </label>
                        <input
                          type="date"
                          value={ev.date}
                          onChange={(e) => {
                            const next = [...draft.events];
                            next[idx] = { ...ev, date: e.target.value };
                            setDraft({ ...draft, events: next });
                          }}
                          className="sm:col-span-3 px-2 py-1.5 rounded bg-[#151B1D] border border-white/10 text-[11px] text-[#F6F0E6]"
                        />
                        <input
                          type="text"
                          value={ev.time}
                          onChange={(e) => {
                            const next = [...draft.events];
                            next[idx] = { ...ev, time: e.target.value };
                            setDraft({ ...draft, events: next });
                          }}
                          className="sm:col-span-2 px-2 py-1.5 rounded bg-[#151B1D] border border-white/10 text-[11px] text-[#F6F0E6]"
                        />
                        <input
                          type="text"
                          value={ev.venue}
                          onChange={(e) => {
                            const next = [...draft.events];
                            next[idx] = { ...ev, venue: e.target.value };
                            setDraft({ ...draft, events: next });
                          }}
                          className="sm:col-span-4 px-2 py-1.5 rounded bg-[#151B1D] border border-white/10 text-[11px] text-[#F6F0E6]"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {editorTab === 'style' && (
                  <div className="space-y-6">
                    <div>
                      <div className="text-xs font-medium text-[#CBBFA8] mb-2">Display Font</div>
                      <div className="flex flex-wrap gap-2">
                        {FONT_OPTIONS.map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setDraft({ ...draft, fontChoice: f })}
                            className={`px-3.5 py-2 rounded-lg text-xs border cursor-pointer ${
                              draft.fontChoice === f
                                ? 'border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#F6F0E6]'
                                : 'border-white/15 text-[#BFB49F]'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-medium text-[#CBBFA8] mb-2">Accent Color</div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {ACCENT_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setDraft({ ...draft, accentOverride: hex })}
                            aria-label={`Select color ${hex}`}
                            className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                              (draft.accentOverride || customTpl.palette.accent) === hex
                                ? 'border-white scale-110'
                                : 'border-white/25'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-medium text-[#CBBFA8] mb-2">
                        Optional Couple / Event Photo
                      </div>
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-[#D4AF6A]/50 text-xs text-[#D4AF6A] hover:bg-[#D4AF6A]/10 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="sr-only"
                        />
                      </label>
                      {draft.couplePhotoUrl && (
                        <button
                          type="button"
                          onClick={() => setDraft({ ...draft, couplePhotoUrl: undefined })}
                          className="ml-3 text-xs text-rose-400 hover:underline cursor-pointer"
                        >
                          Remove photo
                        </button>
                      )}
                    </div>

                    <div>
                      <div className="text-xs font-medium text-[#CBBFA8] mb-2">
                        Show / Hide Sections
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {(
                          [
                            ['parents', "Parents' Names"],
                            ['countdown', 'Countdown Timer'],
                            ['photo', 'Couple Photo'],
                            ['multiEvents', 'Multi-Events'],
                            ['mapButton', 'Google Maps'],
                            ['rsvp', 'RSVP / WhatsApp'],
                          ] as [keyof PremiumInvitationData['sections'], string][]
                        ).map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-xs text-[#E5DBC9] bg-[#0B0F10] border border-white/10 rounded-lg px-3 py-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={draft.sections[key]}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  sections: { ...draft.sections, [key]: e.target.checked },
                                })
                              }
                              className="accent-[#D4AF6A]"
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}> = ({ label, value, onChange, type = 'text' }) => (
  <div>
    <label className="block text-[11px] font-medium text-[#CBBFA8] mb-1.5">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-lg bg-[#0B0F10] border border-white/15 text-xs text-[#F6F0E6] focus:outline-none focus:border-[#D4AF6A]"
    />
  </div>
);
