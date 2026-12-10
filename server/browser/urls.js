// URL policy — ported from app/mini_browser/urls.py. Blocks the Moat UI itself.
import { browserSettings } from './config.js';
import { BrowserError } from './errors.js';

const BLOCK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '0.0.0.0']);
function uiOrigins() {
  const out = new Set();
  for (const k of ['APP_URL', 'PUBLIC_URL', 'BASE_URL', 'SITE_URL']) {
    const v = process.env[k];
    if (v) { try { out.add(new URL(v).hostname.toLowerCase()); } catch {} }
  }
  return out;
}

export function normalizeInput(raw) {
  const text = String(raw || '').trim().slice(0, 8192);
  if (!text) throw new BrowserError('MINI_BROWSER_NAV_FAILED', 'Enter an address.');
  if (/^(back|forward|reload)$/i.test(text)) return { kind: 'history', value: text.toLowerCase() };
  if (/^https?:\/\//i.test(text) || /^file:\/\//i.test(text)) return { kind: 'url', value: text };
  if (/^[\w.-]+\.[a-z]{2,}([/:?#].*)?$/i.test(text)) return { kind: 'url', value: 'https://' + text };
  return { kind: 'search', value: browserSettings().searchUrl.replace('{query}', encodeURIComponent(text)) };
}

export function resolveUrl(raw) {
  const n = normalizeInput(raw);
  if (n.kind !== 'url') return n.value;
  let u;
  try { u = new URL(n.value); } catch { throw new BrowserError('MINI_BROWSER_NAV_FAILED', 'That address is not valid.'); }
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (BLOCK_HOSTS.has(host) || uiOrigins().has(host)) throw new BrowserError('MINI_BROWSER_BLOCKED_URL');
  if (u.protocol === 'file:' && !browserSettings().allowFileUrls) throw new BrowserError('MINI_BROWSER_BLOCKED_URL', 'Local files are disabled.');
  return u.toString();
}

export function displayHost(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}
export const isWebUrl = (url) => /^https?:\/\//i.test(String(url || ''));
export const isBlankUrl = (url) => !url || /^(about:blank|chrome:|data:)/i.test(url);
