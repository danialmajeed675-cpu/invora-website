import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  ImagePlus,
  KeyRound,
  LogOut,
  MessageCircle,
  Music,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldOff,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AdminStats,
  AnimationStyle,
  InvitationCategory,
  InvitationDetails,
  InvitationTemplate,
  MusicPreset,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  SiteSettings,
} from '../types';
import { ALL_CATEGORIES } from '../types';
import { api, formatPkr, normalizeWhatsappHref } from '../utils/api';
import { MUSIC_PRESET_CONFIGS } from '../utils/musicEngine';
import { InvitationCardRenderer } from '../components/templates/InvitationCardRenderer';
import { InvitationFormFields } from '../components/invitation/InvitationFormFields';

const ANIMATION_STYLE_OPTIONS: Array<{ value: AnimationStyle; label: string }> = [
  { value: 'royal-arch', label: 'Royal Arch Rise (Regal Fade & Lift)' },
  { value: 'silk-slide', label: 'Silk Editorial Slide' },
  { value: 'velvet-bloom', label: 'Velvet Crest Bloom' },
  { value: 'marigold-swirl', label: 'Marigold Celebration Reveal' },
  { value: 'peony-float', label: 'Peony Petal Drift' },
  { value: 'starlight-shimmer', label: 'Starlight Soirée Fade' },
  { value: 'petals-drift', label: 'Botanical Leaf Drift' },
  { value: 'palace-gates', label: 'Mughal Palace Gates Opening (Animated)' },
  { value: 'marigold-dholki', label: 'Swinging Marigolds & Dholki Courtyard (Animated)' },
  { value: 'starry-fireworks', label: 'Night Fireworks & Fairy Lights (Animated)' },
  { value: 'sky-lanterns', label: 'Floating Fanoos Sky Lanterns (Animated)' },
  { value: 'chandelier-sparkle', label: 'Swaying Chandelier & Golden Sparkles (Animated)' },
];

const DESIGN_VARIANT_OPTIONS = [
  { value: 'wed-nikkah-arch', label: 'Mughal Arch Floral' },
  { value: 'wed-walima-portrait', label: 'Editorial Split Portrait' },
  { value: 'wed-barat-emerald', label: 'Emerald Velvet & Foil' },
  { value: 'wed-nikkah-minimal', label: 'Minimalist Broadsheet' },
  { value: 'wed-garden-rose', label: 'Blush Garden Cameo' },
  { value: 'wed-shahi-jharokha', label: 'Shahi Jharokha Palace Gates (Animated)' },
  { value: 'wed-baraat-palki', label: 'Baraat Palki & Fireworks (Animated)' },
  { value: 'wed-chandni-fanoos', label: 'Chandni Fanoos Lanterns (Animated)' },
  { value: 'meh-marigold-courtyard', label: 'Marigold Festive Frame' },
  { value: 'meh-dholki-arch', label: 'Rasm-e-Heena Mirrorwork' },
  { value: 'meh-sangeet-lantern', label: 'Sangeet Brass Lantern' },
  { value: 'meh-genda-jhoomar', label: 'Genda Phool Swaying Courtyard (Animated)' },
  { value: 'meh-dholki-diya', label: 'Rangoli Dholki & Fairy Lights (Animated)' },
  { value: 'meh-sangeet-fireworks', label: 'Shab-e-Mehndi Fireworks (Animated)' },
  { value: 'bday-peony-soiree', label: 'Blush Peony Ribbon' },
  { value: 'bday-editorial-polaroid', label: 'Atelier Keepsake Portrait' },
  { value: 'bday-nocturne-gold', label: 'Midnight Art-Deco Gold' },
  { value: 'bday-royal-fireworks', label: 'Midnight Fireworks Gala (Animated)' },
  { value: 'bday-floating-lanterns', label: 'Wish Lanterns & Confetti (Animated)' },
  { value: 'bday-chandelier-gala', label: 'Crystal Chandelier Soirée (Animated)' },
  { value: 'eng-ring-solitaire', label: 'Promise & Jasmine Crest' },
  { value: 'eng-mahal-gates', label: 'Shahi Mangni Palace Gates (Animated)' },
  { value: 'eng-lantern-promise', label: 'Roshni Lantern Ring Suite (Animated)' },
  { value: 'eng-chandelier-nikkah', label: 'Sheesh Mahal Chandelier (Animated)' },
  { value: 'ann-emerald-heirloom', label: 'Heirloom Eucalyptus Crest' },
  { value: 'ann-silver-memoir', label: 'Golden Memoir Portrait' },
  { value: 'ann-blush-sonnet', label: 'Blush Linen Sonnet' },
  { value: 'ann-palace-jubilee', label: 'Royal Jubilee Palace Doors (Animated)' },
  { value: 'ann-fireworks-memoir', label: 'Golden Milestone Fireworks (Animated)' },
  { value: 'ann-chandelier-velvet', label: 'Velvet Chandelier Waltz (Animated)' },
];

interface AdminDashboardPageProps {
  token: string;
  adminEmail: string;
  onLogout: () => void;
  onTemplatesChanged: () => void;
  onSettingsChanged: () => void;
}

const ORDER_STATUS_OPTIONS: Array<OrderStatus | 'All'> = [
  'All',
  'Pending Payment',
  'Paid',
  'Edit Link Generated',
  'Pending Review',
  'Approved',
  'Rejected',
  'Completed',
  'Cancelled',
];

