// Shared helpers for the Mini Browser: labels, error text, clipboard,
// download safety and the saved-credential form. Plain functions where the
// original used a hook so live.js and the dialogs can reuse them.
import { t, getLang } from '../lib/i18n.js';
import { get } from '../store.js';

/**
 * Browser strings use i18next's {{var}} syntax; Moat 2's t() uses {var}.
 * Keeping the original English keys means existing translations still apply.
 */
export function bt(text, vars) {
  const key = String(text ?? '').replace(/\{\{\s*(\w+)\s*\}\}/g, '{$1}');
  return t(key, vars);
}

// ───────────────────────────── tabs ─────────────────────────────────────

/** Host of an http(s) URL, without "www."; '' for anything else. */
export function displayHost(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function isBlankUrl(url) {
  return !url || url === 'about:blank';
}

export function isWebUrl(url) {
  return /^https?:\/\//i.test(url);
}

const BACKEND_UNTITLED_CHAT = 'Chat';
const MAIN_SESSION_ID = 'main';

/** A chat session's name, by id (Moat 2 only has the main chat). */
export function sessionName(id, backendLabel = '') {
  if (id === MAIN_SESSION_ID) return bt('Main chat');
  const sessions = get().sessions || [];
  const session = id ? sessions.find((s) => s.id === id) : undefined;
  if (session && session.type === 'main') return bt('Main chat');
  const title = (session && session.title && session.title.trim()) ||
    (backendLabel.trim() === BACKEND_UNTITLED_CHAT ? '' : backendLabel.trim());
  return title || bt('Chat');
}

export function ownerName(tab, sessionId = MAIN_SESSION_ID) {
  if (!tab) return '';
  if (tab.ownerKind === 'user') return bt('You');
  if (tab.ownerKind === 'subagent') return bt('Sub-agent');
  if (tab.owner === sessionId) return bt('Agent');
  if (tab.ownerKind === 'main') return bt('Main chat');
  return sessionName(tab.owner, tab.ownerLabel || '');
}

export function tabTitle(tab) {
  if (!tab) return '';
  const title = (tab.title || '').trim();
  if (title) return title;
  if (isBlankUrl(tab.url)) return bt('New tab');
  return displayHost(tab.url) || tab.url;
}

/** Same shape as the original hook's return value, bound to one session. */
export function useTabLabels(sessionId = MAIN_SESSION_ID) {
  return {
    ownerName: (tab) => ownerName(tab, sessionId),
    tabTitle,
    sessionName,
  };
}

// ─────────────────────────── errors ─────────────────────────────────────

/** Localized by t(); the English strings are the i18next keys of the port. */
const ERROR_TEXT = {
  MINI_BROWSER_PLAYWRIGHT_MISSING: {
    title: 'Browser engine not installed',
    message: "The Mini Browser needs its browser engine (Playwright), which isn't installed yet.",
  },
  MINI_BROWSER_CHROMIUM_MISSING: {
    title: 'Browser not installed',
    message: "The Mini Browser's Chromium isn't installed yet. You can install it here; it's a one-time download.",
  },
  MINI_BROWSER_PROFILE_IN_USE: {
    title: 'Browser profile in use',
    message: "Another Moat is already using this chat's browser profile.",
  },
  MINI_BROWSER_LAUNCH_FAILED: {
    title: "The browser didn't start",
    message: 'Chromium couldn\'t be launched. Try again; if it keeps failing, reinstall the browser.',
  },
  MINI_BROWSER_NOT_RUNNING: {
    title: 'Browser not running',
    message: "The Mini Browser isn't running. Start it to continue.",
  },
  MINI_BROWSER_CLOSED: {
    title: 'Browser closed',
    message: 'The Mini Browser was closed before this could finish.',
  },
  MINI_BROWSER_NAVIGATION_FAILED: {
    title: "Page didn't load",
    message: "The page couldn't be opened. Check the address and your internet connection.",
  },
  MINI_BROWSER_BLOCKED_URL: {
    title: 'Address blocked',
    message: "The Mini Browser doesn't open this kind of address.",
  },
  MINI_BROWSER_INVALID_INPUT: {
    title: 'Invalid request',
    message: "That request wasn't valid.",
  },
  MINI_BROWSER_PAGE_UNRESPONSIVE: {
    title: 'Page not responding',
    message: "The page didn't respond in time. Try again, reload it, or open another tab.",
  },
  MINI_BROWSER_TAB_NOT_FOUND: {
    title: 'Tab not found',
    message: 'That tab is no longer open.',
  },
  MINI_BROWSER_TAB_CLOSED: {
    title: 'Tab closed',
    message: 'The tab was closed before this could finish.',
  },
  MINI_BROWSER_TOO_MANY_TABS: {
    title: 'Too many tabs',
    message: 'Too many tabs are open. Close a tab, then try again.',
  },
  MINI_BROWSER_TOO_MANY_BROWSERS: {
    title: 'Too many browsers open',
    message: "Other chats' browsers are running and in use. Close one of them, or wait for its agent to finish.",
  },
  MINI_BROWSER_SESSION_GONE: {
    title: 'Chat deleted',
    message: 'This chat was deleted, so its browser is gone.',
  },
  MINI_BROWSER_TIMEOUT: {
    title: 'Timed out',
    message: 'That took too long. Try again.',
  },
  MINI_BROWSER_VAULT_UNREADABLE: {
    title: 'Password vault unreadable',
    message: "The saved-password vault can't be decrypted on this computer. Nothing was overwritten; you can reset it under Saved passwords.",
  },
  MINI_BROWSER_VAULT_INVALID: {
    title: 'Check the login details',
    message: "Some of the login details aren't valid.",
  },
  MINI_BROWSER_VAULT_IO: {
    title: "Couldn't save the vault",
    message: "The password vault couldn't be written to disk.",
  },
  MINI_BROWSER_INSTALL_FAILED: {
    title: 'Install failed',
    message: "Installing Chromium didn't finish. Check your internet connection and try again.",
  },
  MINI_BROWSER_INTERNAL: {
    title: 'Something went wrong',
    message: 'The Mini Browser ran into an unexpected problem.',
  },
};

// Only these codes carry backend specifics worth showing as a detail line.
const CODES_WITH_DETAIL = new Set([
  'MINI_BROWSER_LAUNCH_FAILED',
  'MINI_BROWSER_NAVIGATION_FAILED',
  'MINI_BROWSER_BLOCKED_URL',
  'MINI_BROWSER_INVALID_INPUT',
  'MINI_BROWSER_TIMEOUT',
  'MINI_BROWSER_VAULT_INVALID',
  'MINI_BROWSER_VAULT_IO',
  'MINI_BROWSER_INSTALL_FAILED',
  'MINI_BROWSER_INTERNAL',
]);

export function errorText(error) {
  if (!error) return { title: '', message: '', detail: '' };
  const code = typeof error === 'string' ? error : (error.code || '');
  const known = ERROR_TEXT[code];
  const backendTitle = typeof error === 'string' ? '' : (error.title || '');
  const backendMessage = typeof error === 'string' ? error : (error.message || '');
  if (!known) return { title: backendTitle || bt('Something went wrong'), message: backendMessage, detail: '' };
  return {
    title: bt(known.title),
    message: bt(known.message),
    detail: CODES_WITH_DETAIL.has(code) ? String(backendMessage).trim() : '',
  };
}

/** Same name as the original hook, usable directly in components. */
export function useErrorText() {
  return errorText;
}

// ─────────────────────────── clipboard ──────────────────────────────────

function hasClipboard() {
  return typeof navigator !== 'undefined' && !!navigator.clipboard;
}

/** Fallback for non-secure contexts (e.g. a LAN IP), needs a live gesture. */
function execCommandCopy(text) {
  if (typeof document === 'undefined') return false;
  const active = document.activeElement;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '0';
  area.style.left = '0';
  area.style.opacity = '0';
  area.style.pointerEvents = 'none';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.remove();
  active && active.focus && active.focus({ preventScroll: true });
  return ok;
}

export async function copyText(text) {
  if (hasClipboard()) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch { /* fall through to the legacy path */ }
  }
  return execCommandCopy(text);
}

