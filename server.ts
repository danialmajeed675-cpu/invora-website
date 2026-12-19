import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import {
  adminUpdateOrder,
  applyCategoryPricingToTemplates,
  approveAndActivateInvitation,
  consumeEditTokenAndSave,
  createOrder,
  createTemplate,
  generateOneTimeEditLink,
  getAdminStats,
  getOrderById,
  getOrderPaymentSummary,
  getPublicInvitationBySlug,
  getSettings,
  getTemplateById,
  listOrders,
  listTemplates,
  revokeActiveEditTokens,
  setPublicInvitationActive,
  updateOrderPaymentStatus,
  updateSettings,
  updateTemplate,
  deleteTemplate,
  exportSiteBackup,
  importSiteBackup,
  uploadsDir,
  validateEditTokenForRead,
} from './server/db.ts';
import {
  bootstrapFirstAdmin,
  changeAdminPassword,
  getAdminAuthStatus,
  requireAdmin,
  signSessionToken,
  verifyAdminLogin,
  type AdminRequest,
} from './server/auth.ts';
import type { InvitationCategory, OrderStatus, PaymentStatus } from './src/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// ==========================================
// Validation Schemas (Zod)
// ==========================================

function isSafeHttpUrl(val?: string | null): boolean {
  if (!val || val.trim() === '') return true;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafePhotoUrl(val?: string | null): boolean {
  if (!val || val.trim() === '') return true;
  const trimmed = val.trim();
  return (
    trimmed.startsWith('/api/uploads/') ||
    trimmed.startsWith('/src/assets/images/') ||
    isSafeHttpUrl(trimmed)
  );
}

const invitationDetailsSchema = z.object({
  brideName: z.string().trim().max(80).optional(),
  groomName: z.string().trim().max(80).optional(),
  celebrantName: z.string().trim().max(100).optional(),
  milestoneYears: z.string().trim().max(60).optional(),
  eventTitle: z.string().trim().min(2, 'Event title is required').max(140),
  eventDate: z.string().trim().min(2, 'Event date is required').max(80),
  eventTime: z.string().trim().min(2, 'Event time is required').max(80),
  venueName: z.string().trim().min(2, 'Venue name is required').max(140),
  venueAddress: z.string().trim().min(4, 'Venue address is required').max(260),
  message: z.string().trim().min(5, 'Invitation message is required').max(600),
  googleMapsUrl: z
    .string()
    .trim()
    .max(500)
    .refine(isSafeHttpUrl, 'Google Maps link must start with https:// or http://')
    .optional()
    .or(z.literal('')),
  contactWhatsapp: z.string().trim().min(7, 'WhatsApp contact number is required').max(30),
  additionalDetails: z.string().trim().max(260).optional(),
  photoUrl: z
    .string()
    .trim()
    .max(260)
    .refine(isSafePhotoUrl, 'Invalid uploaded photo path')
    .optional()
    .or(z.literal('')),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Your full name is required').max(100),
  customerWhatsapp: z.string().trim().min(7, 'Valid WhatsApp number is required').max(30),
  templateId: z.string().trim().min(2).max(100),
  paymentMethod: z.enum(['JazzCash', 'Easypaisa', 'Bank Transfer']),
  invitationData: invitationDetailsSchema,
});

const uploadSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  dataBase64: z.string().min(10).max(4_000_000),
});

const categorySchema = z.enum([
  'Wedding',
  'Mehndi',
  'Birthday',
  'Engagement',
  'Anniversary',
  'Party',
]);

const animationStyleSchema = z.enum([
  'royal-arch',
  'silk-slide',
  'velvet-bloom',
  'marigold-swirl',
  'peony-float',
  'starlight-shimmer',
  'petals-drift',
  'palace-gates',
  'marigold-dholki',
  'starry-fireworks',
  'sky-lanterns',
  'chandelier-sparkle',
]);

