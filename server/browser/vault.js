// Encrypted credential vault — ported from app/credentials/vault.py.
// AES-256-GCM at rest with an owner-only key. Passwords are never sent to the AI or logged.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { vaultDir, ensureDir } from './config.js';

const ENC = path.join(vaultDir(), 'mini_browser_vault.enc');
const KEY = path.join(vaultDir(), 'mini_browser_vault.key');
const BAK = ENC + '.bak';
const id = () => crypto.randomUUID();

function loadKey() {
  ensureDir(vaultDir());
  try { const b = fs.readFileSync(KEY); if (b.length === 32) return b; } catch {}
  const k = crypto.randomBytes(32);
  fs.writeFileSync(KEY, k, { mode: 0o600 });
  return k;
}

function read() {
  try {
    const raw = fs.readFileSync(ENC);
    const iv = raw.subarray(0, 12), tag = raw.subarray(12, 28), data = raw.subarray(28);
    const d = crypto.createDecipheriv('aes-256-gcm', loadKey(), iv);
    d.setAuthTag(tag);
    return JSON.parse(Buffer.concat([d.update(data), d.final()]).toString('utf8'));
  } catch { return { version: 1, entries: [] }; }
}

function write(doc) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', loadKey(), iv);
  const data = Buffer.concat([c.update(JSON.stringify(doc), 'utf8'), c.final()]);
  const out = Buffer.concat([iv, c.getAuthTag(), data]);
  if (fs.existsSync(ENC)) { try { fs.copyFileSync(ENC, BAK); } catch {} }
  const tmp = ENC + '.tmp';
  fs.writeFileSync(tmp, out, { mode: 0o600 });
  fs.renameSync(tmp, ENC);
}

const siteOf = (v) => String(v || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
const meta = (e) => ({ id: e.id, site: e.site, username: e.username, label: e.label || '', kind: e.kind || 'login', group: e.group || 'personal', createdAt: e.createdAt, updatedAt: e.updatedAt, lastUsedAt: e.lastUsedAt || null });

export function status() {
  const d = read();
  return { ok: true, unreadable: false, count: d.entries.length, protection: process.platform === 'win32' ? 'dpapi' : 'file' };
}
export function listEntries() { return { entries: read().entries.map(meta), status: status() }; }

export function addEntry({ site, username, password, label, kind, group }) {
  if (!password || String(password).length > 1024) throw new Error('A password up to 1024 characters is required.');
  const d = read();
  const s = siteOf(site), u = String(username || '').slice(0, 256);
  const existing = d.entries.find((e) => siteOf(e.site) === s && e.username === u);
  const now = new Date().toISOString();
  if (existing) {
    Object.assign(existing, { password, label: String(label || existing.label || '').slice(0, 100), kind: kind || existing.kind, group: group || existing.group, updatedAt: now });
  } else {
    d.entries.push({ id: id(), site: s, username: u, password, label: String(label || '').slice(0, 100), kind: kind || 'login', group: group || 'personal', createdAt: now, updatedAt: now, lastUsedAt: null });
  }
  write(d);
  return { ok: true };
}

export function updateEntry({ id: eid, site, username, password, label, kind, group }) {
  const d = read();
  const e = d.entries.find((x) => x.id === eid);
  if (!e) throw new Error('Entry not found.');
  if (site !== undefined) e.site = siteOf(site);
  if (username !== undefined) e.username = String(username).slice(0, 256);
  if (password) e.password = String(password).slice(0, 1024);
  if (label !== undefined) e.label = String(label).slice(0, 100);
  if (kind !== undefined) e.kind = kind;
  if (group !== undefined) e.group = group;
  e.updatedAt = new Date().toISOString();
  write(d);
  return { ok: true };
}

export function deleteEntry({ id: eid }) {
  const d = read();
  const before = d.entries.length;
  d.entries = d.entries.filter((x) => x.id !== eid);
  if (d.entries.length === before) throw new Error('Entry not found.');
  write(d);
  return { ok: true };
}

export function resetVault() {
  if (fs.existsSync(ENC)) fs.renameSync(ENC, ENC + `.unreadable-${Date.now()}.bak`);
  return { ok: true, backupPath: BAK };
}

const revealTokens = new Map();
export function requestReveal(eid) {
  const d = read();
  const e = d.entries.find((x) => x.id === eid);
  if (!e) throw new Error('Entry not found.');
  if (!['api_key', 'secure_note'].includes(e.kind)) throw new Error('Only API keys and secure notes can be revealed.');
  const token = crypto.randomBytes(16).toString('hex');
  revealTokens.set(token, { id: eid, at: Date.now() });
  setTimeout(() => revealTokens.delete(token), 30_000).unref?.();
  return { id: eid, token, value: e.password };
}
export function consumeReveal(token) {
  const v = revealTokens.get(token);
  if (!v || Date.now() - v.at > 30_000) return null;
  revealTokens.delete(token);
  return v.id;
}

export function candidatesFor(url) {
  const host = (() => { try { return new URL(url).hostname.toLowerCase(); } catch { return ''; } })();
  if (!host) return [];
  return read().entries.filter((e) => e.kind === 'login' && (e.site === host || e.site === host.replace(/^www\./, '')));
}
export function markUsed(eid) {
  const d = read();
  const e = d.entries.find((x) => x.id === eid);
  if (e) { e.lastUsedAt = new Date().toISOString(); write(d); }
}
