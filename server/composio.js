import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR, log, truncate } from './util.js';
import { getSettings } from './config.js';

// Composio REST v3.1 gateway — server-side only.
// Ported from Advybe's Python gateway. The API key never leaves this process:
// it is read from env COMPOSIO_API_KEY or settings.integrations.composio.apiKey,
// which is masked from the browser and never written to client payloads.

const API_BASE = 'https://backend.composio.dev/api/v3.1';
const IDENTITY_FILE = path.join(DATA_DIR, '.composio_identity.json');
const CACHE_FILE = path.join(DATA_DIR, '.composio_connections.json');
const CACHE_TTL = 120_000;
const SESSION_TTL = 3_600_000;

const TOOLKITS = {
  instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube',
  whatsapp: 'WhatsApp', shopify: 'Shopify', ebay: 'eBay', googleads: 'Google Ads',
  metaads: 'Meta Ads', tiktok_ads: 'TikTok Ads', linkedin_ads: 'LinkedIn Ads',
  pinterest_ads: 'Pinterest Ads', reddit_ads: 'Reddit Ads',
};
const ALL = Object.keys(TOOLKITS);
const NEEDS_OAUTH_APP = new Set(['tiktok', 'shopify', 'ebay', 'linkedin_ads']);
const AD_PLATFORM = {
  google_ads: 'googleads', googleads: 'googleads', meta_ads: 'metaads', metaads: 'metaads',
  facebook_ads: 'metaads', instagram_ads: 'metaads', tiktok_ads: 'tiktok_ads',
  linkedin_ads: 'linkedin_ads', pinterest_ads: 'pinterest_ads', reddit_ads: 'reddit_ads',
};
const DESCRIPTION = {
  googleads: 'Launch and report on Search, Display, Performance Max, Shopping, Video and App campaigns, with conversion tracking and diagnostics.',
  metaads: 'Launch Facebook and Instagram ads with Advantage+ automation, conversion tracking, audience building and performance analysis.',
  tiktok_ads: 'Plan and launch TikTok ad campaigns with objectives, creatives, conversion tracking and reporting.',
  reddit_ads: 'Run Reddit Ads with subreddit, interest and geo targeting, promoted posts, pixel tracking and reporting.',
  pinterest_ads: 'Run Pinterest Ads across awareness, consideration, video, catalog-sales and conversion objectives, with keyword targeting and analytics.',
  linkedin_ads: 'Run LinkedIn Ads campaigns with audience targeting, conversion tracking and reporting for B2B demand generation.',
  instagram: 'Publish posts, Reels, Stories and carousels; manage comments and DMs; and read account insights.',
  facebook: 'Manage Pages, publish posts, respond to comments and messages, and read Page insights.',
  tiktok: 'Publish TikTok videos, photos and carousels through a compliant, consent-based flow.',
  youtube: 'Work with YouTube content end to end — transcripts, thumbnails, SEO titles and repurposing.',
  whatsapp: 'Send product messages and updates on WhatsApp through a connected Business account.',
  shopify: 'Use your Shopify products, orders, customers and catalog as the source for campaigns and content.',
  ebay: 'Use your eBay listings, orders and store as the source for campaigns and content.',
};
const CATEGORY = {
  googleads: 'Paid ads', metaads: 'Paid ads', tiktok_ads: 'Paid ads', reddit_ads: 'Paid ads',
  pinterest_ads: 'Paid ads', linkedin_ads: 'Paid ads', instagram: 'Social', facebook: 'Social',
  tiktok: 'Social', youtube: 'Social', shopify: 'Shops', ebay: 'Shops', whatsapp: 'Messaging',
};

function key() {
  const env = process.env.COMPOSIO_API_KEY || process.env.ADVYBE_COMPOSIO_API_KEY || '';
  if (env.trim()) return env.trim();
  const k = getSettings()?.integrations?.composio?.apiKey || '';
  return String(k).trim();
}
export const isConfigured = () => !!key();