/**
 * Must be CALLED synchronously from a key/pointer handler; `pending` may
 * resolve later. An empty reply leaves the clipboard untouched.
 */
export function copyTextWhenReady(pending) {
  const fallback = () => pending.then(
    async (text) => {
      if (!text) return 'empty';
      return (await copyText(text)) ? 'copied' : 'failed';
    },
    () => 'failed',
  );

  if (hasClipboard() && typeof ClipboardItem !== 'undefined' && typeof navigator.clipboard.write === 'function') {
    let empty = false;
    const blob = pending.then((text) => {
      if (!text) { empty = true; throw new Error('empty selection'); }
      return new Blob([text], { type: 'text/plain' });
    });
    blob.catch(() => undefined);
    try {
      return navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]).then(
        () => 'copied',
        () => (empty ? 'empty' : fallback()),
      );
    } catch { /* ClipboardItem without promise support */ }
  }
  return fallback();
}

// ─────────────────────────── downloads ──────────────────────────────────

const FORMAT_CONTROLS = /[؜‎‏‪-‮⁦-⁩]/g;
const DANGEROUS_EXTENSIONS = new Set([
  'exe', 'com', 'scr', 'pif', 'cpl', 'msi', 'msp', 'mst', 'msix', 'msixbundle', 'appx', 'appxbundle',
  'appinstaller', 'application', 'appref-ms', 'gadget', 'bat', 'cmd', 'ps1', 'ps1xml', 'ps2', 'ps2xml',
  'psc1', 'psc2', 'psd1', 'psm1', 'vb', 'vbs', 'vbe', 'js', 'jse', 'ws', 'wsf', 'wsh', 'wsc', 'sct',
  'hta', 'jar', 'jnlp', 'lnk', 'url', 'website', 'scf', 'reg', 'inf', 'ins', 'isp', 'msc', 'chm', 'hlp',
  'dll', 'ocx', 'sys', 'drv', 'cab', 'diagcab', 'xbap', 'settingcontent-ms', 'library-ms', 'search-ms',
  'searchconnector-ms', 'xll', 'iqy', 'slk', 'ahk', 'au3',
  'py', 'pyw', 'pyz', 'pyzw', 'pyc', 'pyo',
  'docm', 'dotm', 'xlsm', 'xltm', 'xlam', 'xla', 'pptm', 'potm', 'ppam', 'ppsm', 'sldm',
  'iso', 'img', 'vhd', 'vhdx',
  'app', 'command', 'tool', 'terminal', 'workflow', 'dmg', 'pkg', 'mpkg', 'sh', 'bash', 'csh', 'ksh',
  'zsh', 'run', 'desktop', 'appimage', 'deb', 'rpm', 'snap', 'flatpakref',
]);
const OPENABLE_EXTENSIONS = new Set([
  'pdf',
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'avif', 'heic', 'heif', 'tif', 'tiff',
  'txt', 'csv', 'tsv', 'json', 'md', 'log',
  'mp3', 'm4a', 'wav', 'ogg', 'oga', 'opus', 'flac', 'aac',
  'mp4', 'm4v', 'webm', 'mov',
]);

