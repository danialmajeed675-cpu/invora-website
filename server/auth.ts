import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface AdminRequest extends Request {
  adminEmail?: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

export function getAdminAuthStatus(): { configured: boolean; envManaged: boolean } {
  if (isEnvAdminConfigured()) {
    return { configured: true, envManaged: true };
  }
  const row = db.prepare('SELECT COUNT(*) as cnt FROM admins').get() as { cnt: number };
  return { configured: Number(row.cnt) > 0, envManaged: false };
}

export function bootstrapFirstAdmin(email: string, password: string): { ok: boolean; error?: string } {
  if (isEnvAdminConfigured()) {
    return { ok: false, error: 'Admin credentials are managed via environment variables.' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }

  const passwordHash = hashPassword(password);
  const now = new Date().toISOString();
  const id = `ADM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  db.exec('BEGIN IMMEDIATE');
  try {
    const existing = db.prepare('SELECT COUNT(*) as cnt FROM admins').get() as { cnt: number };
    if (Number(existing.cnt) > 0) {
      db.exec('ROLLBACK');
      return { ok: false, error: 'Admin account has already been claimed.' };
    }

    db.prepare('INSERT INTO admins (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)').run(
      id,
      normalizedEmail,
      passwordHash,
      now,
    );
    db.exec('COMMIT');
    return { ok: true };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore
    }
    throw err;
  }
}

export function verifyAdminLogin(email: string, password: string): { ok: boolean; email?: string } {
  const normalizedEmail = email.trim().toLowerCase();

  if (isEnvAdminConfigured()) {
    const envEmail = (process.env.ADMIN_EMAIL || 'admin@invora.pk').trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD!.trim();
    if (
      timingSafeStringEqual(normalizedEmail, envEmail) &&
      timingSafeStringEqual(password, envPassword)
    ) {
      return { ok: true, email: envEmail };
    }
    return { ok: false };
  }

  const row = db
    .prepare('SELECT email, password_hash FROM admins WHERE LOWER(email) = ?')
    .get(normalizedEmail) as { email: string; password_hash: string } | undefined;

  if (!row) return { ok: false };
  if (!verifyPassword(password, row.password_hash)) return { ok: false };
  return { ok: true, email: row.email };
}

export function changeAdminPassword(
  email: string,
  currentPassword: string,
  newPassword: string,
): { ok: boolean; error?: string } {
  if (isEnvAdminConfigured()) {
    return {
      ok: false,
      error: 'Password is managed via the ADMIN_PASSWORD environment variable on Railway.',
    };
  }
  if (newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters.' };
  }
  const normalizedEmail = email.trim().toLowerCase();
  const row = db
    .prepare('SELECT id, password_hash FROM admins WHERE LOWER(email) = ?')
    .get(normalizedEmail) as { id: string; password_hash: string } | undefined;

  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  const nextHash = hashPassword(newPassword);
  db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(nextHash, row.id);
  return { ok: true };
}

export function signSessionToken(email: string): string {
  const payload = {
    sub: email,
    role: 'admin',
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifySessionToken(token: string): { email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (!timingSafeStringEqual(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    if (payload.role !== 'admin' || !payload.sub || !payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return { email: payload.sub };
  } catch {
    return null;
  }
}

export function requireAdmin(req: AdminRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminEmail = verified.email;
  next();
}