function userId() {
  try {
    const d = JSON.parse(fs.readFileSync(IDENTITY_FILE, 'utf8'));
    if (d.user_id) return d.user_id;
  } catch {}
  const uid = `moat_${crypto.randomBytes(10).toString('hex')}`;
  try {
    fs.mkdirSync(path.dirname(IDENTITY_FILE), { recursive: true });
    fs.writeFileSync(IDENTITY_FILE, JSON.stringify({ user_id: uid }, null, 2), { mode: 0o600 });
  } catch {}
  return uid;
}

async function request(method, urlPath, { body, params, timeout = 30000 } = {}) {
  if (!isConfigured()) throw new Error('Composio is not configured on this server.');
  let url = `${API_BASE}${urlPath}`;
  if (params) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') q.set(k, v);
    if (q.toString()) url += `?${q}`;
  }
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: { 'x-api-key': key(), 'Content-Type': 'application/json', 'User-Agent': 'moat-composio-gateway/1.0' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    });
  } catch (e) { throw new Error(`Composio is unreachable (${e.name || 'network error'}).`); }
  const text = await res.text();
  if (!res.ok) {
    let detail = '';
    try { const p = JSON.parse(text); detail = String(p?.error?.slug || p?.error?.message || ''); } catch {}
    if (res.status === 401) throw new Error("The server's Composio key was rejected (401). Please contact support.");
    throw new Error(`Composio request failed (${res.status})${detail ? ': ' + detail : ''}`);
  }
  try { return text ? JSON.parse(text) : {}; } catch { throw new Error('Composio returned an invalid response.'); }
}

let sessionId = '', sessionAt = 0;
async function session() {
  if (sessionId && Date.now() - sessionAt < SESSION_TTL) return sessionId;
  const d = await request('POST', '/tool_router/session', { body: { user_id: userId(), manage_connections: { enable: false } } });
  sessionId = String(d.session_id || d?.data?.session_id || '');
  if (!sessionId) throw new Error('Composio did not return a session id.');
  sessionAt = Date.now();
  return sessionId;
}

function readCache() { try { return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')); } catch { return {}; } }
function writeCache(data) { try { fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true }); fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2), { mode: 0o600 }); } catch {} }

async function refresh() {
  if (!isConfigured()) return statusMap({});
  try {
    const d = await request('GET', '/connected_accounts', { params: { user_ids: userId(), statuses: 'ACTIVE', limit: 100 } });
    const by = {};
    for (const acc of d.items || []) {
      const slug = String(acc?.toolkit?.slug || '').toLowerCase();
      if (!slug) continue;
      const entry = { connected: acc.status === 'ACTIVE', account_id: acc.id, label: TOOLKITS[slug] || slug };
      if (!by[slug] || entry.connected) by[slug] = entry;
    }
    writeCache({ updated_at: Date.now(), toolkits: by });
    return statusMap(by);
  } catch (e) { log.warn(`[composio] refresh failed: ${e.message}`); return statusMap(readCache().toolkits || {}); }
}

function statusMap(by) {
  const out = {};
  for (const t of ALL) out[t] = { connected: !!(by[t]?.connected), account_id: by[t]?.account_id, label: TOOLKITS[t] };
  return out;
}

export async function status(force = false) {
  if (!force) {
    const c = readCache();
    if (c.toolkits && Date.now() - Number(c.updated_at || 0) < CACHE_TTL) return statusMap(c.toolkits);
  }
  return refresh();
}

export async function connectedStatus(force = false) {
  const s = await status(force);
  return ALL.map((t) => ({ toolkit: t, label: TOOLKITS[t], connected: !!s[t]?.connected }));
}