export function stripFormatControls(text) {
  return String(text ?? '').replace(FORMAT_CONTROLS, '');
}

export function downloadName(path) {
  const parts = String(path || '').split(/[\\/]/);
  return stripFormatControls(parts[parts.length - 1] || path);
}

export function fileExtension(name) {
  const base = downloadName(name).replace(/[. ]+$/, '');
  const dot = base.lastIndexOf('.');
  return dot < 0 ? '' : base.slice(dot + 1).toLowerCase();
}

export function isDangerousDownload(name, flagged) {
  return flagged === true || DANGEROUS_EXTENSIONS.has(fileExtension(name));
}

export function canOpenDownload(name, flagged) {
  return !isDangerousDownload(name, flagged) && OPENABLE_EXTENSIONS.has(fileExtension(name));
}

// ─────────────────────────── vault form ─────────────────────────────────

export const USERNAME_MAX = 256;
export const PASSWORD_MAX = 1024;
export const LABEL_MAX = 100;
export const NOTE_MAX = 16384;
export const KINDS = ['login', 'api_key', 'secure_note'];
export const GROUPS = ['work', 'personal', 'other'];

export function kindOf(entry) { return (entry && entry.kind) || 'login'; }
export function groupOf(entry) { return (entry && entry.group) || 'other'; }

/** The host[:port] the user meant, from "example.com" or a full URL. */
export function siteHost(raw) {
  let text = String(raw || '').trim();
  if (!text) return '';
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
    try { text = new URL(text).host; } catch { return text.toLowerCase(); }
  }
  text = text.split(/[/?#]/)[0];
  const at = text.lastIndexOf('@');
  if (at !== -1) text = text.slice(at + 1);
  return text.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
}

/** null when the site looks like a host name (or localhost), else why not. */
export function validateSite(raw) {
  if (!String(raw || '').trim()) return 'required';
  if (/\s/.test(String(raw).trim())) return 'invalid';
  const host = siteHost(raw);
  if (!host) return 'invalid';
  if (/^\[[0-9a-f:.]+\](?::\d{1,5})?$/i.test(host)) return null;
  const match = /^([^:]+)(?::(\d{1,5}))?$/.exec(host);
  if (!match) return 'invalid';
  const name = match[1];
  if (name === 'localhost') return null;
  if (!name.includes('.') || name.startsWith('.') || name.includes('..')) return 'invalid';
  if (!/^[\p{L}\p{N}.-]+$/u.test(name)) return 'invalid';
  return null;
}

/** Validation result for the whole credential form (kept shared with dialogs). */
export function validateVaultForm({ kind = 'login', editing = false, site = '', username = '', password = '', label = '' }) {
  const isLogin = kind === 'login';
  const isNote = kind === 'secure_note';
  const secretMax = isNote ? NOTE_MAX : PASSWORD_MAX;
  const siteProblem = isLogin || site.trim() ? validateSite(site) : null;
  const siteMessage = siteProblem === 'required' ? bt('Required')
    : siteProblem === 'invalid' ? bt('Enter a website like example.com') : null;
  const usernameProblem = !isLogin ? null : !username.trim() ? bt('Required')
    : username.length > USERNAME_MAX ? bt('Too long (up to {{max}} characters)', { max: USERNAME_MAX }) : null;
  const passwordProblem = !editing && !password ? bt('Required')
    : password.length > secretMax ? bt('Too long (up to {{max}} characters)', { max: secretMax }) : null;
  const labelProblem = !isLogin && !label.trim() ? bt('Required')
    : label.length > LABEL_MAX ? bt('Too long (up to {{max}} characters)', { max: LABEL_MAX }) : null;
  return {
    siteMessage, usernameProblem, passwordProblem, labelProblem,
    invalid: !!(siteMessage || usernameProblem || passwordProblem || labelProblem),
    secretMax, isLogin, isNote,
  };
}

/** Kept for callers that only need the current language. */
export const browserLang = getLang;
