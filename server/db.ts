import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { DEFAULT_SETTINGS, SEED_TEMPLATES, TEMPLATE_EXPERIENCE_MAP } from './seedData.ts';
import { EXTRA_25_TEMPLATES } from './extraTemplates.ts';
import type {
  AdminStats,
  AnimationStyle,
  EditTokenSummary,
  InvitationCategory,
  InvitationDetails,
  InvitationTemplate,
  MusicPreset,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PublicInvitationPayload,
  SiteSettings,
} from '../src/types.ts';

const dataDir = path.resolve(
  process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || './data',
);
export const uploadsDir = path.join(dataDir, 'uploads');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

const dbPath = path.join(dataDir, 'invora.db');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    supports_photo INTEGER NOT NULL DEFAULT 0,
    price_pkr INTEGER NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    design_variant TEXT NOT NULL,
    palette_json TEXT NOT NULL,
    artwork_url TEXT,
    sample_data_json TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    customer_whatsapp TEXT NOT NULL,
    category TEXT NOT NULL,
    template_id TEXT NOT NULL REFERENCES templates(id),
    price_pkr INTEGER NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    status TEXT NOT NULL,
    invitation_data_json TEXT NOT NULL,
    admin_notes TEXT NOT NULL DEFAULT '',
    public_slug TEXT UNIQUE,
    is_public_active INTEGER NOT NULL DEFAULT 0,
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payment_records (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id),
    method TEXT NOT NULL,
    amount_pkr INTEGER NOT NULL,
    status TEXT NOT NULL,
    reference_note TEXT NOT NULL DEFAULT '',
    verified_by TEXT,
    verified_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS edit_tokens (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id),
    token_hash TEXT UNIQUE NOT NULL,
    expires_at TEXT NOT NULL,
    used_at TEXT,
    revoked_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS public_invitations (
    slug TEXT PRIMARY KEY,
    order_id TEXT UNIQUE NOT NULL REFERENCES orders(id),
    is_active INTEGER NOT NULL DEFAULT 1,
    activated_at TEXT NOT NULL,
    revoked_at TEXT,
    view_count INTEGER NOT NULL DEFAULT 0
  );