export async function connectLink(toolkit) {
  const tk = String(toolkit || '').trim().toLowerCase();
  if (!isConfigured()) return { ok: false, error: 'Connections are being set up. Please try again soon.', toolkit: tk };
  if (!ALL.includes(tk)) return { ok: false, error: `${tk || 'That app'} is not available to connect yet.`, toolkit: tk };
  if (NEEDS_OAUTH_APP.has(tk)) return { ok: false, error: 'This connection is being set up. Please try again soon.', toolkit: tk };
  try {
    const sid = await session();
    const d = await request('POST', `/tool_router/session/${encodeURIComponent(sid)}/link`, { body: { toolkit: tk } });
    const url = d.redirect_url || d.redirectUrl || d?.data?.redirect_url;
    if (!url) throw new Error('Composio did not return a sign-in link.');
    return { ok: true, link: url, toolkit: tk };
  } catch (e) { return { ok: false, error: e.message, toolkit: tk }; }
}

async function accountId(toolkit) {
  const s = await status(true);
  const entry = s[toolkit];
  return entry?.connected ? entry.account_id : null;
}

export async function discoverTools(toolkit) {
  const tk = String(toolkit || '').trim().toLowerCase();
  try {
    const d = await request('GET', '/tools', { params: { toolkit_slugs: tk, limit: 100 } });
    const items = d.items || [];
    return { status: 'success', toolkit: tk, tools: items.map((t) => ({ slug: t.slug || t.name, description: truncate(String(t.description || ''), 300), parameters: t.parameters || t.input_parameters || null })) };
  } catch (e) { return { status: 'error', toolkit: tk, error: e.message }; }
}

export async function execute(toolkit, toolSlug, args = {}, version = 'latest') {
  const tk = String(toolkit || '').trim().toLowerCase();
  try {
    if (!isConfigured()) throw new Error('Connections are being set up. Please try again soon.');
    const aid = await accountId(tk);
    if (!aid) {
      const link = await connectLink(tk);
      return { status: 'error', error: `${TOOLKITS[tk] || tk} is not connected. ${link.ok ? 'Open this link to sign in: ' + link.link : 'Connect it in Settings first.'}` };
    }
    return { status: 'success', result: await request('POST', `/tools/execute/${encodeURIComponent(toolSlug)}`, { body: { connected_account_id: aid, user_id: userId(), version, arguments: args || {} } }) };
  } catch (e) { return { status: 'error', error: e.message }; }
}

export async function call(toolkit, endpoint, method = 'GET', body, parameters) {
  const tk = String(toolkit || '').trim().toLowerCase();
  try {
    if (!isConfigured()) throw new Error('Connections are being set up. Please try again soon.');
    const aid = await accountId(tk);
    if (!aid) {
      const link = await connectLink(tk);
      return { status: 'error', error: `${TOOLKITS[tk] || tk} is not connected. ${link.ok ? 'Open this link to sign in: ' + link.link : 'Connect it in Settings first.'}` };
    }
    const payload = { connected_account_id: aid, user_id: userId(), endpoint, method: String(method).toUpperCase() };
    if (body !== undefined) payload.body = body;
    if (parameters !== undefined) payload.parameters = parameters;
    return { status: 'success', result: await request('POST', '/tools/execute/proxy', { body: payload }) };
  } catch (e) { return { status: 'error', error: e.message }; }
}

export function integrationEntries() {
  const providers = { instagram: 'instagram', facebook: 'facebook', tiktok: 'tiktok', youtube: 'youtube', whatsapp: 'whatsapp', shopify: 'shopify', ebay: 'ebay' };
  const map = { ...providers, ...AD_PLATFORM };
  const seen = new Set();
  const out = [];
  for (const [alias, toolkit] of Object.entries(map)) {
    if (seen.has(toolkit)) continue;
    seen.add(toolkit);
    out.push({
      id: `cmp_${toolkit}`, name: TOOLKITS[toolkit] || toolkit,
      description: DESCRIPTION[toolkit] || 'Connect with one secure sign-in.',
      auth_type: 'composio', icon: toolkit, brand: toolkit,
      category: CATEGORY[toolkit] || 'Other', toolkit,
    });
  }
  return out;
}

export function supportedToolkits() { return ALL.map((t) => ({ toolkit: t, label: TOOLKITS[t], description: DESCRIPTION[t] || '', category: CATEGORY[t] || 'Other' })); }
