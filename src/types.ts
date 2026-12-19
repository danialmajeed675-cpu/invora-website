export type InvitationCategory =
  | 'Wedding'
  | 'Mehndi'
  | 'Birthday'
  | 'Engagement'
  | 'Anniversary'
  | 'Party';

export const PRIMARY_CATEGORIES: InvitationCategory[] = [
  'Wedding',
  'Mehndi',
  'Birthday',
  'Engagement',
  'Anniversary',
];

export const ALL_CATEGORIES: InvitationCategory[] = [
  'Wedding',
  'Mehndi',
  'Birthday',
  'Engagement',
  'Anniversary',
  'Party',
];

export type OrderStatus =
  | 'Pending Payment'
  | 'Paid'
  | 'Edit Link Generated'
  | 'Pending Review'
  | 'Approved'
  | 'Rejected'
  | 'Completed'
  | 'Cancelled';

export type PaymentStatus = 'Pending Payment' | 'Paid' | 'Rejected';

export type PaymentMethod = 'JazzCash' | 'Easypaisa' | 'Bank Transfer';

export interface InvitationDetails {
  brideName?: string;
  groomName?: string;
  celebrantName?: string;
  milestoneYears?: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  venueAddress: string;
  message: string;
  googleMapsUrl?: string;
  contactWhatsapp: string;
  additionalDetails?: string;
  photoUrl?: string;
}

export interface TemplatePalette {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
  dark?: boolean;
}

export type AnimationStyle =
  | 'royal-arch'
  | 'silk-slide'
  | 'velvet-bloom'
  | 'marigold-swirl'
  | 'peony-float'
  | 'starlight-shimmer'
  | 'petals-drift'
  | 'palace-gates'
  | 'marigold-dholki'
  | 'starry-fireworks'
  | 'sky-lanterns'
  | 'chandelier-sparkle';

export type MusicPreset =
  | 'wedding-sitar-harp'
  | 'wedding-champagne-waltz'
  | 'wedding-velvet-strings'
  | 'wedding-piano-minimal'
  | 'wedding-rose-serenade'
  | 'mehndi-genda-dholki'
  | 'mehndi-folk-jhoomar'
  | 'mehndi-sufi-lantern'
  | 'birthday-peony-chimes'
  | 'birthday-sunny-marimba'
  | 'birthday-jazz-nocturne'
  | 'engagement-jasmine-lute'
  | 'anniversary-heirloom-cello'
  | 'anniversary-golden-memoir'
  | 'anniversary-blush-sonnet';

export interface ExperienceSettings {
  enablePetals: boolean;
  enableMusicControls: boolean;
  animationPace: 'brisk' | 'standard' | 'graceful';
  defaultMusicVolume: number;
}

export interface CollectionConfig {
  id: string;
  name: string;
  label: string;
  description?: string;
}

export interface CategoryConfig {
  id: InvitationCategory;
  name: string;
  description: string;
  catalogTitle: string;
  catalogSubtitle: string;
  displayOrder: number;
  showOnHomepage: boolean;
}

export interface InvitationTemplate {
  id: string;
  name: string;
  category: InvitationCategory;
  supportsPhoto: boolean;
  pricePkr: number;
  isActive: boolean;
  tagline: string;
  description: string;
  designVariant: string;
  animationStyle: AnimationStyle;
  musicPreset: MusicPreset;
  palette: TemplatePalette;
  artworkUrl?: string | null;
  sampleData: InvitationDetails;
  sortOrder: number;
  collection?: string;
  isFeatured?: boolean;
}

export interface CategoryPricingConfig {
  standard: number;
  photo: number;
}

export interface SiteSettings {
  whatsappEnabled: boolean;
  whatsappNumber: string;
  whatsappMessage: string;
  whatsappDisplay: string;
  telegramEnabled: boolean;
  telegramUsername: string;
  supportEmail: string;
  contactAddress: string;
  contactHours: string;
  jazzcashTitle: string;
  jazzcashNumber: string;
  easypaisaTitle: string;
  easypaisaNumber: string;
  bankName: string;
  bankAccountTitle: string;
  bankAccountNumber: string;
  bankIban: string;
  heroEyebrow: string;
  heroHeading: string;
  heroSubheading: string;
  categoriesEyebrow: string;
  categoriesHeading: string;
  featuredEyebrow: string;
  featuredHeading: string;
  categories: CategoryConfig[];
  collections: CollectionConfig[];
  categoryPricing: Record<InvitationCategory, CategoryPricingConfig>;
  experience: ExperienceSettings;
}

export interface EditTokenSummary {
  id: string;
  expiresAt: string;
  usedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  status: 'Active' | 'Used' | 'Revoked' | 'Expired';
}

export interface OrderRecord {
  id: string;
  customerName: string;
  customerWhatsapp: string;
  category: InvitationCategory;
  templateId: string;
  templateName?: string;
  supportsPhoto?: boolean;
  pricePkr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  invitationData: InvitationDetails;
  adminNotes: string;
  publicSlug: string | null;
  isPublicActive: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  latestEditToken?: EditTokenSummary | null;
}

export interface PublicInvitationPayload {
  slug: string;
  category: InvitationCategory;
  template: InvitationTemplate;
  invitationData: InvitationDetails;
  activatedAt: string;
  experience?: ExperienceSettings;
}

export interface AdminStats {
  totalOrders: number;
  pendingPayments: number;
  verifiedPayments: number;
  pendingReview: number;
  approvedOrders: number;
  activeInvitations: number;
}
