// Mini Browser configuration — ported from the original Moat app/mini_browser/config.py.
import path from 'node:path';
import fs from 'node:fs';
import { DATA_DIR } from '../util.js';
import { getSettings } from '../config.js';

export const DEFAULT_SESSION = 'main';
export const ACTION_SET = 'mini_browser';
export const SKILL_NAME = 'mini-browser';

const DEFAULTS = {
  headless: true,
  adblock: true,
  humanlike: true,
  showCursor: true,
  sound: true,
  maxFps: 12,
  jpegQuality: 70,
  searchUrl: 'https://duckduckgo.com/?q={query}',
  allowFileUrls: false,
  maxAgentTabs: 6,
  idleShutdownMinutes: 3,
  maxRunningBrowsers: 4,
  channel: 'chromium',
};

const clamp = (v, lo, hi, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};

export function browserSettings() {
  const raw = getSettings()?.mini_browser || {};
  return {
    headless: raw.headless !== false,
    adblock: raw.adblock !== false,
    humanlike: raw.humanlike !== false,
    showCursor: raw.show_cursor !== false && raw.showCursor !== false,
    sound: raw.sound !== false,
    maxFps: clamp(raw.max_fps ?? raw.maxFps, 1, 30, DEFAULTS.maxFps),
    jpegQuality: clamp(raw.jpeg_quality ?? raw.jpegQuality, 30, 95, DEFAULTS.jpegQuality),
    searchUrl: typeof raw.search_url === 'string' && raw.search_url.includes('{query}') ? raw.searchUrl || raw.search_url : DEFAULTS.searchUrl,
    allowFileUrls: raw.allow_file_urls === true || raw.allowFileUrls === true,
    maxAgentTabs: clamp(raw.max_agent_tabs ?? raw.maxAgentTabs, 1, 20, DEFAULTS.maxAgentTabs),
    idleShutdownMinutes: clamp(raw.idle_shutdown_minutes ?? raw.idleShutdownMinutes, 0, 1440, DEFAULTS.idleShutdownMinutes),
    maxRunningBrowsers: clamp(raw.max_running_browsers ?? raw.maxRunningBrowsers, 1, 12, DEFAULTS.maxRunningBrowsers),
    channel: typeof raw.channel === 'string' ? raw.channel : DEFAULTS.channel,
  };
}

export const profilesRoot = () => path.join(DATA_DIR, 'mini_browser_profiles');
export function profileDir(key = DEFAULT_SESSION) {
  const safe = /^[A-Za-z0-9_-]{1,80}$/.test(key) ? key : `s-${Buffer.from(key).toString('hex').slice(0, 24)}`;
  return path.join(profilesRoot(), safe);
}
export const screenshotsDir = () => path.join(DATA_DIR, 'screenshots');
export const downloadsDir = () => path.join(DATA_DIR, 'downloads');
export const vaultDir = () => path.join(DATA_DIR, 'credentials');

export function ensureDir(d) { fs.mkdirSync(d, { recursive: true, mode: 0o700 }); return d; }

export function chromiumPath() {
  const explicit = process.env.MINI_BROWSER_CHROMIUM || process.env.CHROMIUM_PATH;
  if (explicit && fs.existsSync(explicit)) return explicit;
  for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/opt/google/chrome/chrome']) {
    if (fs.existsSync(p)) return p;
  }
  return null; // Playwright-managed browser
}
