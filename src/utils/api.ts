import type {
  AdminStats,
  InvitationCategory,
  InvitationDetails,
  InvitationTemplate,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PublicInvitationPayload,
  SiteSettings,
} from '../types';

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export function normalizeWhatsappHref(phone: string, text?: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  const formatted = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${formatted}${query}`;
}

export function normalizeTelegramHref(username: string): string {
  const clean = username.trim().replace(/^@+/, '').replace(/\s+/g, '');
  return `https://t.me/${encodeURIComponent(clean)}`;
}

export function isSafeExternalUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getPublicSettings: () => requestJson<SiteSettings>('/api/settings/public'),

  getTemplates: (category?: InvitationCategory | 'All') => {
    const q = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return requestJson<{ templates: InvitationTemplate[] }>(`/api/templates${q}`);
  },

  getTemplateById: (id: string) =>
    requestJson<{ template: InvitationTemplate }>(`/api/templates/${encodeURIComponent(id)}`),

  uploadPhoto: async (file: File): Promise<string> => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      throw new Error('Only JPG, PNG, and WebP photos are supported.');
    }
    if (file.size > 2_500_000) {
      throw new Error('Photo must be smaller than 2.5 MB.');
    }
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
    const res = await requestJson<{ url: string }>('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mimeType: file.type,
        dataBase64,
      }),
    });
    return res.url;
  },

  createOrder: (payload: {
    customerName: string;
    customerWhatsapp: string;
    templateId: string;
    paymentMethod: PaymentMethod;
    invitationData: InvitationDetails;
  }) =>
    requestJson<{
      order: {
        id: string;
        customerName: string;
        category: InvitationCategory;
        templateId: string;
        templateName: string;
        pricePkr: number;
        paymentMethod: PaymentMethod;
        paymentStatus: PaymentStatus;
        status: OrderStatus;
        createdAt: string;
      };
    }>('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  getPaymentSummary: (orderId: string) =>
    requestJson<{
      order: {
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
      };
    }>(`/api/orders/${encodeURIComponent(orderId)}/payment-summary`),

  getEditPayload: (token: string) =>
    requestJson<{
      orderId: string;
      customerName: string;
      category: InvitationCategory;
      expiresAt: string;
      template: InvitationTemplate;
      invitationData: InvitationDetails;
    }>(`/api/edit/${encodeURIComponent(token)}`),

  saveEditChanges: (token: string, invitationData: InvitationDetails) =>
    requestJson<{ ok: boolean; orderId: string; message: string }>(
      `/api/edit/${encodeURIComponent(token)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationData }),
      },
    ),

  getPublicInvitation: (slug: string) =>
    requestJson<{ invitation: PublicInvitationPayload }>(
      `/api/public/${encodeURIComponent(slug)}`,
    ),

  // Admin endpoints (token kept in React memory only)
  getAdminAuthStatus: () =>
    requestJson<{ configured: boolean; envManaged: boolean }>('/api/admin/auth/status'),

  bootstrapAdmin: (email: string, password: string) =>
    requestJson<{ token: string; email: string }>('/api/admin/auth/bootstrap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  loginAdmin: (email: string, password: string) =>
    requestJson<{ token: string; email: string }>('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  getAdminOverview: (token: string, search?: string, status?: string) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status && status !== 'All') params.set('status', status);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return requestJson<{
      stats: AdminStats;
      orders: OrderRecord[];
      templates: InvitationTemplate[];
      settings: SiteSettings;
    }>(`/api/admin/overview${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  createDemoOrder: (token: string) =>
    requestJson<{ order: OrderRecord }>('/api/admin/demo-order', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }),

  updatePaymentStatus: (
    token: string,
    orderId: string,
    paymentStatus: PaymentStatus,
    referenceNote?: string,
  ) =>
    requestJson<{ order: OrderRecord }>(
      `/api/admin/orders/${encodeURIComponent(orderId)}/payment`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paymentStatus, referenceNote }),
      },
    ),

  generateEditLink: (token: string, orderId: string) =>
    requestJson<{ token: string; editPath: string; expiresAt: string; order: OrderRecord }>(
      `/api/admin/orders/${encodeURIComponent(orderId)}/edit-link`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
    ),

  revokeEditLink: (token: string, orderId: string) =>
    requestJson<{ order: OrderRecord }>(
      `/api/admin/orders/${encodeURIComponent(orderId)}/revoke-edit-link`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
    ),

  updateOrderDetails: (
    token: string,
    orderId: string,
    payload: {
      status?: OrderStatus;
      adminNotes?: string;
      invitationData?: InvitationDetails;
    },
  ) =>
    requestJson<{ order: OrderRecord }>(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }),

  approveAndActivate: (token: string, orderId: string) =>
    requestJson<{ order: OrderRecord; publicPath: string | null }>(
      `/api/admin/orders/${encodeURIComponent(orderId)}/approve-activate`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
    ),

  togglePublicActive: (token: string, orderId: string, active: boolean) =>
    requestJson<{ order: OrderRecord }>(
      `/api/admin/orders/${encodeURIComponent(orderId)}/toggle-public`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ active }),
      },
    ),

  createTemplate: (
    token: string,
    payload: Omit<InvitationTemplate, 'id' | 'isActive' | 'sortOrder'> & {
      id?: string;
      sortOrder?: number;
      collection?: string;
      isFeatured?: boolean;
    },
  ) =>
    requestJson<{ template: InvitationTemplate }>('/api/admin/templates', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }),

  updateTemplate: (
    token: string,
    id: string,
    patch: Partial<{
      name: string;
      category: InvitationCategory;
      supportsPhoto: boolean;
      pricePkr: number;
      isActive: boolean;
      tagline: string;
      description: string;
      designVariant: string;
      animationStyle: InvitationTemplate['animationStyle'];
      musicPreset: InvitationTemplate['musicPreset'];
      artworkUrl: string | null;
      sampleData: InvitationDetails;
      sortOrder: number;
      collection: string;
      isFeatured: boolean;
    }>,
  ) =>
    requestJson<{ template: InvitationTemplate }>(
      `/api/admin/templates/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      },
    ),

  saveSettings: (token: string, settings: SiteSettings, syncTemplates = false) =>
    requestJson<{ settings: SiteSettings; templates: InvitationTemplate[] }>(
      '/api/admin/settings',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...settings, syncTemplates }),
      },
    ),

  deleteTemplate: (token: string, id: string) =>
    requestJson<{ success: boolean }>(`/api/admin/templates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),

  restoreBackup: (token: string, jsonStr: string) =>
    requestJson<{ success: boolean; templateCount: number }>('/api/admin/restore', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: jsonStr,
    }),

  changeAdminPassword: (token: string, currentPassword: string, newPassword: string) =>
    requestJson<{ ok: boolean }>('/api/admin/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};