`);

export function initDatabase() {
  const now = new Date().toISOString();

  // Safe non-destructive schema migration for existing SQLite files
  const cols = db.prepare('PRAGMA table_info(templates)').all() as Array<{ name: string }>;
  const colNames = new Set(cols.map((c) => c.name));
  if (!colNames.has('animation_style')) {
    db.exec("ALTER TABLE templates ADD COLUMN animation_style TEXT NOT NULL DEFAULT 'royal-arch'");
  }
  if (!colNames.has('music_preset')) {
    db.exec("ALTER TABLE templates ADD COLUMN music_preset TEXT NOT NULL DEFAULT 'wedding-sitar-harp'");
  }
  if (!colNames.has('collection')) {
    db.exec("ALTER TABLE templates ADD COLUMN collection TEXT NOT NULL DEFAULT 'original'");
  }
  if (!colNames.has('is_featured')) {
    db.exec('ALTER TABLE templates ADD COLUMN is_featured INTEGER NOT NULL DEFAULT 0');
  }

  // Seed default settings if absent
  const existingSettings = db
    .prepare('SELECT COUNT(*) as cnt FROM settings')
    .get() as { cnt: number };
  if (existingSettings.cnt === 0) {
    const upsert = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    upsert.run('site_settings', JSON.stringify(DEFAULT_SETTINGS));
  }

  // Seed 15 launch templates if absent
  const existingTemplates = db
    .prepare('SELECT COUNT(*) as cnt FROM templates')
    .get() as { cnt: number };
  if (existingTemplates.cnt === 0) {
    const insertTpl = db.prepare(`
      INSERT INTO templates (
        id, name, category, supports_photo, price_pkr, is_active,
        tagline, description, design_variant, animation_style, music_preset,
        palette_json, artwork_url, sample_data_json, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const t of SEED_TEMPLATES) {
      if (t.sortOrder > 30) continue;
      const exp = TEMPLATE_EXPERIENCE_MAP[t.id] || {
        animationStyle: 'royal-arch',
        musicPreset: 'wedding-sitar-harp',
      };
      insertTpl.run(
        t.id,
        t.name,
        t.category,
        t.supportsPhoto ? 1 : 0,
        t.pricePkr,
        t.tagline,
        t.description,
        t.designVariant,
        exp.animationStyle,
        exp.musicPreset,
        JSON.stringify(t.palette),
        t.artworkUrl ?? null,
        JSON.stringify(t.sampleData),
        t.sortOrder,
        now,
        now,
      );
    }
  } else {
    // Backfill default animation_style & music_preset on upgraded existing templates
    const updateExp = db.prepare(`
      UPDATE templates SET animation_style = ?, music_preset = ?
      WHERE id = ? AND (animation_style = 'royal-arch' AND music_preset = 'wedding-sitar-harp')
    `);
    for (const [id, exp] of Object.entries(TEMPLATE_EXPERIENCE_MAP)) {
      if (id !== 'wed-nikkah-arch') {
        updateExp.run(exp.animationStyle, exp.musicPreset, id);
      }
    }
  }

  // One-time upgrade to bold jewel-toned shadi-card palettes for the 15 built-in templates
  const paletteV3 = db
    .prepare("SELECT value FROM settings WHERE key = 'vibrant_palette_v3'")
    .get();
  if (!paletteV3) {
    const updatePal = db.prepare('UPDATE templates SET palette_json = ? WHERE id = ?');
    for (const t of SEED_TEMPLATES) {
      updatePal.run(JSON.stringify(t.palette), t.id);
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('vibrant_palette_v3', '1')").run();
  }

  // Idempotent migration to add the 15 new Mela-Diaries animated templates (30 built-in templates total)
  const mela30 = db
    .prepare("SELECT value FROM settings WHERE key = 'mela_animated_30_v1'")
    .get();
  if (!mela30) {
    const insertMissingTpl = db.prepare(`
      INSERT OR IGNORE INTO templates (
        id, name, category, supports_photo, price_pkr, is_active,
        tagline, description, design_variant, animation_style, music_preset,
        palette_json, artwork_url, sample_data_json, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const t of SEED_TEMPLATES) {
      if (t.sortOrder > 30) continue;
      const exp = TEMPLATE_EXPERIENCE_MAP[t.id] || {
        animationStyle: 'royal-arch',
        musicPreset: 'wedding-sitar-harp',
      };
      insertMissingTpl.run(
        t.id,
        t.name,
        t.category,
        t.supportsPhoto ? 1 : 0,
        t.pricePkr,
        t.tagline,
        t.description,
        t.designVariant,
        exp.animationStyle,
        exp.musicPreset,
        JSON.stringify(t.palette),
        t.artworkUrl ?? null,
        JSON.stringify(t.sampleData),
        t.sortOrder,
        now,
        now,
      );
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('mela_animated_30_v1', '1')").run();
  }

  // Sync new 9:16 video storybook artwork URLs for the 15 Mela animated templates without altering admin prices
  const melaArtV1 = db
    .prepare("SELECT value FROM settings WHERE key = 'mela_video_art_v1'")
    .get();
  if (!melaArtV1) {
    const updateArt = db.prepare('UPDATE templates SET artwork_url = ? WHERE id = ? AND sort_order >= 16');
    for (const t of SEED_TEMPLATES) {
      if (t.sortOrder >= 16 && t.artworkUrl) {
        updateArt.run(t.artworkUrl, t.id);
      }
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('mela_video_art_v1', '1')").run();
  }

  // Upgrade all 30 templates to occasion-specific 9:16 Animated Video artwork without altering admin prices
  const melaAll30 = db
    .prepare("SELECT value FROM settings WHERE key = 'mela_video_all_30_v1'")
    .get();
  if (!melaAll30) {
    const updateArtAll = db.prepare('UPDATE templates SET artwork_url = ? WHERE id = ?');
    for (const t of SEED_TEMPLATES) {
      if (t.artworkUrl) {
        updateArtAll.run(t.artworkUrl, t.id);
      }
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('mela_video_all_30_v1', '1')").run();
  }

  // Remove the 10 extra Signature Collection templates (sortOrder 31..40) that were added
  // beyond the user's original 30 templates so the live catalog contains strictly:
  // 30 Original + 5 Bespoke Lab + 20 Premium Collection = 55 total templates.
  const removeSig10 = db
    .prepare("SELECT value FROM settings WHERE key = 'remove_signature_10_v1'")
    .get();
  if (!removeSig10) {
    const extraSigIds = [
      'wed-burgundy-manor',
      'wed-sandstone-darbar',
      'wed-hunza-starlight',
      'eng-kamal-sarovar',
      'wed-bagh-e-motia',
      'ann-yaqoot-shaam',
      'wed-neel-parda',
      'meh-taoos-rang',
      'ann-sabz-jungle',
      'bday-qila-jashn',
    ];
    const countOrdersStmt = db.prepare('SELECT COUNT(*) as c FROM orders WHERE template_id = ?');
    const deleteTplStmt = db.prepare('DELETE FROM templates WHERE id = ?');
    const deactivateTplStmt = db.prepare('UPDATE templates SET is_active = 0 WHERE id = ?');
    for (const id of extraSigIds) {
      const { c } = countOrdersStmt.get(id) as { c: number };
      if (c === 0) {
        deleteTplStmt.run(id);
      } else {
        deactivateTplStmt.run(id);
      }
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('remove_signature_10_v1', '1')").run();
  }

  // Strictly additive & self-healing sync for the 5 Bespoke Lab + 20 Premium Collection templates (55 total).
  // Uses INSERT OR IGNORE so NO existing template prices, edits, orders, or admin settings are ever touched,
  // even on pre-existing or restored persistent volumes (e.g., Railway DATA_DIR).
  const existingExtraCount = (
    db
      .prepare("SELECT COUNT(*) as c FROM templates WHERE id LIKE 'lab-%' OR id LIKE 'prem-%'")
      .get() as { c: number }
  ).c;
  if (existingExtraCount < EXTRA_25_TEMPLATES.length) {
    const insertExtra = db.prepare(`
      INSERT OR IGNORE INTO templates (
        id, name, category, supports_photo, price_pkr, is_active,
        tagline, description, design_variant, animation_style, music_preset,
        palette_json, artwork_url, sample_data_json, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const t of EXTRA_25_TEMPLATES) {
      insertExtra.run(
        t.id,
        t.name,
        t.category,
        t.supportsPhoto ? 1 : 0,
        t.pricePkr,
        t.tagline,
        t.description,
        t.designVariant,
        t.animationStyle,
        t.musicPreset,
        JSON.stringify(t.palette),
        t.artworkUrl ?? null,
        JSON.stringify(t.sampleData),
        t.sortOrder,
        now,
        now,
      );
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('invora_lab5_prem20_v1', '1')").run();
  }

  // One-time migration: ensure no legacy template price is below 1500 PKR (only runs once so admin overrides persist)
  const priceFloorMigrated = db
    .prepare("SELECT value FROM settings WHERE key = 'price_floor_1500_v1'")
    .get();
  if (!priceFloorMigrated) {
    db.exec('UPDATE templates SET price_pkr = 1500 WHERE price_pkr < 1500');
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('price_floor_1500_v1', '1')").run();
  }

  // One-time migration: update legacy settings WhatsApp & category pricing floor
  const waMigrated = db
    .prepare("SELECT value FROM settings WHERE key = 'whatsapp_923086867338_v1'")
    .get();
  if (!waMigrated) {
    const row = db
      .prepare("SELECT value FROM settings WHERE key = 'site_settings'")
      .get() as { value: string } | undefined;
    if (row) {
      try {
        const parsed = JSON.parse(row.value) as Partial<SiteSettings>;
        const next: SiteSettings = {
          ...DEFAULT_SETTINGS,
          ...parsed,
          whatsappNumber:
            !parsed.whatsappNumber || parsed.whatsappNumber === '923001234567'
              ? DEFAULT_SETTINGS.whatsappNumber
              : parsed.whatsappNumber,
          whatsappDisplay:
            !parsed.whatsappDisplay || parsed.whatsappDisplay === '+92 300 1234567'
              ? DEFAULT_SETTINGS.whatsappDisplay
              : parsed.whatsappDisplay,
          collections:
            Array.isArray(parsed.collections) && parsed.collections.length > 0
              ? parsed.collections
              : DEFAULT_SETTINGS.collections,
          categoryPricing: {
            ...DEFAULT_SETTINGS.categoryPricing,
            ...(parsed.categoryPricing || {}),
          },
          experience: {
            ...DEFAULT_SETTINGS.experience,
            ...(parsed.experience || {}),
          },
        };
        for (const cat of Object.keys(next.categoryPricing) as InvitationCategory[]) {
          if (next.categoryPricing[cat].standard < 1500) next.categoryPricing[cat].standard = 1500;
          if (next.categoryPricing[cat].photo < 1500) next.categoryPricing[cat].photo = 1800;
        }
        db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('site_settings', ?)").run(
          JSON.stringify(next),
        );
      } catch {
        // ignore invalid json
      }
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('whatsapp_923086867338_v1', '1')").run();
  }

  // One-time migration v2: fix formatted legacy whatsappDisplay (+92 300 123 4567) & empty collections
  const waDisplayV2 = db
    .prepare("SELECT value FROM settings WHERE key = 'whatsapp_sync_display_v2'")
    .get();
  if (!waDisplayV2) {
    const row = db
      .prepare("SELECT value FROM settings WHERE key = 'site_settings'")
      .get() as { value: string } | undefined;
    if (row) {
      try {
        const parsed = JSON.parse(row.value) as Partial<SiteSettings>;
        const dispDigits = (parsed.whatsappDisplay || '').replace(/[^0-9]/g, '');
        const numDigits = (parsed.whatsappNumber || '').replace(/[^0-9]/g, '');
        const next: SiteSettings = {
          ...DEFAULT_SETTINGS,
          ...parsed,
          whatsappNumber:
            !numDigits || numDigits === '923001234567'
              ? DEFAULT_SETTINGS.whatsappNumber
              : parsed.whatsappNumber!,
          whatsappDisplay:
            !dispDigits || dispDigits === '923001234567'
              ? DEFAULT_SETTINGS.whatsappDisplay
              : parsed.whatsappDisplay!,
          collections:
            Array.isArray(parsed.collections) && parsed.collections.length > 0
              ? parsed.collections
              : DEFAULT_SETTINGS.collections,
          categoryPricing: {
            ...DEFAULT_SETTINGS.categoryPricing,
            ...(parsed.categoryPricing || {}),
          },
          experience: {
            ...DEFAULT_SETTINGS.experience,
            ...(parsed.experience || {}),
          },
        };
        db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('site_settings', ?)").run(
          JSON.stringify(next),
        );
      } catch {
        // ignore invalid json
      }
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('whatsapp_sync_display_v2', '1')").run();
  }

  // One-time migration: backfill template collection & default featured flags
  const colFeatV1 = db
    .prepare("SELECT value FROM settings WHERE key = 'tpl_collection_featured_v1'")
    .get();
  if (!colFeatV1) {
    db.exec("UPDATE templates SET collection = 'lab' WHERE id LIKE 'lab-%'");
    db.exec("UPDATE templates SET collection = 'premium' WHERE id LIKE 'prem-%'");
    db.exec(
      "UPDATE templates SET collection = 'original' WHERE id NOT LIKE 'lab-%' AND id NOT LIKE 'prem-%' AND (collection IS NULL OR collection = '')",
    );
    const featuredIds = [
      'lab-chand-taron',
      'lab-rang-mehndi',
      'prem-christmas-book',
      'prem-emerald-mosaic',
      'prem-velvet-heart',
      'lab-gulzar-nikkah',
    ];
    const markFeat = db.prepare('UPDATE templates SET is_featured = 1 WHERE id = ?');
    for (const fid of featuredIds) {
      markFeat.run(fid);
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('tpl_collection_featured_v1', '1')").run();
  }
}

export function deleteTemplate(id: string): boolean {
  db.prepare('DELETE FROM templates WHERE id = ?').run(id);
  return true;
}

export function exportSiteBackup(): string {
  const settings = getSettings();
  const templates = listTemplates(true);
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  return JSON.stringify({ settings, templates, orders, exportedAt: new Date().toISOString() }, null, 2);
}

export function importSiteBackup(backupJson: string): { success: boolean; templateCount: number } {
  const data = JSON.parse(backupJson);
  if (data.settings) {
    updateSettings(data.settings);
  }
  if (Array.isArray(data.templates)) {
    const upsert = db.prepare(`
      INSERT OR REPLACE INTO templates (
        id, name, category, supports_photo, price_pkr, is_active,
        tagline, description, design_variant, animation_style, music_preset,
        palette_json, artwork_url, sample_data_json, sort_order, collection, is_featured, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    for (const t of data.templates) {
      const inferredCol =
        t.collection ||
        (String(t.id).startsWith('lab-')
          ? 'lab'
          : String(t.id).startsWith('prem-')
            ? 'premium'
            : 'original');
      upsert.run(
        t.id,
        t.name,
        t.category,
        t.supportsPhoto ? 1 : 0,
        Math.max(1500, Number(t.pricePkr) || 1500),
        t.isActive ? 1 : 0,
        t.tagline,
        t.description,
        t.designVariant,
        t.animationStyle || 'royal-arch',
        t.musicPreset || 'wedding-sitar-harp',
        JSON.stringify(t.palette),
        t.artworkUrl ?? null,
        JSON.stringify(t.sampleData),
        t.sortOrder || 1,
        inferredCol,
        t.isFeatured ? 1 : 0,
        t.createdAt || now,
        now,
      );
    }
  }
  return { success: true, templateCount: listTemplates(true).length };
}

initDatabase();

// ==========================================
// Helper serializers
// ==========================================

function mapTemplateRow(row: Record<string, unknown>): InvitationTemplate {
  const id = String(row.id);
  const fallbackExp = TEMPLATE_EXPERIENCE_MAP[id] || {
    animationStyle: 'royal-arch' as AnimationStyle,
    musicPreset: 'wedding-sitar-harp' as MusicPreset,
  };
  const inferredCol =
    (row.collection ? String(row.collection) : '') ||
    (id.startsWith('lab-') ? 'lab' : id.startsWith('prem-') ? 'premium' : 'original');
  return {
    id,
    name: String(row.name),
    category: row.category as InvitationCategory,
    supportsPhoto: Number(row.supports_photo) === 1,
    pricePkr: Number(row.price_pkr),
    isActive: Number(row.is_active) === 1,
    tagline: String(row.tagline),
    description: String(row.description),
    designVariant: String(row.design_variant),
    animationStyle: (row.animation_style as AnimationStyle) || fallbackExp.animationStyle,
    musicPreset: (row.music_preset as MusicPreset) || fallbackExp.musicPreset,
    palette: JSON.parse(String(row.palette_json)),
    artworkUrl: row.artwork_url ? String(row.artwork_url) : null,
    sampleData: JSON.parse(String(row.sample_data_json)),
    sortOrder: Number(row.sort_order),
    collection: inferredCol,
    isFeatured: Number(row.is_featured) === 1,
  };
}

function summarizeTokenRow(row: Record<string, unknown>): EditTokenSummary {
  const nowIso = new Date().toISOString();
  const usedAt = row.used_at ? String(row.used_at) : null;
  const revokedAt = row.revoked_at ? String(row.revoked_at) : null;
  const expiresAt = String(row.expires_at);
  let status: EditTokenSummary['status'] = 'Active';
  if (usedAt) status = 'Used';
  else if (revokedAt) status = 'Revoked';
  else if (expiresAt <= nowIso) status = 'Expired';

  return {
    id: String(row.id),
    expiresAt,
    usedAt,
    revokedAt,
    createdAt: String(row.created_at),
    status,
  };
}

// ==========================================
// Settings operations
// ==========================================

export function getSettings(): SiteSettings {
  const row = db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .get('site_settings') as { value: string } | undefined;
  if (!row) return DEFAULT_SETTINGS;
  const parsed = JSON.parse(row.value) as Partial<SiteSettings>;
  return {
    ...DEFAULT_SETTINGS,
    ...parsed,
    heroEyebrow: parsed.heroEyebrow || DEFAULT_SETTINGS.heroEyebrow,
    heroHeading: parsed.heroHeading || DEFAULT_SETTINGS.heroHeading,
    heroSubheading: parsed.heroSubheading || DEFAULT_SETTINGS.heroSubheading,
    categoriesEyebrow: parsed.categoriesEyebrow || DEFAULT_SETTINGS.categoriesEyebrow,
    categoriesHeading: parsed.categoriesHeading || DEFAULT_SETTINGS.categoriesHeading,
    featuredEyebrow: parsed.featuredEyebrow || DEFAULT_SETTINGS.featuredEyebrow,
    featuredHeading: parsed.featuredHeading || DEFAULT_SETTINGS.featuredHeading,
    categories:
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : DEFAULT_SETTINGS.categories,
    collections:
      Array.isArray(parsed.collections) && parsed.collections.length > 0
        ? parsed.collections
        : DEFAULT_SETTINGS.collections,
    categoryPricing: {
      ...DEFAULT_SETTINGS.categoryPricing,
      ...(parsed.categoryPricing || {}),
    },
    experience: {
      ...DEFAULT_SETTINGS.experience,
      ...(parsed.experience || {}),
    },
  };
}

export function updateSettings(next: SiteSettings): SiteSettings {
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
    'site_settings',
    JSON.stringify(next),
  );
  return next;
}

// ==========================================
// Templates operations
// ==========================================

export function listTemplates(includeInactive = false): InvitationTemplate[] {
  const sql = includeInactive
    ? 'SELECT * FROM templates ORDER BY sort_order ASC, created_at ASC'
    : 'SELECT * FROM templates WHERE is_active = 1 ORDER BY sort_order ASC, created_at ASC';
  const rows = db.prepare(sql).all() as Record<string, unknown>[];
  return rows.map(mapTemplateRow);
}

export function getTemplateById(id: string, includeInactive = false): InvitationTemplate | null {
  const sql = includeInactive
    ? 'SELECT * FROM templates WHERE id = ?'
    : 'SELECT * FROM templates WHERE id = ? AND is_active = 1';
  const row = db.prepare(sql).get(id) as Record<string, unknown> | undefined;
  return row ? mapTemplateRow(row) : null;
}

export function createTemplate(
  input: Omit<InvitationTemplate, 'sortOrder'> & { sortOrder?: number },
): InvitationTemplate {
  const now = new Date().toISOString();
  const maxSortRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as maxSort FROM templates').get() as {
    maxSort: number;
  };
  const sortOrder = input.sortOrder ?? Number(maxSortRow.maxSort) + 1;

  db.prepare(`
    INSERT INTO templates (
      id, name, category, supports_photo, price_pkr, is_active,
      tagline, description, design_variant, animation_style, music_preset,
      palette_json, artwork_url, sample_data_json, sort_order, collection, is_featured, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    input.id,
    input.name,
    input.category,
    input.supportsPhoto ? 1 : 0,
    input.pricePkr,
    input.isActive ? 1 : 0,
    input.tagline,
    input.description,
    input.designVariant,
    input.animationStyle,
    input.musicPreset,
    JSON.stringify(input.palette),
    input.artworkUrl ?? null,
    JSON.stringify(input.sampleData),
    sortOrder,
    input.collection || 'original',
    input.isFeatured ? 1 : 0,
    now,
    now,
  );

  return getTemplateById(input.id, true)!;
}

export function updateTemplate(
  id: string,
  patch: Partial<Omit<InvitationTemplate, 'id'>>,
): InvitationTemplate | null {
  const existing = getTemplateById(id, true);
  if (!existing) return null;
  const merged: InvitationTemplate = {
    ...existing,
    ...patch,
    artworkUrl: patch.artworkUrl !== undefined ? patch.artworkUrl : existing.artworkUrl,
    palette: patch.palette ? { ...existing.palette, ...patch.palette } : existing.palette,
    sampleData: patch.sampleData ? { ...existing.sampleData, ...patch.sampleData } : existing.sampleData,
    sortOrder: patch.sortOrder !== undefined ? patch.sortOrder : existing.sortOrder,
    collection: patch.collection !== undefined ? patch.collection : existing.collection,
    isFeatured: patch.isFeatured !== undefined ? patch.isFeatured : existing.isFeatured,
  };
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE templates SET
      name = ?, category = ?, supports_photo = ?, price_pkr = ?, is_active = ?,
      tagline = ?, description = ?, design_variant = ?, animation_style = ?,
      music_preset = ?, palette_json = ?, artwork_url = ?, sample_data_json = ?,
      sort_order = ?, collection = ?, is_featured = ?, updated_at = ?
    WHERE id = ?
  `).run(
    merged.name,
    merged.category,
    merged.supportsPhoto ? 1 : 0,
    merged.pricePkr,
    merged.isActive ? 1 : 0,
    merged.tagline,
    merged.description,
    merged.designVariant,
    merged.animationStyle,
    merged.musicPreset,
    JSON.stringify(merged.palette),
    merged.artworkUrl ?? null,
    JSON.stringify(merged.sampleData),
    merged.sortOrder,
    merged.collection || 'original',
    merged.isFeatured ? 1 : 0,
    now,
    id,
  );
  return getTemplateById(id, true);
}

export function applyCategoryPricingToTemplates(
  category: InvitationCategory,
  standardPrice: number,
  photoPrice: number,
) {
  const now = new Date().toISOString();
  db.prepare(
    'UPDATE templates SET price_pkr = ?, updated_at = ? WHERE category = ? AND supports_photo = 0',
  ).run(standardPrice, now, category);
  db.prepare(
    'UPDATE templates SET price_pkr = ?, updated_at = ? WHERE category = ? AND supports_photo = 1',
  ).run(photoPrice, now, category);
}

// ==========================================
// Orders & Payments operations
// ==========================================

export function generateOrderId(): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const year = new Date().getFullYear();
  return `INV-${year}-${suffix}`;
}

export function createOrder(params: {
  customerName: string;
  customerWhatsapp: string;
  templateId: string;
  paymentMethod: PaymentMethod;
  invitationData: InvitationDetails;
  isDemo?: boolean;
}): OrderRecord {
  const template = getTemplateById(params.templateId, false);
  if (!template) {
    throw new Error('Selected invitation template is not available.');
  }

  const sanitizedData: InvitationDetails = {
    ...params.invitationData,
    photoUrl: template.supportsPhoto ? params.invitationData.photoUrl : undefined,
  };

  const orderId = generateOrderId();
  const paymentId = `PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      INSERT INTO orders (
        id, customer_name, customer_whatsapp, category, template_id, price_pkr,
        payment_method, payment_status, status, invitation_data_json, admin_notes,
        public_slug, is_public_active, is_demo, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending Payment', 'Pending Payment', ?, '', NULL, 0, ?, ?, ?)
    `).run(
      orderId,
      params.customerName,
      params.customerWhatsapp,
      template.category,
      template.id,
      template.pricePkr,
      params.paymentMethod,
      JSON.stringify(sanitizedData),
      params.isDemo ? 1 : 0,
      now,
      now,
    );

    db.prepare(`
      INSERT INTO payment_records (
        id, order_id, method, amount_pkr, status, reference_note, created_at
      ) VALUES (?, ?, ?, ?, 'Pending', '', ?)
    `).run(paymentId, orderId, params.paymentMethod, template.pricePkr, now);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getOrderById(orderId)!;
}

export function getOrderPaymentSummary(orderId: string) {
  const row = db
    .prepare(`
      SELECT o.id, o.customer_name, o.category, o.template_id, o.price_pkr,
             o.payment_method, o.payment_status, o.status, o.created_at,
             t.name as template_name, t.supports_photo
      FROM orders o
      JOIN templates t ON t.id = o.template_id
      WHERE o.id = ?
    `)
    .get(orderId) as Record<string, unknown> | undefined;

  if (!row) return null;
  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    category: row.category as InvitationCategory,
    templateId: String(row.template_id),
    templateName: String(row.template_name),
    supportsPhoto: Number(row.supports_photo) === 1,
    pricePkr: Number(row.price_pkr),
    paymentMethod: row.payment_method as PaymentMethod,
    paymentStatus: row.payment_status as PaymentStatus,
    status: row.status as OrderStatus,
    createdAt: String(row.created_at),
  };
}

export function getOrderById(orderId: string): OrderRecord | null {
  const row = db
    .prepare(`
      SELECT o.*, t.name as template_name, t.supports_photo
      FROM orders o
      JOIN templates t ON t.id = o.template_id
      WHERE o.id = ?
    `)
    .get(orderId) as Record<string, unknown> | undefined;

  if (!row) return null;

  const latestTokenRow = db
    .prepare('SELECT * FROM edit_tokens WHERE order_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(orderId) as Record<string, unknown> | undefined;

  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    customerWhatsapp: String(row.customer_whatsapp),
    category: row.category as InvitationCategory,
    templateId: String(row.template_id),
    templateName: String(row.template_name),
    supportsPhoto: Number(row.supports_photo) === 1,
    pricePkr: Number(row.price_pkr),
    paymentMethod: row.payment_method as PaymentMethod,
    paymentStatus: row.payment_status as PaymentStatus,
    status: row.status as OrderStatus,
    invitationData: JSON.parse(String(row.invitation_data_json)),
    adminNotes: String(row.admin_notes || ''),
    publicSlug: row.public_slug ? String(row.public_slug) : null,
    isPublicActive: Number(row.is_public_active) === 1,
    isDemo: Number(row.is_demo) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    latestEditToken: latestTokenRow ? summarizeTokenRow(latestTokenRow) : null,
  };
}

export function listOrders(search?: string, statusFilter?: string): OrderRecord[] {
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (statusFilter && statusFilter !== 'All') {
    conditions.push('o.status = ?');
    params.push(statusFilter);
  }
  if (search && search.trim()) {
    const q = `%${search.trim().toLowerCase()}%`;
    conditions.push(
      '(LOWER(o.id) LIKE ? OR LOWER(o.customer_name) LIKE ? OR LOWER(o.customer_whatsapp) LIKE ?)',
    );
    params.push(q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT o.*, t.name as template_name, t.supports_photo
    FROM orders o
    JOIN templates t ON t.id = o.template_id
    ${whereClause}
    ORDER BY o.created_at DESC
    LIMIT 250
  `;
  const rows = db.prepare(sql).all(...params) as Record<string, unknown>[];
  const tokenStmt = db.prepare(
    'SELECT * FROM edit_tokens WHERE order_id = ? ORDER BY created_at DESC LIMIT 1',
  );

  return rows.map((row) => {
    const latestTokenRow = tokenStmt.get(String(row.id)) as Record<string, unknown> | undefined;
    return {
      id: String(row.id),
      customerName: String(row.customer_name),
      customerWhatsapp: String(row.customer_whatsapp),
      category: row.category as InvitationCategory,
      templateId: String(row.template_id),
      templateName: String(row.template_name),
      supportsPhoto: Number(row.supports_photo) === 1,
      pricePkr: Number(row.price_pkr),
      paymentMethod: row.payment_method as PaymentMethod,
      paymentStatus: row.payment_status as PaymentStatus,
      status: row.status as OrderStatus,
      invitationData: JSON.parse(String(row.invitation_data_json)),
      adminNotes: String(row.admin_notes || ''),
      publicSlug: row.public_slug ? String(row.public_slug) : null,
      isPublicActive: Number(row.is_public_active) === 1,
      isDemo: Number(row.is_demo) === 1,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
      latestEditToken: latestTokenRow ? summarizeTokenRow(latestTokenRow) : null,
    };
  });
}

export function getAdminStats(): AdminStats {
  const row = db
    .prepare(`
      SELECT
        COUNT(*) as totalOrders,
        SUM(CASE WHEN payment_status = 'Pending Payment' THEN 1 ELSE 0 END) as pendingPayments,
        SUM(CASE WHEN payment_status = 'Paid' THEN 1 ELSE 0 END) as verifiedPayments,
        SUM(CASE WHEN status = 'Pending Review' THEN 1 ELSE 0 END) as pendingReview,
        SUM(CASE WHEN status IN ('Approved', 'Completed') THEN 1 ELSE 0 END) as approvedOrders,
        SUM(CASE WHEN is_public_active = 1 THEN 1 ELSE 0 END) as activeInvitations
      FROM orders
    `)
    .get() as Record<string, number>;

  return {
    totalOrders: Number(row.totalOrders || 0),
    pendingPayments: Number(row.pendingPayments || 0),
    verifiedPayments: Number(row.verifiedPayments || 0),
    pendingReview: Number(row.pendingReview || 0),
    approvedOrders: Number(row.approvedOrders || 0),
    activeInvitations: Number(row.activeInvitations || 0),
  };
}

export function updateOrderPaymentStatus(params: {
  orderId: string;
  paymentStatus: PaymentStatus;
  adminEmail: string;
  referenceNote?: string;
}): OrderRecord | null {
  const existing = getOrderById(params.orderId);
  if (!existing) return null;

  const now = new Date().toISOString();
  let nextStatus: OrderStatus = existing.status;
  if (params.paymentStatus === 'Paid' && existing.status === 'Pending Payment') {
    nextStatus = 'Paid';
  } else if (params.paymentStatus === 'Rejected') {
    nextStatus = 'Rejected';
  } else if (params.paymentStatus === 'Pending Payment') {
    nextStatus = 'Pending Payment';
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('UPDATE orders SET payment_status = ?, status = ?, updated_at = ? WHERE id = ?').run(
      params.paymentStatus,
      nextStatus,
      now,
      params.orderId,
    );
    const payRecordStatus =
      params.paymentStatus === 'Paid'
        ? 'Verified'
        : params.paymentStatus === 'Rejected'
          ? 'Rejected'
          : 'Pending';
    db.prepare(`
      UPDATE payment_records
      SET status = ?, reference_note = COALESCE(NULLIF(?, ''), reference_note), verified_by = ?, verified_at = ?
      WHERE order_id = ?
    `).run(payRecordStatus, params.referenceNote || '', params.adminEmail, now, params.orderId);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getOrderById(params.orderId);
}

// ==========================================
// Cryptographic One-Time Edit Link System
// ==========================================

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateOneTimeEditLink(orderId: string, ttlDays = 7) {
  const order = getOrderById(orderId);
  if (!order) {
    throw new Error('Order not found.');
  }
  if (order.paymentStatus !== 'Paid') {
    throw new Error('Payment must be verified before generating a private edit link.');
  }

  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const tokenId = `TOK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const now = new Date();
  const nowIso = now.toISOString();
  const expiresAt = new Date(now.getTime() + ttlDays * 24 * 60 * 60 * 1000).toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    // Revoke any prior unused active tokens for this order so only the latest link is active
    db.prepare(
      'UPDATE edit_tokens SET revoked_at = ? WHERE order_id = ? AND used_at IS NULL AND revoked_at IS NULL',
    ).run(nowIso, orderId);

    db.prepare(`
      INSERT INTO edit_tokens (id, order_id, token_hash, expires_at, used_at, revoked_at, created_at)
      VALUES (?, ?, ?, ?, NULL, NULL, ?)
    `).run(tokenId, orderId, tokenHash, expiresAt, nowIso);

    const nextOrderStatus: OrderStatus =
      order.status === 'Cancelled' ? 'Cancelled' : 'Edit Link Generated';
    db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
      nextOrderStatus,
      nowIso,
      orderId,
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    token: rawToken,
    tokenId,
    expiresAt,
    order: getOrderById(orderId)!,
  };
}

export function revokeActiveEditTokens(orderId: string): OrderRecord | null {
  const existing = getOrderById(orderId);
  if (!existing) return null;
  const nowIso = new Date().toISOString();
  db.prepare(
    'UPDATE edit_tokens SET revoked_at = ? WHERE order_id = ? AND used_at IS NULL AND revoked_at IS NULL',
  ).run(nowIso, orderId);
  db.prepare('UPDATE orders SET updated_at = ? WHERE id = ?').run(nowIso, orderId);
  return getOrderById(orderId);
}

export function validateEditTokenForRead(rawToken: string) {
  const tokenHash = hashToken(rawToken);
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(`
      SELECT et.*, o.id as o_id, o.customer_name, o.category, o.template_id,
             o.invitation_data_json, o.status as order_status
      FROM edit_tokens et
      JOIN orders o ON o.id = et.order_id
      WHERE et.token_hash = ?
    `)
    .get(tokenHash) as Record<string, unknown> | undefined;

  if (!row) {
    return { valid: false as const, reason: 'This edit link is invalid or does not exist.' };
  }
  if (row.used_at) {
    return {
      valid: false as const,
      reason: 'This one-time edit link has already been used and is permanently closed.',
      alreadyUsed: true,
    };
  }
  if (row.revoked_at) {
    return {
      valid: false as const,
      reason: 'This edit link was revoked by INVORA. Please contact support for a new link.',
    };
  }
  if (String(row.expires_at) <= nowIso) {
    return {
      valid: false as const,
      reason: 'This edit link has expired. Please request a replacement link via WhatsApp.',
    };
  }

  const template = getTemplateById(String(row.template_id), true);
  if (!template) {
    return { valid: false as const, reason: 'Associated template could not be found.' };
  }

  return {
    valid: true as const,
    orderId: String(row.o_id),
    customerName: String(row.customer_name),
    category: row.category as InvitationCategory,
    expiresAt: String(row.expires_at),
    template,
    invitationData: JSON.parse(String(row.invitation_data_json)) as InvitationDetails,
  };
}

export function consumeEditTokenAndSave(rawToken: string, updatedDetails: InvitationDetails) {
  const tokenHash = hashToken(rawToken);
  const nowIso = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    const tokenRow = db
      .prepare(`
        SELECT et.id, et.order_id, o.template_id
        FROM edit_tokens et
        JOIN orders o ON o.id = et.order_id
        WHERE et.token_hash = ?
      `)
      .get(tokenHash) as { id: string; order_id: string; template_id: string } | undefined;

    if (!tokenRow) {
      db.exec('ROLLBACK');
      return { ok: false as const, status: 404, error: 'Invalid edit link.' };
    }

    const template = getTemplateById(tokenRow.template_id, true);
    if (!template) {
      db.exec('ROLLBACK');
      return { ok: false as const, status: 404, error: 'Template not found.' };
    }

    // Atomic compare-and-set under BEGIN IMMEDIATE write lock: prevents simultaneous token reuse
    const consumeResult = db
      .prepare(`
        UPDATE edit_tokens
        SET used_at = ?
        WHERE token_hash = ? AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?
      `)
      .run(nowIso, tokenHash, nowIso);

    if (consumeResult.changes !== 1) {
      db.exec('ROLLBACK');
      return {
        ok: false as const,
        status: 410,
        error: 'This one-time edit link has already been used, revoked, or expired.',
      };
    }

    const sanitizedDetails: InvitationDetails = {
      ...updatedDetails,
      photoUrl: template.supportsPhoto ? updatedDetails.photoUrl : undefined,
    };

    const orderResult = db
      .prepare(`
        UPDATE orders
        SET invitation_data_json = ?, status = 'Pending Review', updated_at = ?
        WHERE id = ?
      `)
      .run(JSON.stringify(sanitizedDetails), nowIso, tokenRow.order_id);

    if (orderResult.changes !== 1) {
      db.exec('ROLLBACK');
      return { ok: false as const, status: 500, error: 'Failed to save invitation details.' };
    }

    db.exec('COMMIT');
    return {
      ok: true as const,
      orderId: tokenRow.order_id,
      message:
        'Your invitation details have been saved successfully. Your invitation is now under review. INVORA will send you the final invitation link after approval.',
    };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore if already rolled back
    }
    throw err;
  }
}

// ==========================================
// Admin Review, Editing & Public Activation
// ==========================================

export function adminUpdateOrder(params: {
  orderId: string;
  invitationData?: InvitationDetails;
  status?: OrderStatus;
  adminNotes?: string;
}): OrderRecord | null {
  const existing = getOrderById(params.orderId);
  if (!existing) return null;

  const template = getTemplateById(existing.templateId, true);
  const now = new Date().toISOString();

  const nextData = params.invitationData
    ? {
        ...params.invitationData,
        photoUrl: template?.supportsPhoto ? params.invitationData.photoUrl : undefined,
      }
    : existing.invitationData;

  const nextStatus = params.status ?? existing.status;
  const nextNotes = params.adminNotes !== undefined ? params.adminNotes : existing.adminNotes;

  db.prepare(`
    UPDATE orders
    SET invitation_data_json = ?, status = ?, admin_notes = ?, updated_at = ?
    WHERE id = ?
  `).run(JSON.stringify(nextData), nextStatus, nextNotes, now, params.orderId);

  return getOrderById(params.orderId);
}

function makePublicSlug(order: OrderRecord): string {
  const d = order.invitationData;
  const baseRaw =
    d.brideName && d.groomName
      ? `${d.brideName}-${d.groomName}`
      : d.celebrantName || order.customerName;
  const clean = baseRaw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${clean || 'celebration'}-${suffix}`;
}

export function approveAndActivateInvitation(orderId: string): OrderRecord | null {
  const existing = getOrderById(orderId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const slug = existing.publicSlug || makePublicSlug(existing);

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      UPDATE orders
      SET status = 'Approved', public_slug = ?, is_public_active = 1, updated_at = ?
      WHERE id = ?
    `).run(slug, now, orderId);

    db.prepare(`
      INSERT INTO public_invitations (slug, order_id, is_active, activated_at, revoked_at)
      VALUES (?, ?, 1, ?, NULL)
      ON CONFLICT(order_id) DO UPDATE SET
        slug = excluded.slug,
        is_active = 1,
        activated_at = excluded.activated_at,
        revoked_at = NULL
    `).run(slug, orderId, now);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getOrderById(orderId);
}

export function setPublicInvitationActive(orderId: string, active: boolean): OrderRecord | null {
  const existing = getOrderById(orderId);
  if (!existing) return null;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    if (active && !existing.publicSlug) {
      db.exec('ROLLBACK');
      return approveAndActivateInvitation(orderId);
    }

    db.prepare('UPDATE orders SET is_public_active = ?, updated_at = ? WHERE id = ?').run(
      active ? 1 : 0,
      now,
      orderId,
    );

    if (existing.publicSlug) {
      db.prepare(`
        UPDATE public_invitations
        SET is_active = ?, revoked_at = ?
        WHERE order_id = ?
      `).run(active ? 1 : 0, active ? null : now, orderId);
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getOrderById(orderId);
}

export function getPublicInvitationBySlug(slug: string): PublicInvitationPayload | null {
  const row = db
    .prepare(`
      SELECT p.slug, p.activated_at, o.category, o.template_id, o.invitation_data_json
      FROM public_invitations p
      JOIN orders o ON o.id = p.order_id
      WHERE p.slug = ? AND p.is_active = 1 AND o.is_public_active = 1
        AND o.status IN ('Approved', 'Completed')
    `)
    .get(slug) as Record<string, unknown> | undefined;

  if (!row) return null;

  const template = getTemplateById(String(row.template_id), true);
  if (!template) return null;

  db.prepare('UPDATE public_invitations SET view_count = view_count + 1 WHERE slug = ?').run(slug);

  return {
    slug: String(row.slug),
    category: row.category as InvitationCategory,
    template,
    invitationData: JSON.parse(String(row.invitation_data_json)),
    activatedAt: String(row.activated_at),
    experience: getSettings().experience,
  };
}