const musicPresetSchema = z.enum([
  'wedding-sitar-harp',
  'wedding-champagne-waltz',
  'wedding-velvet-strings',
  'wedding-piano-minimal',
  'wedding-rose-serenade',
  'mehndi-genda-dholki',
  'mehndi-folk-jhoomar',
  'mehndi-sufi-lantern',
  'birthday-peony-chimes',
  'birthday-sunny-marimba',
  'birthday-jazz-nocturne',
  'engagement-jasmine-lute',
  'anniversary-heirloom-cello',
  'anniversary-golden-memoir',
  'anniversary-blush-sonnet',
]);

const settingsSchema = z.object({
  whatsappEnabled: z.boolean().default(true),
  whatsappNumber: z.string().trim().max(25).transform((v) => v.replace(/[^0-9]/g, '')),
  whatsappMessage: z
    .string()
    .trim()
    .max(500)
    .default('Assalam-o-Alaikum Invora! I have a question about an invitation card.'),
  whatsappDisplay: z.string().trim().min(3).max(35),
  telegramEnabled: z.boolean().default(true),
  telegramUsername: z
    .string()
    .trim()
    .max(64)
    .transform((v) => v.replace(/^@+/, '').replace(/\s+/g, '')),
  supportEmail: z.string().trim().email().max(120),
  jazzcashTitle: z.string().trim().min(2).max(100),
  jazzcashNumber: z.string().trim().min(5).max(40),
  easypaisaTitle: z.string().trim().min(2).max(100),
  easypaisaNumber: z.string().trim().min(5).max(40),
  bankName: z.string().trim().min(2).max(100),
  bankAccountTitle: z.string().trim().min(2).max(100),
  bankAccountNumber: z.string().trim().min(4).max(60),
  bankIban: z.string().trim().min(6).max(60),
  contactAddress: z.string().trim().default('DHA Phase 5, Lahore, Pakistan'),
  contactHours: z.string().trim().default('Mon - Sat: 10:00 AM - 8:00 PKT'),
  heroEyebrow: z.string().trim().max(120).default('INVORA Digital Invitation Studio · Pakistan'),
  heroHeading: z.string().trim().max(180).default('Every Celebration Deserves a Beautiful Invitation.'),
  heroSubheading: z
    .string()
    .trim()
    .max(500)
    .default(
      'Create bespoke animated video & digital invitations for Weddings, Mehndi, Birthdays, Engagements, and Anniversaries—with live customization, Google Maps directions, and curated instrumental music.',
    ),
  categoriesEyebrow: z.string().trim().max(120).default('Curated Occasions'),
  categoriesHeading: z.string().trim().max(160).default('Browse by Celebration'),
  featuredEyebrow: z.string().trim().max(120).default('New 25 Bespoke Collection'),
  featuredHeading: z.string().trim().max(160).default('Featured Animated Designs'),
  categories: z
    .array(
      z.object({
        id: categorySchema,
        name: z.string().trim().min(1).max(60),
        description: z.string().trim().max(260),
        catalogTitle: z.string().trim().max(160),
        catalogSubtitle: z.string().trim().max(360),
        displayOrder: z.number().int().min(1).max(50),
        showOnHomepage: z.boolean(),
      }),
    )
    .default([]),
  collections: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      label: z.string(),
      description: z.string().optional(),
    }),
  ).default([]),
  categoryPricing: z.record(
    categorySchema,
    z.object({
      standard: z.number().int().min(100).max(100000),
      photo: z.number().int().min(100).max(100000),
    }),
  ),
  experience: z.object({
    enablePetals: z.boolean(),
    enableMusicControls: z.boolean(),
    animationPace: z.enum(['brisk', 'standard', 'graceful']),
    defaultMusicVolume: z.number().min(0.05).max(1),
  }),
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // ==========================================
  // Public Storefront & Upload APIs
  // ==========================================

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/settings/public', (_req, res) => {
    const s = getSettings();
    res.json({
      whatsappEnabled: s.whatsappEnabled,
      whatsappNumber: s.whatsappNumber,
      whatsappMessage: s.whatsappMessage,
      whatsappDisplay: s.whatsappDisplay,
      telegramEnabled: s.telegramEnabled,
      telegramUsername: s.telegramUsername,
      supportEmail: s.supportEmail,
      contactAddress: s.contactAddress,
      contactHours: s.contactHours,
      heroEyebrow: s.heroEyebrow,
      heroHeading: s.heroHeading,
      heroSubheading: s.heroSubheading,
      categoriesEyebrow: s.categoriesEyebrow,
      categoriesHeading: s.categoriesHeading,
      featuredEyebrow: s.featuredEyebrow,
      featuredHeading: s.featuredHeading,
      categories: s.categories,
      collections: s.collections,
      jazzcashTitle: s.jazzcashTitle,
      jazzcashNumber: s.jazzcashNumber,
      easypaisaTitle: s.easypaisaTitle,
      easypaisaNumber: s.easypaisaNumber,
      bankName: s.bankName,
      bankAccountTitle: s.bankAccountTitle,
      bankAccountNumber: s.bankAccountNumber,
      bankIban: s.bankIban,
      categoryPricing: s.categoryPricing,
      experience: s.experience,
    });
  });

  app.get('/api/templates', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const all = listTemplates(false);
    const filtered = category && category !== 'All' ? all.filter((t) => t.category === category) : all;
    res.json({ templates: filtered });
  });

  app.get('/api/templates/:id', (req, res) => {
    const tpl = getTemplateById(req.params.id, false);
    if (!tpl) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    res.json({ template: tpl });
  });

  // Photo Upload (validated by magic bytes + confined path)
  app.post('/api/upload', (req, res) => {
    const parsed = uploadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WebP image (max 2.5 MB).' });
      return;
    }

    const base64Clean = parsed.data.dataBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
    const buffer = Buffer.from(base64Clean, 'base64');
    if (buffer.length === 0 || buffer.length > 2_500_000) {
      res.status(400).json({ error: 'Image size must be under 2.5 MB.' });
      return;
    }

    // Verify magic bytes strictly
    let ext: 'jpg' | 'png' | 'webp' | null = null;
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      ext = 'jpg';
    } else if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      ext = 'png';
    } else if (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      ext = 'webp';
    }

    if (!ext) {
      res.status(400).json({ error: 'Unsupported or corrupted image file. Only JPG, PNG, and WebP are allowed.' });
      return;
    }

    const safeFilename = `${crypto.randomUUID()}.${ext}`;
    const destPath = path.resolve(uploadsDir, safeFilename);
    if (!destPath.startsWith(uploadsDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(destPath, buffer);
    res.status(201).json({ url: `/api/uploads/${safeFilename}` });
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(filename)) {
      res.status(404).end();
      return;
    }
    const targetPath = path.resolve(uploadsDir, filename);
    if (!targetPath.startsWith(uploadsDir + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).end();
      return;
    }
    const ext = path.extname(filename).toLowerCase();
    const mime =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    fs.createReadStream(targetPath).pipe(res);
  });

  // Customer Order Creation
  app.post('/api/orders', (req, res) => {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Please check your order details.';
      res.status(400).json({ error: firstIssue });
      return;
    }

    const tpl = getTemplateById(parsed.data.templateId, false);
    if (!tpl) {
      res.status(404).json({ error: 'Selected template does not exist or is currently unavailable.' });
      return;
    }

    if (!tpl.supportsPhoto && parsed.data.invitationData.photoUrl) {
      res.status(400).json({ error: 'The selected template does not support photo uploads.' });
      return;
    }

    try {
      const order = createOrder({
        customerName: parsed.data.customerName,
        customerWhatsapp: parsed.data.customerWhatsapp,
        templateId: tpl.id,
        paymentMethod: parsed.data.paymentMethod,
        invitationData: parsed.data.invitationData,
      });

      res.status(201).json({
        order: {
          id: order.id,
          customerName: order.customerName,
          category: order.category,
          templateId: order.templateId,
          templateName: order.templateName,
          pricePkr: order.pricePkr,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          status: order.status,
          createdAt: order.createdAt,
        },
      });
    } catch (err) {
      console.error('Order creation error:', err);
      res.status(500).json({ error: 'Could not place order. Please try again.' });
    }
  });

  app.get('/api/orders/:id/payment-summary', (req, res) => {
    const summary = getOrderPaymentSummary(req.params.id);
    if (!summary) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: summary });
  });

  // ==========================================
  // One-Time Customer Edit Link Endpoints
  // ==========================================

  app.get('/api/edit/:token', (req, res) => {
    const token = req.params.token;
    if (!token || token.length < 20) {
      res.status(404).json({ error: 'Invalid edit link.' });
      return;
    }
    const result = validateEditTokenForRead(token);
    if (!result.valid) {
      res.status(result.alreadyUsed ? 410 : 404).json({
        error: result.reason,
        alreadyUsed: Boolean(result.alreadyUsed),
      });
      return;
    }

    res.json({
      orderId: result.orderId,
      customerName: result.customerName,
      category: result.category,
      expiresAt: result.expiresAt,
      template: result.template,
      invitationData: result.invitationData,
    });
  });

  app.post('/api/edit/:token', (req, res) => {
    const token = req.params.token;
    if (!token || token.length < 20) {
      res.status(404).json({ error: 'Invalid edit link.' });
      return;
    }

    const parsed = invitationDetailsSchema.safeParse(req.body?.invitationData);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Please check all invitation fields.';
      res.status(400).json({ error: firstIssue });
      return;
    }

    try {
      const outcome = consumeEditTokenAndSave(token, parsed.data);
      if (!outcome.ok) {
        res.status(outcome.status).json({ error: outcome.error });
        return;
      }
      res.json({
        ok: true,
        orderId: outcome.orderId,
        message: outcome.message,
      });
    } catch (err) {
      console.error('One-time edit save error:', err);
      res.status(500).json({
        error: 'An unexpected error prevented saving. Your edit link has not been consumed; please retry.',
      });
    }
  });

  // ==========================================
  // Public View-Only Invitation Endpoint
  // ==========================================

  app.get('/api/public/:slug', (req, res) => {
    const slug = req.params.slug;
    if (!/^[a-z0-9-]+$/i.test(slug)) {
      res.status(404).json({ error: 'Invitation not found.' });
      return;
    }
    const payload = getPublicInvitationBySlug(slug);
    if (!payload) {
      res.status(404).json({ error: 'This invitation is unavailable or has been deactivated.' });
      return;
    }
    res.json({ invitation: payload });
  });

  // ==========================================
  // Admin Authentication Endpoints
  // ==========================================

  app.get('/api/admin/auth/status', (_req, res) => {
    res.json(getAdminAuthStatus());
  });

  app.post('/api/admin/auth/bootstrap', (req, res) => {
    const schema = z.object({
      email: z.string().trim().email(),
      password: z.string().min(8).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide a valid email and a password of at least 8 characters.' });
      return;
    }
    const result = bootstrapFirstAdmin(parsed.data.email, parsed.data.password);
    if (!result.ok) {
      res.status(403).json({ error: result.error });
      return;
    }
    const token = signSessionToken(parsed.data.email.trim().toLowerCase());
    res.status(201).json({ token, email: parsed.data.email.trim().toLowerCase() });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const schema = z.object({
      email: z.string().trim().email(),
      password: z.string().min(1).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const result = verifyAdminLogin(parsed.data.email, parsed.data.password);
    if (!result.ok || !result.email) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }
    const token = signSessionToken(result.email);
    res.json({ token, email: result.email });
  });

  app.get('/api/admin/auth/me', requireAdmin, (req: AdminRequest, res) => {
    res.json({ email: req.adminEmail });
  });

  app.post('/api/admin/change-password', requireAdmin, (req: AdminRequest, res) => {
    const schema = z.object({
      currentPassword: z.string().min(1).max(128),
      newPassword: z.string().min(8).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    const result = changeAdminPassword(
      req.adminEmail || '',
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );
    if (!result.ok) {
      res.status(400).json({ error: result.error || 'Could not change password.' });
      return;
    }
    res.json({ ok: true });
  });

  // ==========================================
  // Protected Admin Operations
  // ==========================================

  app.get('/api/admin/overview', requireAdmin, (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const stats = getAdminStats();
    const orders = listOrders(search, status);
    const templates = listTemplates(true);
    const settings = getSettings();
    res.json({ stats, orders, templates, settings });
  });

  app.post('/api/admin/demo-order', requireAdmin, (_req, res) => {
    const weddingTpl = getTemplateById('wed-walima-portrait', true) || listTemplates(true)[0];
    if (!weddingTpl) {
      res.status(400).json({ error: 'No templates available.' });
      return;
    }
    const demoOrder = createOrder({
      customerName: 'Demo Test Customer',
      customerWhatsapp: '+92 300 0000000',
      templateId: weddingTpl.id,
      paymentMethod: 'JazzCash',
      invitationData: weddingTpl.sampleData,
      isDemo: true,
    });
    res.status(201).json({ order: demoOrder });
  });

  app.patch('/api/admin/orders/:id/payment', requireAdmin, (req: AdminRequest, res) => {
    const schema = z.object({
      paymentStatus: z.enum(['Pending Payment', 'Paid', 'Rejected']),
      referenceNote: z.string().max(240).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment status payload.' });
      return;
    }
    const updated = updateOrderPaymentStatus({
      orderId: req.params.id,
      paymentStatus: parsed.data.paymentStatus as PaymentStatus,
      adminEmail: req.adminEmail || 'admin',
      referenceNote: parsed.data.referenceNote,
    });
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  app.post('/api/admin/orders/:id/edit-link', requireAdmin, (req, res) => {
    try {
      const result = generateOneTimeEditLink(req.params.id, 7);
      res.status(201).json({
        token: result.token,
        editPath: `/edit/${result.token}`,
        expiresAt: result.expiresAt,
        order: result.order,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to generate edit link.',
      });
    }
  });

  app.post('/api/admin/orders/:id/revoke-edit-link', requireAdmin, (req, res) => {
    const updated = revokeActiveEditTokens(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const schema = z.object({
      status: z
        .enum([
          'Pending Payment',
          'Paid',
          'Edit Link Generated',
          'Pending Review',
          'Approved',
          'Rejected',
          'Completed',
          'Cancelled',
        ])
        .optional(),
      adminNotes: z.string().max(1000).optional(),
      invitationData: invitationDetailsSchema.optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update payload.' });
      return;
    }
    const updated = adminUpdateOrder({
      orderId: req.params.id,
      status: parsed.data.status as OrderStatus | undefined,
      adminNotes: parsed.data.adminNotes,
      invitationData: parsed.data.invitationData,
    });
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  app.post('/api/admin/orders/:id/approve-activate', requireAdmin, (req, res) => {
    const updated = approveAndActivateInvitation(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({
      order: updated,
      publicPath: updated.publicSlug ? `/i/${updated.publicSlug}` : null,
    });
  });

  app.post('/api/admin/orders/:id/toggle-public', requireAdmin, (req, res) => {
    const active = Boolean(req.body?.active);
    const updated = setPublicInvitationActive(req.params.id, active);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  // Admin Template Management
  app.post('/api/admin/templates', requireAdmin, (req, res) => {
    const schema = z.object({
      id: z
        .string()
        .trim()
        .max(80)
        .regex(/^[a-z0-9-]*$/i, 'Slug may only contain letters, numbers, and hyphens')
        .optional(),
      name: z.string().trim().min(2).max(80),
      category: categorySchema,
      supportsPhoto: z.boolean(),
      pricePkr: z.number().int().min(100).max(100000),
      tagline: z.string().trim().min(3).max(140),
      description: z.string().trim().min(5).max(400),
      designVariant: z.string().trim().min(2).max(80),
      animationStyle: animationStyleSchema.default('royal-arch'),
      musicPreset: musicPresetSchema.default('wedding-sitar-harp'),
      collection: z.string().trim().max(60).optional(),
      isFeatured: z.boolean().optional(),
      sortOrder: z.number().int().min(1).max(9999).optional(),
      artworkUrl: z
        .string()
        .trim()
        .max(500)
        .refine(isSafePhotoUrl, 'Invalid artwork path or URL')
        .nullable()
        .optional(),
      palette: z.object({
        bg: z.string().min(4).max(20),
        surface: z.string().min(4).max(20),
        text: z.string().min(4).max(20),
        muted: z.string().min(4).max(20),
        accent: z.string().min(4).max(20),
        border: z.string().min(4).max(20),
        dark: z.boolean().optional(),
      }),
      sampleData: invitationDetailsSchema,
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid template fields.' });
      return;
    }

    const slug = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32);
    const customSlug = parsed.data.id?.trim().toLowerCase();
    const id =
      customSlug && customSlug.length >= 2 && !getTemplateById(customSlug, true)
        ? customSlug
        : `${parsed.data.category.slice(0, 3).toLowerCase()}-${slug}-${crypto.randomBytes(2).toString('hex')}`;

    const created = createTemplate({
      id,
      name: parsed.data.name,
      category: parsed.data.category as InvitationCategory,
      supportsPhoto: parsed.data.supportsPhoto,
      pricePkr: parsed.data.pricePkr,
      isActive: true,
      tagline: parsed.data.tagline,
      description: parsed.data.description,
      designVariant: parsed.data.designVariant,
      animationStyle: parsed.data.animationStyle,
      musicPreset: parsed.data.musicPreset,
      collection: parsed.data.collection || 'original',
      isFeatured: Boolean(parsed.data.isFeatured),
      sortOrder: parsed.data.sortOrder,
      palette: parsed.data.palette,
      artworkUrl: parsed.data.artworkUrl ?? null,
      sampleData: parsed.data.sampleData,
    });
    res.status(201).json({ template: created });
  });

  app.patch('/api/admin/templates/:id', requireAdmin, (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(80).optional(),
      category: categorySchema.optional(),
      supportsPhoto: z.boolean().optional(),
      pricePkr: z.number().int().min(100).max(100000).optional(),
      isActive: z.boolean().optional(),
      tagline: z.string().trim().min(3).max(140).optional(),
      description: z.string().trim().min(5).max(400).optional(),
      designVariant: z.string().trim().min(2).max(80).optional(),
      animationStyle: animationStyleSchema.optional(),
      musicPreset: musicPresetSchema.optional(),
      collection: z.string().trim().max(60).optional(),
      isFeatured: z.boolean().optional(),
      sortOrder: z.number().int().min(1).max(9999).optional(),
      artworkUrl: z
        .string()
        .trim()
        .max(500)
        .refine(isSafePhotoUrl, 'Invalid artwork path or URL')
        .nullable()
        .optional(),
      sampleData: invitationDetailsSchema.optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid template update.' });
      return;
    }
    const existing = getTemplateById(req.params.id, true);
    if (!existing) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    const updated = updateTemplate(req.params.id, parsed.data);
    res.json({ template: updated });
  });

  app.delete('/api/admin/templates/:id', requireAdmin, (req, res) => {
    const existing = getTemplateById(req.params.id, true);
    if (!existing) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    deleteTemplate(req.params.id);
    res.json({ success: true });
  });

  app.get('/api/admin/backup', requireAdmin, (_req, res) => {
    const backupStr = exportSiteBackup();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=invora-backup-${new Date().toISOString().slice(0,10)}.json`);
    res.send(backupStr);
  });

  app.post('/api/admin/restore', requireAdmin, (req, res) => {
    try {
      const backupJson = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const result = importSiteBackup(backupJson);
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid backup JSON.' });
    }
  });

  // Admin Settings & Category Pricing
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings payload.' });
      return;
    }

    const updated = updateSettings(parsed.data);

    // Optionally sync category pricing to existing templates when requested
    if (req.body?.syncTemplates === true) {
      for (const [cat, prices] of Object.entries(parsed.data.categoryPricing)) {
        applyCategoryPricingToTemplates(
          cat as InvitationCategory,
          prices.standard,
          prices.photo,
        );
      }
    }

    res.json({ settings: updated, templates: listTemplates(true) });
  });

  // ==========================================
  // Frontend Serving (Vite Dev / Production Dist)
  // ==========================================

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INVORA server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start INVORA server:', err);
  process.exit(1);
});