function StatusTag({ label }: { label: string }) {
  const styles: Record<string, string> = {
    'Pending Payment': 'bg-[#FEF9EC] text-[#8A5A00] border-[#EAD498]',
    Paid: 'bg-[#EEF5F0] text-[#0E4032] border-[#C8DFD1]',
    'Edit Link Generated': 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
    'Pending Review': 'bg-[#FFF7ED] text-[#9A3412] border-[#FED7AA]',
    Approved: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
    Completed: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
    Rejected: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
    Cancelled: 'bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]',
    Active: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
    Used: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
    Revoked: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
    Expired: 'bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]',
  };
  const cls = styles[label] || 'bg-[#F3F4F6] text-[#374151] border-[#D1D5DB]';
  return (
    <span className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${cls} whitespace-nowrap`}>
      {label}
    </span>
  );
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  token,
  adminEmail,
  onLogout,
  onTemplatesChanged,
  onSettingsChanged,
}) => {
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'orders' | 'templates' | 'categories' | 'collections' | 'settings' | 'backup'
  >('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState<AdminStats>({
    totalOrders: 0,
    pendingPayments: 0,
    verifiedPayments: 0,
    pendingReview: 0,
    approvedOrders: 0,
    activeInvitations: 0,
  });
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [templates, setTemplates] = useState<InvitationTemplate[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [generatedEditUrl, setGeneratedEditUrl] = useState<string | null>(null);
  const [referenceNote, setReferenceNote] = useState('');
  const [adminNotesDraft, setAdminNotesDraft] = useState('');
  const [editingCustomerData, setEditingCustomerData] = useState(false);
  const [customerDataDraft, setCustomerDataDraft] = useState<InvitationDetails | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add Template State
  const [showAddTpl, setShowAddTpl] = useState(false);
  const [newTplId, setNewTplId] = useState('');
  const [newTplName, setNewTplName] = useState('');
  const [newTplCategory, setNewTplCategory] = useState<InvitationCategory>('Party');
  const [newTplCollection, setNewTplCollection] = useState<string>('original');
  const [newTplIsFeatured, setNewTplIsFeatured] = useState(false);
  const [newTplSortOrder, setNewTplSortOrder] = useState(56);
  const [newTplSupportsPhoto, setNewTplSupportsPhoto] = useState(false);
  const [newTplPrice, setNewTplPrice] = useState(1500);
  const [newTplTagline, setNewTplTagline] = useState('');
  const [newTplDescription, setNewTplDescription] = useState('');
  const [newTplVariant, setNewTplVariant] = useState('ann-blush-sonnet');
  const [newTplAnimation, setNewTplAnimation] = useState<AnimationStyle>('royal-arch');
  const [newTplMusic, setNewTplMusic] = useState<MusicPreset>('wedding-champagne-waltz');
  const [newTplArtworkUrl, setNewTplArtworkUrl] = useState<string>('');
  const [uploadingArtwork, setUploadingArtwork] = useState(false);

  // Edit Existing Template Drawer/Modal
  const [editingTpl, setEditingTpl] = useState<InvitationTemplate | null>(null);
  const [confirmDeleteTplId, setConfirmDeleteTplId] = useState<string | null>(null);

  // Settings Sync & Validation State
  const [syncCategoryPrices, setSyncCategoryPrices] = useState(true);
  const [allowLowPriceOverride, setAllowLowPriceOverride] = useState(false);

  // New Collection Inline Form State
  const [newColId, setNewColId] = useState('');
  const [newColName, setNewColName] = useState('');
  const [newColLabel, setNewColLabel] = useState('');

  // Change Password State
  const [curPassword, setCurPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [confirmNextPassword, setConfirmNextPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const copyToClipboard = async (key: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const validatePriceRule = (price: number): string | null => {
    if ((price === 650 || price < 1500) && !allowLowPriceOverride) {
      return `Price cannot be 650 or below PKR 1,500 (entered PKR ${price}). Enable "Allow price below PKR 1,500 override" if you deliberately want this price.`;
    }
    return null;
  };

  const handleDeleteTemplate = async (id: string) => {
    setBusyAction(true);
    try {
      await api.deleteTemplate(token, id);
      setConfirmDeleteTplId(null);
      showNotice('Design deleted successfully.');
      await loadData();
      onTemplatesChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete template.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const res = await fetch('/api/admin/backup', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to download backup.');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invora-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
      showNotice('Backup downloaded successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await api.restoreBackup(token, text);
      showNotice(`Backup restored successfully! ${res.templateCount} templates loaded.`);
      await loadData();
      onTemplatesChanged();
      onSettingsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed.');
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminOverview(token, searchQuery, statusFilter);
      setStats(res.stats);
      setOrders(res.orders);
      setTemplates(res.templates);
      setSettings(res.settings);
      if (selectedOrder) {
        const refreshed = res.orders.find((o) => o.id === selectedOrder.id);
        if (refreshed) {
          setSelectedOrder(refreshed);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load dashboard.';
      setError(msg);
      if (msg.toLowerCase().includes('session expired')) {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  }, [token, searchQuery, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openOrderDrawer = (order: OrderRecord) => {
    setSelectedOrder(order);
    setGeneratedEditUrl(null);
    setReferenceNote('');
    setAdminNotesDraft(order.adminNotes || '');
    setCustomerDataDraft({ ...order.invitationData });
    setEditingCustomerData(false);
  };

  const handlePaymentUpdate = async (paymentStatus: PaymentStatus) => {
    if (!selectedOrder) return;
    setBusyAction(true);
    try {
      const res = await api.updatePaymentStatus(token, selectedOrder.id, paymentStatus, referenceNote);
      setSelectedOrder(res.order);
      await loadData();
      showNotice(`Payment marked as ${paymentStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment update failed.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleGenerateEditLink = async () => {
    if (!selectedOrder) return;
    setBusyAction(true);
    try {
      const res = await api.generateEditLink(token, selectedOrder.id);
      const fullUrl = `${window.location.origin}${res.editPath}`;
      setGeneratedEditUrl(fullUrl);
      setSelectedOrder(res.order);
      await loadData();
      showNotice('Private one-time edit link generated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate edit link.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleRevokeEditLink = async () => {
    if (!selectedOrder) return;
    setBusyAction(true);
    try {
      const res = await api.revokeEditLink(token, selectedOrder.id);
      setGeneratedEditUrl(null);
      setSelectedOrder(res.order);
      await loadData();
      showNotice('Active edit link revoked.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not revoke link.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveAdminEdits = async (nextStatus?: OrderStatus) => {
    if (!selectedOrder || !customerDataDraft) return;
    setBusyAction(true);
    try {
      const res = await api.updateOrderDetails(token, selectedOrder.id, {
        status: nextStatus,
        adminNotes: adminNotesDraft,
        invitationData: customerDataDraft,
      });
      setSelectedOrder(res.order);
      setEditingCustomerData(false);
      await loadData();
      showNotice(nextStatus ? `Order updated to ${nextStatus}.` : 'Order details updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save order changes.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleApproveAndActivate = async () => {
    if (!selectedOrder) return;
    setBusyAction(true);
    try {
      const res = await api.approveAndActivate(token, selectedOrder.id);
      setSelectedOrder(res.order);
      await loadData();
      showNotice('Invitation approved and public link activated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not activate invitation.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleTogglePublic = async (active: boolean) => {
    if (!selectedOrder) return;
    setBusyAction(true);
    try {
      const res = await api.togglePublicActive(token, selectedOrder.id, active);
      setSelectedOrder(res.order);
      await loadData();
      showNotice(active ? 'Public invitation reactivated.' : 'Public invitation revoked.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update public status.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateDemoOrder = async () => {
    setBusyAction(true);
    try {
      const res = await api.createDemoOrder(token);
      await loadData();
      openOrderDrawer(res.order);
      showNotice('Demo test order created (clearly tagged DEMO).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create demo order.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceErr = validatePriceRule(Number(newTplPrice));
    if (priceErr) {
      setError(priceErr);
      return;
    }
    setBusyAction(true);
    try {
      const baseSample = templates[0]?.sampleData || {
        brideName: 'Zara',
        groomName: 'Bilal',
        celebrantName: 'Zara',
        eventTitle: `${newTplCategory} Celebration`,
        eventDate: 'Saturday, 28 November 2026',
        eventTime: '7:30 PM',
        venueName: 'Grand Courtyard Marquee',
        venueAddress: 'Gulberg III, Lahore',
        message: 'Join us for an unforgettable evening of joy and celebration.',
        contactWhatsapp: settings?.whatsappDisplay || '+92 308 6867338',
      };
      await api.createTemplate(token, {
        id: newTplId.trim() || undefined,
        name: newTplName,
        category: newTplCategory,
        collection: newTplCollection || 'original',
        isFeatured: newTplIsFeatured,
        sortOrder: Number(newTplSortOrder) || undefined,
        supportsPhoto: newTplSupportsPhoto,
        pricePkr: Number(newTplPrice),
        tagline: newTplTagline,
        description: newTplDescription,
        designVariant: newTplVariant,
        animationStyle: newTplAnimation,
        musicPreset: newTplMusic,
        artworkUrl: newTplArtworkUrl.trim() || null,
        palette: {
          bg: '#FAF7F2',
          surface: '#FFFFFF',
          text: '#1D2420',
          muted: '#5B635E',
          accent: '#0E4032',
          border: '#DCD2BF',
        },
        sampleData: baseSample,
      });
      setShowAddTpl(false);
      setNewTplId('');
      setNewTplName('');
      setNewTplCollection('original');
      setNewTplIsFeatured(false);
      setNewTplTagline('');
      setNewTplDescription('');
      setNewTplArtworkUrl('');
      await loadData();
      onTemplatesChanged();
      showNotice('New template added to catalog.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add template.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleUploadTemplateArtwork = async (
    file: File,
    target: 'new' | 'edit',
  ) => {
    setUploadingArtwork(true);
    setError('');
    try {
      const uploadedUrl = await api.uploadPhoto(file);
      if (target === 'new') {
        setNewTplArtworkUrl(uploadedUrl);
      } else if (editingTpl) {
        setEditingTpl({ ...editingTpl, artworkUrl: uploadedUrl });
      }
      showNotice('Template artwork uploaded.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload template artwork.');
    } finally {
      setUploadingArtwork(false);
    }
  };

  const handleSaveEditedTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTpl) return;
    const priceErr = validatePriceRule(Number(editingTpl.pricePkr));
    if (priceErr) {
      setError(priceErr);
      return;
    }
    setBusyAction(true);
    try {
      await api.updateTemplate(token, editingTpl.id, {
        name: editingTpl.name,
        category: editingTpl.category,
        collection: editingTpl.collection || 'original',
        isFeatured: Boolean(editingTpl.isFeatured),
        sortOrder: Number(editingTpl.sortOrder) || 999,
        supportsPhoto: editingTpl.supportsPhoto,
        pricePkr: Number(editingTpl.pricePkr),
        isActive: editingTpl.isActive,
        tagline: editingTpl.tagline,
        description: editingTpl.description,
        designVariant: editingTpl.designVariant,
        animationStyle: editingTpl.animationStyle,
        musicPreset: editingTpl.musicPreset,
        artworkUrl: editingTpl.artworkUrl || null,
        sampleData: editingTpl.sampleData,
      });
      setEditingTpl(null);
      await loadData();
      onTemplatesChanged();
      showNotice(`Saved all updates for ${editingTpl.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save template updates.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleUpdateTemplateInline = async (
    tpl: InvitationTemplate,
    patch: Partial<{ pricePkr: number; isActive: boolean }>,
  ) => {
    if (patch.pricePkr !== undefined) {
      const priceErr = validatePriceRule(Number(patch.pricePkr));
      if (priceErr) {
        setError(priceErr);
        return;
      }
    }
    try {
      await api.updateTemplate(token, tpl.id, patch);
      await loadData();
      onTemplatesChanged();
      showNotice(`Updated ${tpl.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update template.');
    }
  };

  const sanitizeSettingsBeforeSave = (raw: SiteSettings): SiteSettings => ({
    ...raw,
    whatsappNumber: raw.whatsappNumber.replace(/[^0-9]/g, ''),
    whatsappMessage:
      raw.whatsappMessage.trim() ||
      'Assalam-o-Alaikum Invora! I have a question about an invitation card.',
    telegramUsername: raw.telegramUsername.trim().replace(/^@+/, '').replace(/\s+/g, ''),
  });

  const hasWhatsappMismatch = (s: SiteSettings | null): boolean => {
    if (!s) return false;
    return s.whatsappDisplay.replace(/[^0-9]/g, '') !== s.whatsappNumber.replace(/[^0-9]/g, '');
  };

  const handleSaveSupportSettings = async () => {
    if (!settings) return;
    if (hasWhatsappMismatch(settings)) {
      setError('Warning: WhatsApp Display Number and WhatsApp Link Number digits do not match. Update both to match before saving.');
      return;
    }
    setBusyAction(true);
    setError('');
    try {
      const sanitized = sanitizeSettingsBeforeSave(settings);
      const res = await api.saveSettings(token, sanitized, false);
      setSettings(res.settings);
      onSettingsChanged();
      showNotice('Settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!settings) return;
    if (hasWhatsappMismatch(settings)) {
      setError('Warning: WhatsApp Display Number and WhatsApp Link Number digits do not match. Update both to match before saving.');
      return;
    }
    for (const [cat, cfg] of Object.entries(settings.categoryPricing)) {
      const errStd = validatePriceRule(cfg.standard);
      if (errStd) {
        setError(`${cat} Standard: ${errStd}`);
        return;
      }
      const errPhoto = validatePriceRule(cfg.photo);
      if (errPhoto) {
        setError(`${cat} Photo: ${errPhoto}`);
        return;
      }
    }
    setBusyAction(true);
    setError('');
    try {
      const sanitized = sanitizeSettingsBeforeSave(settings);
      const res = await api.saveSettings(token, sanitized, syncCategoryPrices);
      setSettings(res.settings);
      setTemplates(res.templates);
      onSettingsChanged();
      onTemplatesChanged();
      showNotice('Studio settings, categories & pricing saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (nextPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (nextPassword !== confirmNextPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setPwBusy(true);
    try {
      await api.changeAdminPassword(token, curPassword, nextPassword);
      setCurPassword('');
      setNextPassword('');
      setConfirmNextPassword('');
      showNotice('Admin password updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setPwBusy(false);
    }
  };

  const selectedTemplate = selectedOrder
    ? templates.find((t) => t.id === selectedOrder.templateId) || templates[0]
    : null;

  const paymentInstructionsCopyText = selectedOrder && settings
    ? `Assalam-o-Alaikum ${selectedOrder.customerName}! Thank you for your INVORA order (${selectedOrder.id}) for ${selectedOrder.templateName}.\nTotal Amount: ${formatPkr(selectedOrder.pricePkr)}\n\nPlease transfer via:\n• JazzCash: ${settings.jazzcashNumber} (${settings.jazzcashTitle})\n• Easypaisa: ${settings.easypaisaNumber} (${settings.easypaisaTitle})\n• Bank (${settings.bankName}): ${settings.bankAccountNumber} / IBAN ${settings.bankIban}\n\nAfter sending, please reply with your screenshot so we can verify and send your private Edit Link.`
    : '';

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#1D2420]">
      {/* Top Admin Bar */}
      <header className="bg-white border-b border-[#E5DCCB] px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-4 min-w-0">
          <span className="font-display text-2xl font-semibold tracking-[0.14em] text-[#0E4032]">
            INVORA
          </span>
          <span className="hidden sm:inline text-xs text-[#6B736E] truncate">
            Studio Operations Console · {adminEmail}
          </span>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#DCD2BF] rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#991B1B] border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#0E4032] text-white shadow-xl border border-[#A7F3D0]/40 text-xs font-semibold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B] flex items-center justify-between gap-3">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Orders', val: stats.totalOrders },
            { label: 'Pending Payments', val: stats.pendingPayments },
            { label: 'Verified Paid', val: stats.verifiedPayments },
            { label: 'Pending Review', val: stats.pendingReview },
            { label: 'Approved', val: stats.approvedOrders },
            { label: 'Active Public Links', val: stats.activeInvitations },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white rounded-xl border border-[#E5DCCB] p-4"
            >
              <div className="text-[11px] font-medium text-[#6B736E]">{kpi.label}</div>
              <div className="mt-1 text-2xl font-semibold text-[#0E4032] tabular-nums">
                {kpi.val}
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DCCB] pb-3">
          <div className="flex items-center gap-1 p-1 bg-[#EAE3D5] rounded-lg">
            {(
              [
                { id: 'dashboard', label: 'Dashboard & Checklist' },
                { id: 'orders', label: 'Orders' },
                { id: 'templates', label: 'Designs (CRUD)' },
                { id: 'categories', label: 'Categories' },
                { id: 'collections', label: 'Collections' },
                { id: 'settings', label: 'Website Settings' },
                { id: 'backup', label: 'Export / Backup' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0E4032] shadow-sm'
                    : 'text-[#545D57] hover:text-[#1D2420]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'orders' && (
            <button
              type="button"
              onClick={handleCreateDemoOrder}
              disabled={busyAction}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#B89352] text-[#7A591E] bg-[#FAF4E8] hover:bg-[#F3E9D2] rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Demo Test Order
            </button>
          )}
        </div>

        {/* TAB: DASHBOARD & CHECKLIST */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-[#E5DCCB] p-5">
                <div className="text-xs font-medium text-[#6B736E]">Total Designs</div>
                <div className="mt-1 text-3xl font-semibold text-[#0E4032] tabular-nums">
                  {templates.length}
                </div>
                <div className="mt-1 text-[11px] text-[#5B635E]">Target: 55 designs</div>
              </div>
              <div className="bg-white rounded-xl border border-[#E5DCCB] p-5">
                <div className="text-xs font-medium text-[#6B736E]">Lowest Price</div>
                <div className="mt-1 text-3xl font-semibold text-[#0E4032] tabular-nums">
                  {formatPkr(templates.length > 0 ? Math.min(...templates.map((t) => t.pricePkr)) : 1500)}
                </div>
                <div className="mt-1 text-[11px] text-[#5B635E]">Minimum starting floor</div>
              </div>
              <div className="bg-white rounded-xl border border-[#E5DCCB] p-5">
                <div className="text-xs font-medium text-[#6B736E]">Highest Price</div>
                <div className="mt-1 text-3xl font-semibold text-[#0E4032] tabular-nums">
                  {formatPkr(templates.length > 0 ? Math.max(...templates.map((t) => t.pricePkr)) : 5000)}
                </div>
                <div className="mt-1 text-[11px] text-[#5B635E]">Maximum tier price</div>
              </div>
              <div className="bg-white rounded-xl border border-[#E5DCCB] p-5">
                <div className="text-xs font-medium text-[#6B736E]">Total Orders</div>
                <div className="mt-1 text-3xl font-semibold text-[#0E4032] tabular-nums">
                  {stats.totalOrders}
                </div>
                <div className="mt-1 text-[11px] text-[#5B635E]">Customer requests</div>
              </div>
            </div>

            {/* Verification Checklist */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#1D2420]">
                Studio Health &amp; Verification Checklist
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {[
                  {
                    label: 'Total designs equals 55',
                    ok: templates.length === 55,
                    detail: `Current total: ${templates.length} templates`,
                  },
                  {
                    label: 'Total designs equals sum of category counts',
                    ok:
                      templates.length ===
                      ALL_CATEGORIES.reduce(
                        (sum, cat) => sum + templates.filter((t) => t.category === cat).length,
                        0,
                      ),
                    detail: `Sum across ${ALL_CATEGORIES.length} categories: ${ALL_CATEGORIES.reduce(
                      (sum, cat) => sum + templates.filter((t) => t.category === cat).length,
                      0,
                    )}`,
                  },
                  {
                    label: 'Starting price matches lowest design price (>= PKR 1,500)',
                    ok: templates.length > 0 && Math.min(...templates.map((t) => t.pricePkr)) >= 1500,
                    detail: `Lowest design price: ${formatPkr(templates.length > 0 ? Math.min(...templates.map((t) => t.pricePkr)) : 1500)}`,
                  },
                  {
                    label: 'WhatsApp display number matches link number',
                    ok: settings ? settings.whatsappDisplay.replace(/[^0-9]/g, '') === settings.whatsappNumber.replace(/[^0-9]/g, '') : false,
                    detail: settings ? `Display: ${settings.whatsappDisplay} | Link: ${settings.whatsappNumber}` : '',
                  },
                  {
                    label: 'Party category / collection is visible on homepage',
                    ok:
                      templates.some((t) => t.category === 'Party' && t.isActive) &&
                      (settings?.categories?.find((c) => c.id === 'Party')?.showOnHomepage ?? true),
                    detail: 'Party celebration category is enabled on homepage & has active designs',
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border flex items-start gap-3 ${
                      item.ok
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${item.ok ? 'text-[#059669]' : 'text-[#DC2626]'}`} />
                    <div>
                      <div className="font-semibold text-xs">{item.label}</div>
                      <div className="text-[11px] opacity-80 mt-0.5">{item.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#1D2420]">
                Design Count Per Category
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {ALL_CATEGORIES.map((cat) => {
                  const count = templates.filter((t) => t.category === cat).length;
                  return (
                    <div key={cat} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DCCB] text-center">
                      <div className="text-xs font-semibold text-[#5B635E]">{cat}</div>
                      <div className="mt-1 text-2xl font-bold text-[#0E4032] tabular-nums">{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {activeTab === 'categories' && settings && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                  Categories Management &amp; Pricing
                </h2>
                <p className="text-xs text-[#5B635E]">
                  Edit display names, homepage descriptions, display order, homepage visibility, and category pricing. Counts are calculated automatically from live designs.
                </p>
              </div>
              <button
                type="button"
                disabled={busyAction}
                onClick={() => void handleSaveSettings()}
                className="px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer self-start sm:self-auto"
              >
                {busyAction ? 'Saving...' : 'Save Categories & Pricing'}
              </button>
            </div>

            <div className="bg-white rounded-xl border border-[#E5DCCB] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-[#1D2420] cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncCategoryPrices}
                  onChange={(e) => setSyncCategoryPrices(e.target.checked)}
                />
                Apply updated category prices to existing templates on save
              </label>
              <label className="inline-flex items-center gap-2 font-semibold text-[#5B635E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowLowPriceOverride}
                  onChange={(e) => setAllowLowPriceOverride(e.target.checked)}
                />
                Allow price below PKR 1,500 override
              </label>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {ALL_CATEGORIES.map((catId, defaultIdx) => {
                const catTemplates = templates.filter((t) => t.category === catId);
                const pricing = settings.categoryPricing[catId] || { standard: 1500, photo: 1800 };
                const catCfg = settings.categories?.find((c) => c.id === catId) || {
                  id: catId,
                  name: catId,
                  description: '',
                  catalogTitle: `${catId} Video Invitations`,
                  catalogSubtitle: '',
                  displayOrder: defaultIdx + 1,
                  showOnHomepage: true,
                };
                const patchCat = (patch: Partial<typeof catCfg>) => {
                  const baseList =
                    settings.categories && settings.categories.length > 0
                      ? settings.categories
                      : ALL_CATEGORIES.map((id, i) => ({
                          id,
                          name: id,
                          description: '',
                          catalogTitle: `${id} Video Invitations`,
                          catalogSubtitle: '',
                          displayOrder: i + 1,
                          showOnHomepage: true,
                        }));
                  const exists = baseList.some((c) => c.id === catId);
                  const nextList = exists
                    ? baseList.map((c) => (c.id === catId ? { ...c, ...patch } : c))
                    : [...baseList, { ...catCfg, ...patch }];
                  setSettings({ ...settings, categories: nextList });
                };

                return (
                  <div key={catId} className="bg-white rounded-xl border border-[#E5DCCB] p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#F0E9DC] pb-3">
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-display text-xl font-semibold text-[#0E4032]">
                          {catId}
                        </h3>
                        <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-[#FAF7F2] border border-[#E5DCCB] rounded-md tabular-nums">
                          {catTemplates.length} designs (auto)
                        </span>
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D2420] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={catCfg.showOnHomepage !== false}
                          onChange={(e) => patchCat({ showOnHomepage: e.target.checked })}
                        />
                        Show on Homepage
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#5B635E] mb-1">
                          Display Name
                        </label>
                        <input
                          value={catCfg.name}
                          onChange={(e) => patchCat({ name: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-[#DCD2BF] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5B635E] mb-1">
                          Display Order
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={catCfg.displayOrder}
                          onChange={(e) => patchCat({ displayOrder: Number(e.target.value) || 1 })}
                          className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5B635E] mb-1">
                        Homepage Card Description
                      </label>
                      <input
                        value={catCfg.description}
                        onChange={(e) => patchCat({ description: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs border border-[#DCD2BF] rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5B635E] mb-1">
                        Category Page Heading
                      </label>
                      <input
                        value={catCfg.catalogTitle}
                        onChange={(e) => patchCat({ catalogTitle: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs border border-[#DCD2BF] rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <div>
                        <label className="block text-[11px] text-[#5B635E] mb-1">
                          Non-Photo Price (PKR)
                        </label>
                        <input
                          type="number"
                          min={100}
                          value={pricing.standard}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              categoryPricing: {
                                ...settings.categoryPricing,
                                [catId]: { ...pricing, standard: Number(e.target.value) },
                              },
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#DCD2BF] rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5B635E] mb-1">
                          With Photo Price (PKR)
                        </label>
                        <input
                          type="number"
                          min={100}
                          value={pricing.photo}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              categoryPricing: {
                                ...settings.categoryPricing,
                                [catId]: { ...pricing, photo: Number(e.target.value) },
                              },
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#DCD2BF] rounded-lg tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: COLLECTIONS */}
        {activeTab === 'collections' && settings && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                  Collections Management
                </h2>
                <p className="text-xs text-[#5B635E]">
                  Add, edit, or remove collections (e.g. New, Bespoke Lab, Premium, Original).
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {settings.collections.map((col, idx) => (
                  <div key={col.id} className="p-4 rounded-xl border border-[#E5DCCB] bg-[#FAF7F2] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-[#6B736E]">
                        ID: {col.id}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const nextCols = settings.collections.filter((_, i) => i !== idx);
                          setSettings({ ...settings, collections: nextCols });
                        }}
                        className="text-[11px] font-semibold text-[#991B1B] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5B635E] mb-1">
                          Collection Name
                        </label>
                        <input
                          value={col.name}
                          onChange={(e) => {
                            const nextCols = settings.collections.map((c, i) =>
                              i === idx ? { ...c, name: e.target.value } : c,
                            );
                            setSettings({ ...settings, collections: nextCols });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCD2BF] rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5B635E] mb-1">
                          Badge Label
                        </label>
                        <input
                          value={col.label}
                          onChange={(e) => {
                            const nextCols = settings.collections.map((c, i) =>
                              i === idx ? { ...c, label: e.target.value } : c,
                            );
                            setSettings({ ...settings, collections: nextCols });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCD2BF] rounded"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E5DCCB] space-y-3">
                <div className="text-xs font-semibold text-[#1D2420]">Add New Collection</div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] text-[#5B635E] mb-1">Slug ID</label>
                    <input
                      value={newColId}
                      onChange={(e) => setNewColId(e.target.value)}
                      placeholder="e.g. royal-edit"
                      className="w-full px-2.5 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5B635E] mb-1">Name</label>
                    <input
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      placeholder="e.g. Royal Edit"
                      className="w-full px-2.5 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5B635E] mb-1">Label</label>
                    <input
                      value={newColLabel}
                      onChange={(e) => setNewColLabel(e.target.value)}
                      placeholder="e.g. Limited Series"
                      className="w-full px-2.5 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const cleanId = newColId.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
                        if (!cleanId || !newColName.trim()) {
                          setError('Enter both a collection ID and name.');
                          return;
                        }
                        if (settings.collections.some((c) => c.id === cleanId)) {
                          setError('Collection ID already exists.');
                          return;
                        }
                        setSettings({
                          ...settings,
                          collections: [
                            ...settings.collections,
                            {
                              id: cleanId,
                              name: newColName.trim(),
                              label: newColLabel.trim() || newColName.trim(),
                            },
                          ],
                        });
                        setNewColId('');
                        setNewColName('');
                        setNewColLabel('');
                      }}
                      className="px-3.5 py-2 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      + Add
                    </button>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => void handleSaveSupportSettings()}
                      className="px-4 py-2 text-xs font-semibold border border-[#0E4032] text-[#0E4032] hover:bg-[#FAF7F2] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      Save Collections
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: BACKUP / EXPORT */}
        {activeTab === 'backup' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                Export, Import &amp; Backup
              </h2>
              <p className="text-xs text-[#5B635E]">
                Download a complete JSON backup of all site settings, templates, and metadata, or restore from a previous backup file.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#0E4032]">
                  Download Backup
                </h3>
                <p className="text-xs text-[#5B635E]">
                  Export all studio data into a securely formatted JSON file for offline storage or migration.
                </p>
                <button
                  type="button"
                  onClick={() => void handleDownloadBackup()}
                  className="px-4 py-2 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer"
                >
                  Download settings.json
                </button>
              </div>

              <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#0E4032]">
                  Restore / Import Backup
                </h3>
                <p className="text-xs text-[#5B635E]">
                  Upload a previously downloaded JSON backup file to instantly restore templates and configuration.
                </p>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#0E4032] text-[#0E4032] bg-[#FAF7F2] hover:bg-[#EFE8DB] rounded-lg cursor-pointer">
                  Upload &amp; Restore backup.json
                  <input
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => void handleRestoreBackup(e)}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: ORDERS & REVIEW */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#757E78] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Order ID, customer name, or WhatsApp..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#DCD2BF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E4032]/20"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2 text-xs font-medium bg-white border border-[#DCD2BF] rounded-lg"
              >
                {ORDER_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    Status: {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white rounded-xl border border-[#E5DCCB] overflow-hidden">
              {loading ? (
                <div className="p-10 text-center text-xs text-[#6B736E]">Loading orders...</div>
              ) : orders.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <p className="font-display text-2xl font-semibold text-[#1D2420]">
                    No Customer Orders Yet
                  </p>
                  <p className="text-xs text-[#5B635E] max-w-md mx-auto">
                    Real orders submitted from the storefront appear here. To test the complete payment, one-time edit link, and activation workflow immediately, click "Create Demo Test Order" above.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DCCB] bg-[#FAF7F2] text-[#5B635E]">
                        <th className="py-3 px-4 font-semibold">Order ID</th>
                        <th className="py-3 px-4 font-semibold">Customer</th>
                        <th className="py-3 px-4 font-semibold">Template</th>
                        <th className="py-3 px-4 font-semibold text-right">Amount</th>
                        <th className="py-3 px-4 font-semibold">Payment</th>
                        <th className="py-3 px-4 font-semibold">Workflow Status</th>
                        <th className="py-3 px-4 font-semibold">Edit Link</th>
                        <th className="py-3 px-4 font-semibold">Public Link</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0E9DC]">
                      {orders.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-[#FAF7F2]/80 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono font-semibold text-[#0E4032] whitespace-nowrap">
                            <div>{order.id}</div>
                            {order.isDemo && (
                              <span className="text-[10px] font-sans font-bold text-[#8E6D3B] uppercase">
                                DEMO DATA
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#1D2420]">{order.customerName}</div>
                            <div className="font-mono text-[11px] text-[#6B736E]">
                              {order.customerWhatsapp}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium">{order.templateName || order.templateId}</div>
                            <div className="text-[11px] text-[#6B736E]">{order.category}</div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                            {formatPkr(order.pricePkr)}
                          </td>
                          <td className="py-3 px-4">
                            <StatusTag label={order.paymentStatus} />
                          </td>
                          <td className="py-3 px-4">
                            <StatusTag label={order.status} />
                          </td>
                          <td className="py-3 px-4">
                            {order.latestEditToken ? (
                              <StatusTag label={order.latestEditToken.status} />
                            ) : (
                              <span className="text-[#9CA3AF]">Not generated</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {order.publicSlug ? (
                              <StatusTag label={order.isPublicActive ? 'Approved' : 'Revoked'} />
                            ) : (
                              <span className="text-[#9CA3AF]">Not published</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => openOrderDrawer(order)}
                              className="px-3 py-1.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-md cursor-pointer whitespace-nowrap"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: TEMPLATES & PRICING */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                  Invitation Templates ({templates.length})
                </h2>
                <p className="text-xs text-[#5B635E]">
                  Edit prices, template wording, uploaded artwork images, animation styles, music presets, or add new templates to any category.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddTpl((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {showAddTpl ? 'Close Form' : 'Add New Template'}
              </button>
            </div>

            {showAddTpl && (
              <form
                onSubmit={handleCreateTemplate}
                className="bg-white rounded-xl border border-[#E5DCCB] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold mb-1">Template Name *</label>
                  <input
                    required
                    value={newTplName}
                    onChange={(e) => setNewTplName(e.target.value)}
                    placeholder="e.g. Velvet Evening Soirée"
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Template Slug / URL ID (Optional)</label>
                  <input
                    value={newTplId}
                    onChange={(e) => setNewTplId(e.target.value)}
                    placeholder="auto-generated if blank (e.g. wed-royal-gold)"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                  />
                  {newTplId.trim() && (
                    <div className="mt-1 text-[10px] font-mono text-[#5B635E]">
                      URL: /template/{newTplId.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-')}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={newTplCategory}
                    onChange={(e) => setNewTplCategory(e.target.value as InvitationCategory)}
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  >
                    {ALL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Collection *</label>
                  <select
                    value={newTplCollection}
                    onChange={(e) => setNewTplCollection(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  >
                    {(settings?.collections && settings.collections.length > 0
                      ? settings.collections
                      : [
                          { id: 'new', name: 'New 25 Collection' },
                          { id: 'lab', name: '5 Bespoke Lab' },
                          { id: 'premium', name: '20 Premium' },
                          { id: 'original', name: 'Original 30' },
                        ]
                    ).map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name} ({col.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={newTplPrice}
                    onChange={(e) => setNewTplPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={newTplSortOrder}
                    onChange={(e) => setNewTplSortOrder(Number(e.target.value) || 56)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Layout Architecture *</label>
                  <select
                    value={newTplVariant}
                    onChange={(e) => setNewTplVariant(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  >
                    {DESIGN_VARIANT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Opening Animation Style *</label>
                  <select
                    value={newTplAnimation}
                    onChange={(e) => setNewTplAnimation(e.target.value as AnimationStyle)}
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  >
                    {ANIMATION_STYLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Background Music Preset *</label>
                  <select
                    value={newTplMusic}
                    onChange={(e) => setNewTplMusic(e.target.value as MusicPreset)}
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  >
                    {(Object.keys(MUSIC_PRESET_CONFIGS) as MusicPreset[]).map((presetKey) => (
                      <option key={presetKey} value={presetKey}>
                        {MUSIC_PRESET_CONFIGS[presetKey].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tagline *</label>
                  <input
                    required
                    value={newTplTagline}
                    onChange={(e) => setNewTplTagline(e.target.value)}
                    placeholder="Short descriptive subtitle"
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Preview Image / Video URL (or Upload Image)</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={newTplArtworkUrl}
                      onChange={(e) => setNewTplArtworkUrl(e.target.value)}
                      placeholder="https://... or /src/assets/images/..."
                      className="flex-1 min-w-[180px] px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#DCD2BF] rounded-lg hover:bg-[#FAF7F2] cursor-pointer shrink-0">
                      <ImagePlus className="w-3.5 h-3.5 text-[#0E4032]" />
                      {uploadingArtwork ? 'Uploading...' : 'Upload Image'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={uploadingArtwork}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleUploadTemplateArtwork(file, 'new');
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <input
                    id="tpl-photo-toggle"
                    type="checkbox"
                    checked={newTplSupportsPhoto}
                    onChange={(e) => setNewTplSupportsPhoto(e.target.checked)}
                  />
                  <label htmlFor="tpl-photo-toggle" className="text-xs font-semibold">
                    Photo-Enabled Template
                  </label>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <input
                    id="tpl-featured-toggle"
                    type="checkbox"
                    checked={newTplIsFeatured}
                    onChange={(e) => setNewTplIsFeatured(e.target.checked)}
                  />
                  <label htmlFor="tpl-featured-toggle" className="text-xs font-semibold">
                    Featured on Homepage
                  </label>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold mb-1">Description *</label>
                  <input
                    required
                    value={newTplDescription}
                    onChange={(e) => setNewTplDescription(e.target.value)}
                    placeholder="Full design description shown on preview page"
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={busyAction || uploadingArtwork}
                    className="px-5 py-2 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer"
                  >
                    Create Template
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-xl border border-[#E5DCCB] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-[#5B635E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowLowPriceOverride}
                  onChange={(e) => setAllowLowPriceOverride(e.target.checked)}
                />
                Allow price below PKR 1,500 override (safety lock prevents accidental 650 or low pricing)
              </label>
            </div>

            <div className="bg-white rounded-xl border border-[#E5DCCB] overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5DCCB] bg-[#FAF7F2] text-[#5B635E]">
                    <th className="py-3 px-4 font-semibold">Template</th>
                    <th className="py-3 px-4 font-semibold">Category &amp; Collection</th>
                    <th className="py-3 px-4 font-semibold">Animation &amp; Music</th>
                    <th className="py-3 px-4 font-semibold">Price (PKR)</th>
                    <th className="py-3 px-4 font-semibold">Availability</th>
                    <th className="py-3 px-4 font-semibold text-right">Customize</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E9DC]">
                  {templates.map((tpl) => (
                    <tr key={tpl.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {tpl.artworkUrl ? (
                            <img
                              src={tpl.artworkUrl}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-md object-cover border border-[#E5DCCB] shrink-0"
                            />
                          ) : (
                            <div
                              className="w-10 h-10 rounded-md border shrink-0 flex items-center justify-center font-display text-xs font-semibold"
                              style={{
                                backgroundColor: tpl.palette.bg,
                                borderColor: tpl.palette.border,
                                color: tpl.palette.text,
                              }}
                            >
                              {tpl.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-[#1D2420] flex items-center gap-1.5 flex-wrap">
                              <span>{tpl.name}</span>
                              {tpl.isFeatured && (
                                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#FAF4E8] text-[#7A591E] border border-[#E5C98B] rounded">
                                  Featured
                                </span>
                              )}
                            </div>
                            <div className="font-mono text-[11px] text-[#6B736E]">
                              /template/{tpl.id} · {tpl.supportsPhoto ? 'Photo' : 'Text Only'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#1D2420]">{tpl.category}</div>
                        <div className="text-[11px] text-[#6B736E]">
                          {tpl.collection || 'original'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#1D2420]">{tpl.animationStyle}</div>
                        <div className="text-[11px] text-[#6B736E]">
                          {MUSIC_PRESET_CONFIGS[tpl.musicPreset]?.label || tpl.musicPreset}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min={100}
                          key={`${tpl.id}-${tpl.pricePkr}`}
                          defaultValue={tpl.pricePkr}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val >= 100 && val !== tpl.pricePkr) {
                              void handleUpdateTemplateInline(tpl, { pricePkr: val });
                            }
                          }}
                          className="w-24 px-2.5 py-1 text-xs font-mono border border-[#DCD2BF] rounded tabular-nums"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateTemplateInline(tpl, { isActive: !tpl.isActive })
                          }
                          className={`px-3 py-1 text-xs font-semibold rounded border cursor-pointer ${
                            tpl.isActive
                              ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                              : 'bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]'
                          }`}
                        >
                          {tpl.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTpl(JSON.parse(JSON.stringify(tpl)))}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[#DCD2BF] rounded-md hover:bg-[#FAF7F2] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          {confirmDeleteTplId === tpl.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void handleDeleteTemplate(tpl.id)}
                                className="px-2.5 py-1.5 text-xs font-semibold bg-[#991B1B] text-white rounded-md cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTplId(null)}
                                className="px-2 py-1.5 text-xs font-semibold border border-[#DCD2BF] rounded-md cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTplId(tpl.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] rounded-md hover:bg-[#FEE2E2] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SETTINGS & CATEGORY PRICING */}
        {activeTab === 'settings' && settings && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            {/* Homepage Headings & Second Heading Control */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                    Homepage Headings &amp; Second Heading
                  </h2>
                  <p className="text-xs text-[#5B635E]">
                    Update the main homepage headline, second heading (hero subheading), and section titles shown across the homepage.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer self-start sm:self-auto"
                >
                  Save Headings
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Top Eyebrow Label</label>
                  <input
                    value={settings.heroEyebrow ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, heroEyebrow: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Main Heading (H1)</label>
                  <input
                    value={settings.heroHeading ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, heroHeading: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    Homepage Second Heading / Hero Subheading
                  </label>
                  <textarea
                    rows={2}
                    value={settings.heroSubheading ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, heroSubheading: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Categories Eyebrow</label>
                  <input
                    value={settings.categoriesEyebrow ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, categoriesEyebrow: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Categories Section Heading</label>
                  <input
                    value={settings.categoriesHeading ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, categoriesHeading: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Featured Collection Label</label>
                  <input
                    value={settings.featuredEyebrow ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, featuredEyebrow: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Featured Section Heading</label>
                  <input
                    value={settings.featuredHeading ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, featuredHeading: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Support & Contact Settings */}
              <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                      Support &amp; Contact Settings
                    </h2>
                    <p className="text-xs text-[#5B635E] mt-1">
                      Control the floating WhatsApp &amp; Telegram support buttons shown across the storefront.
                    </p>
                  </div>
                </div>

                {/* Toggle Switches */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E5DCCB] bg-[#FAF7F2]/80">
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageCircle className="w-4 h-4 text-[#0E4032] shrink-0" />
                      <span className="text-xs font-semibold text-[#1D2420] truncate">
                        WhatsApp Support
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.whatsappEnabled ?? true}
                      aria-label="Enable WhatsApp Support"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          whatsappEnabled: !(settings.whatsappEnabled ?? true),
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                        (settings.whatsappEnabled ?? true) ? 'bg-[#0E4032]' : 'bg-[#D1D5DB]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                          (settings.whatsappEnabled ?? true) ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E5DCCB] bg-[#FAF7F2]/80">
                    <div className="flex items-center gap-2 min-w-0">
                      <Send className="w-4 h-4 text-[#229ED9] shrink-0" />
                      <span className="text-xs font-semibold text-[#1D2420] truncate">
                        Telegram Support
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.telegramEnabled ?? true}
                      aria-label="Enable Telegram Support"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          telegramEnabled: !(settings.telegramEnabled ?? true),
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                        (settings.telegramEnabled ?? true) ? 'bg-[#229ED9]' : 'bg-[#D1D5DB]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                          (settings.telegramEnabled ?? true) ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    value={settings.whatsappNumber}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappNumber: e.target.value })
                    }
                    placeholder="923086867338"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                  />
                  <p className="mt-1 text-[11px] text-[#6B736E]">
                    e.g., 923086867338 without + or spaces
                  </p>
                </div>

                {hasWhatsappMismatch(settings) && (
                  <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
                    Warning: WhatsApp Display Number ({settings.whatsappDisplay}) does not match Link Number ({settings.whatsappNumber}). Please keep both numbers matching.
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    WhatsApp Pre-filled Message
                  </label>
                  <textarea
                    rows={2}
                    value={settings.whatsappMessage ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappMessage: e.target.value })
                    }
                    placeholder="Assalam-o-Alaikum Invora! I have a question about an invitation card."
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Telegram Username
                  </label>
                  <input
                    value={settings.telegramUsername ?? ''}
                    onChange={(e) =>
                      setSettings({ ...settings, telegramUsername: e.target.value })
                    }
                    placeholder="invora_support"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                  />
                  <p className="mt-1 text-[11px] text-[#6B736E]">
                    e.g., invora_support without @
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      WhatsApp Display Number
                    </label>
                    <input
                      required
                      value={settings.whatsappDisplay}
                      onChange={(e) =>
                        setSettings({ ...settings, whatsappDisplay: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Support Email</label>
                    <input
                      type="email"
                      required
                      value={settings.supportEmail}
                      onChange={(e) =>
                        setSettings({ ...settings, supportEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Studio Address</label>
                    <input
                      value={settings.contactAddress ?? ''}
                      onChange={(e) =>
                        setSettings({ ...settings, contactAddress: e.target.value })
                      }
                      placeholder="DHA Phase 5, Lahore, Pakistan"
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Studio Hours</label>
                    <input
                      value={settings.contactHours ?? ''}
                      onChange={(e) =>
                        setSettings({ ...settings, contactHours: e.target.value })
                      }
                      placeholder="Mon — Sat: 10:00 AM — 9:00 PKT"
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleSaveSupportSettings()}
                    className="px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer transition-colors"
                  >
                    Save Support Settings
                  </button>
                </div>
              </div>

              {/* Payment Accounts */}
              <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                  Manual Payment Accounts (PKR)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">JazzCash Title</label>
                    <input
                      required
                      value={settings.jazzcashTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, jazzcashTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">JazzCash Number</label>
                    <input
                      required
                      value={settings.jazzcashNumber}
                      onChange={(e) =>
                        setSettings({ ...settings, jazzcashNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Easypaisa Title</label>
                    <input
                      required
                      value={settings.easypaisaTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, easypaisaTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Easypaisa Number</label>
                    <input
                      required
                      value={settings.easypaisaNumber}
                      onChange={(e) =>
                        setSettings({ ...settings, easypaisaNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Bank Name</label>
                    <input
                      required
                      value={settings.bankName}
                      onChange={(e) =>
                        setSettings({ ...settings, bankName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Bank Account Title</label>
                    <input
                      required
                      value={settings.bankAccountTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, bankAccountTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Account Number</label>
                    <input
                      required
                      value={settings.bankAccountNumber}
                      onChange={(e) =>
                        setSettings({ ...settings, bankAccountNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">IBAN</label>
                    <input
                      required
                      value={settings.bankIban}
                      onChange={(e) =>
                        setSettings({ ...settings, bankIban: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Music & Envelope Animation Experience Settings */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-5">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#B89352]" />
                  <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                    Music &amp; Envelope Animation Settings
                  </h2>
                </div>
                <p className="text-xs text-[#5B635E] mt-1">
                  Control the global luxury envelope opening animation, floating petals, and music player behavior across all public invitations.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.experience?.enablePetals ?? true}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          experience: {
                            ...(settings.experience || {
                              enablePetals: true,
                              enableMusicControls: true,
                              animationPace: 'standard',
                              defaultMusicVolume: 0.28,
                            }),
                            enablePetals: e.target.checked,
                          },
                        })
                      }
                    />
                    Enable floating flower petals &amp; golden particle effects
                  </label>

                  <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.experience?.enableMusicControls ?? true}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          experience: {
                            ...(settings.experience || {
                              enablePetals: true,
                              enableMusicControls: true,
                              animationPace: 'standard',
                              defaultMusicVolume: 0.28,
                            }),
                            enableMusicControls: e.target.checked,
                          },
                        })
                      }
                    />
                    Show Play/Pause &amp; Mute background music controls to guests
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Envelope Opening Pace
                    </label>
                    <select
                      value={settings.experience?.animationPace ?? 'standard'}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          experience: {
                            ...(settings.experience || {
                              enablePetals: true,
                              enableMusicControls: true,
                              animationPace: 'standard',
                              defaultMusicVolume: 0.28,
                            }),
                            animationPace: e.target.value as 'brisk' | 'standard' | 'graceful',
                          },
                        })
                      }
                      className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                    >
                      <option value="brisk">Brisk (~2.6 seconds)</option>
                      <option value="standard">Standard (~3.8 seconds)</option>
                      <option value="graceful">Graceful (~4.7 seconds)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Default Music Volume ({Math.round((settings.experience?.defaultMusicVolume ?? 0.28) * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={Math.round((settings.experience?.defaultMusicVolume ?? 0.28) * 100)}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          experience: {
                            ...(settings.experience || {
                              enablePetals: true,
                              enableMusicControls: true,
                              animationPace: 'standard',
                              defaultMusicVolume: 0.28,
                            }),
                            defaultMusicVolume: Number(e.target.value) / 100,
                          },
                        })
                      }
                      className="w-full mt-2 accent-[#0E4032]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Category Pricing Table */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                    Category Pricing Controls (PKR)
                  </h2>
                  <p className="text-xs text-[#5B635E]">
                    Update standard and photo-enabled pricing across all categories without modifying code.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncCategoryPrices}
                    onChange={(e) => setSyncCategoryPrices(e.target.checked)}
                  />
                  Apply prices to existing templates on save
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ALL_CATEGORIES.map((cat) => {
                  const cfg = settings.categoryPricing[cat] || { standard: 1500, photo: 1800 };
                  return (
                    <div
                      key={cat}
                      className="p-4 rounded-xl border border-[#E5DCCB] bg-[#FAF7F2]/70 space-y-3"
                    >
                      <div className="font-semibold text-sm text-[#0E4032]">{cat}</div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-[#5B635E] mb-1">
                            Non-Photo (PKR)
                          </label>
                          <input
                            type="number"
                            min={100}
                            value={cfg.standard}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                categoryPricing: {
                                  ...settings.categoryPricing,
                                  [cat]: { ...cfg, standard: Number(e.target.value) },
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#DCD2BF] rounded tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#5B635E] mb-1">
                            With Photo (PKR)
                          </label>
                          <input
                            type="number"
                            min={100}
                            value={cfg.photo}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                categoryPricing: {
                                  ...settings.categoryPricing,
                                  [cat]: { ...cfg, photo: Number(e.target.value) },
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#DCD2BF] rounded tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B635E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowLowPriceOverride}
                    onChange={(e) => setAllowLowPriceOverride(e.target.checked)}
                  />
                  Allow prices below PKR 1,500 override
                </label>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-6 py-2.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer"
                >
                  Save All Studio Settings
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Change Admin Password Card inside Settings */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-xl border border-[#E5DCCB] p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1D2420]">
                Admin Password Security
              </h2>
              <p className="text-xs text-[#5B635E]">
                Update your admin sign-in password (if using Railway environment variables, update ADMIN_PASSWORD in Railway Variables instead).
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={curPassword}
                  onChange={(e) => setCurPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">New Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={nextPassword}
                  onChange={(e) => setNextPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmNextPassword}
                  onChange={(e) => setConfirmNextPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={pwBusy}
                className="px-5 py-2 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer"
              >
                {pwBusy ? 'Updating...' : 'Update Admin Password'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* TEMPLATE STUDIO EDITOR MODAL */}
      {editingTpl && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveEditedTemplate}
            className="bg-[#FAF7F2] w-full max-w-5xl h-full overflow-y-auto shadow-2xl border-l border-[#E5DCCB] p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E5DCCB] pb-4">
              <div>
                <div className="text-xs font-mono text-[#6B736E]">{editingTpl.id}</div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D2420]">
                  Edit Template: {editingTpl.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingTpl(null)}
                className="p-2 rounded-lg hover:bg-[#EFE8DB] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Metadata, Artwork, Animation & Music, Sample Content */}
              <div className="lg:col-span-7 space-y-5">
                <div className="bg-white rounded-xl border border-[#E5DCCB] p-5 space-y-4">
                  <h3 className="font-display text-lg font-semibold">
                    1. Pricing, Details &amp; Artwork
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Template Name *</label>
                      <input
                        required
                        value={editingTpl.name}
                        onChange={(e) => setEditingTpl({ ...editingTpl, name: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Template URL</label>
                      <input
                        readOnly
                        value={`/template/${editingTpl.id}`}
                        className="w-full px-3 py-2 text-xs font-mono bg-[#FAF7F2] text-[#5B635E] border border-[#DCD2BF] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Category *</label>
                      <select
                        value={editingTpl.category}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl,
                            category: e.target.value as InvitationCategory,
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                      >
                        {ALL_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Collection *</label>
                      <select
                        value={editingTpl.collection || 'original'}
                        onChange={(e) =>
                          setEditingTpl({ ...editingTpl, collection: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                      >
                        {(settings?.collections && settings.collections.length > 0
                          ? settings.collections
                          : [
                              { id: 'new', name: 'New 25 Collection' },
                              { id: 'lab', name: '5 Bespoke Lab' },
                              { id: 'premium', name: '20 Premium' },
                              { id: 'original', name: 'Original 30' },
                            ]
                        ).map((col) => (
                          <option key={col.id} value={col.id}>
                            {col.name} ({col.id})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Price (PKR) *</label>
                      <input
                        type="number"
                        min={100}
                        required
                        value={editingTpl.pricePkr}
                        onChange={(e) =>
                          setEditingTpl({ ...editingTpl, pricePkr: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Display Order</label>
                      <input
                        type="number"
                        min={1}
                        value={editingTpl.sortOrder ?? 999}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl,
                            sortOrder: Number(e.target.value) || 999,
                          })
                        }
                        className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Design Variant</label>
                      <select
                        value={editingTpl.designVariant}
                        onChange={(e) =>
                          setEditingTpl({ ...editingTpl, designVariant: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                      >
                        {DESIGN_VARIANT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Tagline *</label>
                      <input
                        required
                        value={editingTpl.tagline}
                        onChange={(e) => setEditingTpl({ ...editingTpl, tagline: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Description *</label>
                      <textarea
                        required
                        rows={2}
                        value={editingTpl.description}
                        onChange={(e) =>
                          setEditingTpl({ ...editingTpl, description: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingTpl.supportsPhoto}
                        onChange={(e) =>
                          setEditingTpl({ ...editingTpl, supportsPhoto: e.target.checked })
                        }
                      />
                      Photo-Enabled Template
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingTpl.isFeatured)}
                        onChange={(e) =>
                          setEditingTpl({ ...editingTpl, isFeatured: e.target.checked })
                        }
                      />
                      Featured on Homepage
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={editingTpl.isActive}
                        onChange={(e) =>
                          setEditingTpl({ ...editingTpl, isActive: e.target.checked })
                        }
                      />
                      Active in Storefront
                    </label>
                  </div>

                  {/* Artwork URL & Uploader */}
                  <div className="pt-3 border-t border-[#F0E9DC] space-y-2.5">
                    <label className="block text-xs font-semibold">
                      Preview Image / Artwork URL (or Upload Image)
                    </label>
                    <input
                      value={editingTpl.artworkUrl || ''}
                      onChange={(e) =>
                        setEditingTpl({
                          ...editingTpl,
                          artworkUrl: e.target.value.trim() || null,
                        })
                      }
                      placeholder="https://... or /src/assets/images/..."
                      className="w-full px-3 py-2 text-xs font-mono border border-[#DCD2BF] rounded-lg"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      {editingTpl.artworkUrl && (
                        <img
                          src={editingTpl.artworkUrl}
                          alt="Template Artwork"
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-lg object-cover border border-[#DCD2BF]"
                        />
                      )}
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FAF7F2] border border-[#DCD2BF] rounded-lg hover:bg-[#EFE8DB] cursor-pointer">
                        <ImagePlus className="w-3.5 h-3.5 text-[#0E4032]" />
                        {uploadingArtwork ? 'Uploading Image...' : 'Upload New Image'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          disabled={uploadingArtwork}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void handleUploadTemplateArtwork(file, 'edit');
                          }}
                        />
                      </label>
                      {editingTpl.artworkUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingTpl({ ...editingTpl, artworkUrl: null })}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[#991B1B] border border-[#FECACA] bg-[#FEF2F2] rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Clear Image
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Animation & Music Section */}
                <div className="bg-white rounded-xl border border-[#E5DCCB] p-5 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <Music className="w-4 h-4 text-[#B89352]" />
                    <h3 className="font-display text-lg font-semibold">
                      2. Opening Animation &amp; Background Music
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Animation Style</label>
                      <select
                        value={editingTpl.animationStyle}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl,
                            animationStyle: e.target.value as AnimationStyle,
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                      >
                        {ANIMATION_STYLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Music Track Preset</label>
                      <select
                        value={editingTpl.musicPreset}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl,
                            musicPreset: e.target.value as MusicPreset,
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                      >
                        {(Object.keys(MUSIC_PRESET_CONFIGS) as MusicPreset[]).map((key) => (
                          <option key={key} value={key}>
                            {MUSIC_PRESET_CONFIGS[key].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Sample Invitation Content */}
                <div className="bg-white rounded-xl border border-[#E5DCCB] p-5 space-y-3.5">
                  <h3 className="font-display text-lg font-semibold">
                    3. Default Sample Invitation Wording
                  </h3>
                  <InvitationFormFields
                    category={editingTpl.category}
                    supportsPhoto={editingTpl.supportsPhoto}
                    value={editingTpl.sampleData}
                    onChange={(nextSample) =>
                      setEditingTpl({ ...editingTpl, sampleData: nextSample })
                    }
                  />
                </div>
              </div>

              {/* Right Column: Live Card Preview */}
              <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8E6D3B]">
                  Live Template Card Preview
                </div>
                <InvitationCardRenderer
                  template={editingTpl}
                  details={editingTpl.sampleData}
                  compact
                />
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingTpl(null)}
                    className="px-4 py-2.5 text-xs font-semibold border border-[#DCD2BF] rounded-lg hover:bg-[#EFE8DB] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyAction || uploadingArtwork}
                    className="px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer"
                  >
                    {busyAction ? 'Saving...' : 'Save Template Changes'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ORDER INSPECTOR & WORKFLOW DRAWER */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF7F2] w-full max-w-4xl h-full overflow-y-auto shadow-2xl border-l border-[#E5DCCB] p-6 sm:p-8 space-y-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5DCCB] pb-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono text-lg font-bold text-[#0E4032]">
                    {selectedOrder.id}
                  </span>
                  <StatusTag label={selectedOrder.status} />
                  <StatusTag label={selectedOrder.paymentStatus} />
                  {selectedOrder.isDemo && <StatusTag label="DEMO" />}
                </div>
                <div className="mt-1 text-sm text-[#4D5650]">
                  {selectedOrder.customerName} · {selectedOrder.customerWhatsapp} ·{' '}
                  <strong>{formatPkr(selectedOrder.pricePkr)}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-lg hover:bg-[#EFE8DB] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step 1: WhatsApp Communication Helpers */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  void copyToClipboard('waNum', selectedOrder.customerWhatsapp)
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#DCD2BF] rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
              >
                {copiedId === 'waNum' ? <Check className="w-3.5 h-3.5 text-[#0E4032]" /> : <Copy className="w-3.5 h-3.5" />}
                Copy WhatsApp Number
              </button>

              <a
                href={normalizeWhatsappHref(
                  selectedOrder.customerWhatsapp,
                  `Assalam-o-Alaikum ${selectedOrder.customerName}, regarding your INVORA order ${selectedOrder.id}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#0E4032] text-white rounded-lg hover:bg-[#145542]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Open WhatsApp Chat
              </a>

              <button
                type="button"
                onClick={() =>
                  void copyToClipboard('payInstr', paymentInstructionsCopyText)
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#DCD2BF] rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
              >
                {copiedId === 'payInstr' ? <Check className="w-3.5 h-3.5 text-[#0E4032]" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Payment Instructions
              </button>
            </div>

            {/* Step 2: Payment Verification */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold">
                  1. Manual Payment Verification ({selectedOrder.paymentMethod})
                </h3>
                <StatusTag label={selectedOrder.paymentStatus} />
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={referenceNote}
                  onChange={(e) => setReferenceNote(e.target.value)}
                  placeholder="Optional transaction ID / JazzCash TID note..."
                  className="flex-1 px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                />
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => void handlePaymentUpdate('Paid')}
                  className="px-4 py-2 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  Mark as Paid
                </button>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => void handlePaymentUpdate('Rejected')}
                  className="px-4 py-2 text-xs font-semibold border border-[#FECACA] text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  Reject Payment
                </button>
              </div>
            </div>

            {/* Step 3: Private One-Time Edit Link */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-5 space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-display text-xl font-semibold">
                    2. Private One-Time Edit Link
                  </h3>
                  <p className="text-xs text-[#5B635E]">
                    Available after payment verification. Link permanently closes as soon as customer clicks Save Changes.
                  </p>
                </div>
                {selectedOrder.latestEditToken && (
                  <StatusTag label={selectedOrder.latestEditToken.status} />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={busyAction || selectedOrder.paymentStatus !== 'Paid'}
                  onClick={() => void handleGenerateEditLink()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] disabled:opacity-45 rounded-lg cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  {selectedOrder.latestEditToken
                    ? 'Generate Replacement Edit Link'
                    : 'Generate One-Time Edit Link'}
                </button>

                {selectedOrder.latestEditToken?.status === 'Active' && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleRevokeEditLink()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#FECACA] text-[#991B1B] rounded-lg hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <ShieldOff className="w-3.5 h-3.5" />
                    Revoke Unused Link
                  </button>
                )}
              </div>

              {generatedEditUrl && (
                <div className="p-3.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] space-y-2">
                  <div className="text-[11px] font-semibold text-[#1E40AF]">
                    New One-Time Edit Link (copy &amp; send now — raw token is not stored):
                  </div>
                  <div className="font-mono text-xs break-all text-[#1D2420] bg-white p-2 rounded border border-[#DBEAFE]">
                    {generatedEditUrl}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void copyToClipboard('editUrl', generatedEditUrl)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#BFDBFE] rounded-md cursor-pointer"
                    >
                      {copiedId === 'editUrl' ? <Check className="w-3.5 h-3.5 text-[#0E4032]" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Edit Link
                    </button>
                    <a
                      href={normalizeWhatsappHref(
                        selectedOrder.customerWhatsapp,
                        `Assalam-o-Alaikum ${selectedOrder.customerName}! Your payment for INVORA order ${selectedOrder.id} is verified.\n\nPlease use this private ONE-TIME Edit Link to review & finalize your invitation details:\n${generatedEditUrl}\n\nNote: Once you click Save Changes, this link closes automatically for security.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1E40AF] text-white rounded-md"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Send Edit Link on WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Step 4: Review Customer Details & Approve / Activate */}
            <div className="bg-white rounded-xl border border-[#E5DCCB] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E9DC] pb-3">
                <h3 className="font-display text-xl font-semibold">
                  3. Customer Invitation Review &amp; Publishing
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingCustomerData((v) => !v)}
                  className="px-3 py-1.5 text-xs font-semibold border border-[#DCD2BF] rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
                >
                  {editingCustomerData ? 'Cancel Admin Edit' : 'Edit Details as Admin'}
                </button>
              </div>

              {editingCustomerData && customerDataDraft ? (
                <div className="space-y-4">
                  <InvitationFormFields
                    category={selectedOrder.category}
                    supportsPhoto={Boolean(selectedOrder.supportsPhoto)}
                    value={customerDataDraft}
                    onChange={setCustomerDataDraft}
                  />
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleSaveAdminEdits()}
                    className="px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer"
                  >
                    Save Admin Corrections
                  </button>
                </div>
              ) : (
                selectedTemplate && (
                  <InvitationCardRenderer
                    template={selectedTemplate}
                    details={selectedOrder.invitationData}
                    interactive
                  />
                )
              )}

              <div className="pt-3 border-t border-[#F0E9DC] space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Internal Admin Notes</label>
                  <input
                    type="text"
                    value={adminNotesDraft}
                    onChange={(e) => setAdminNotesDraft(e.target.value)}
                    placeholder="Notes about customer requests or review status..."
                    className="w-full px-3 py-2 text-xs border border-[#DCD2BF] rounded-lg"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleApproveAndActivate()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white hover:bg-[#145542] rounded-lg cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve &amp; Activate Public Link
                  </button>

                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleSaveAdminEdits('Rejected')}
                    className="px-4 py-2.5 text-xs font-semibold border border-[#FECACA] text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg cursor-pointer"
                  >
                    Reject (Request Changes)
                  </button>

                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleSaveAdminEdits('Completed')}
                    className="px-4 py-2.5 text-xs font-semibold border border-[#DCD2BF] rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
                  >
                    Mark Completed
                  </button>
                </div>
              </div>

              {/* Public Link Panel */}
              {selectedOrder.publicSlug && (
                <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#065F46]">
                      Public Invitation URL ({selectedOrder.isPublicActive ? 'Active & Live' : 'Deactivated'})
                    </span>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => void handleTogglePublic(!selectedOrder.isPublicActive)}
                      className="px-3 py-1 text-xs font-semibold bg-white border border-[#A7F3D0] rounded-md cursor-pointer"
                    >
                      {selectedOrder.isPublicActive ? 'Deactivate / Revoke' : 'Reactivate Public Link'}
                    </button>
                  </div>

                  <div className="font-mono text-xs bg-white p-2.5 rounded border border-[#A7F3D0] break-all">
                    {`${window.location.origin}/i/${selectedOrder.publicSlug}`}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void copyToClipboard(
                          'pubUrl',
                          `${window.location.origin}/i/${selectedOrder.publicSlug}`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#A7F3D0] rounded-md cursor-pointer"
                    >
                      {copiedId === 'pubUrl' ? <Check className="w-3.5 h-3.5 text-[#0E4032]" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Final Link
                    </button>
                    <a
                      href={`/i/${selectedOrder.publicSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#A7F3D0] rounded-md"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Open Public Page
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={normalizeWhatsappHref(
                        selectedOrder.customerWhatsapp,
                        `Assalam-o-Alaikum ${selectedOrder.customerName}! Your INVORA digital invitation is now approved and live.\n\nShare this link with your guests:\n${window.location.origin}/i/${selectedOrder.publicSlug}\n\nThank you for celebrating with INVORA!`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0E4032] text-white rounded-md"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Send Final Link on WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
