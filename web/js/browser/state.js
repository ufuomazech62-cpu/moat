// Small observer store for Mini Browser UI state. Frames and the agent's
// pointer deliberately do NOT live here: they arrive many times a second and
// are painted straight to the DOM by live.js via browserBus.
import { useState, useEffect } from '../../vendor/preact-htm.js';
import { browserBus } from './socket.js';

export const MAIN_SESSION = 'main';

export const browserState = {
  views: {},          // sessionId -> latest mini_browser_state (plus navResult)
  tabs: [],
  activity: {},       // { sessions, snapshot }
  lastFrame: null,
  events: [],         // { seq, sessionId?, tabId?, kind, level, message, ... }
  install: null,      // { lines, done, ok, doneSeq, error? }
  vault: null,        // { entries, status, error, loaded }
  clipboard: null,
  navResult: null,    // last mini_browser_nav_result (mirrored on the view)
  vaultResult: null,  // last mini_browser_vault_result (with seq)
};

const listeners = new Set();
let version = 0;
let scheduled = false;
let seq = 0;
let doneSeq = 0;
let resultSeq = 0;

function flush() {
  if (!scheduled) return;
  scheduled = false;
  for (const l of [...listeners]) l();
}

function notify() {
  version++;
  if (scheduled) return;
  scheduled = true;
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(flush);
  setTimeout(flush, 40);
}

export function subscribe(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getBrowser() {
  return browserState;
}

export function setBrowser(patch) {
  Object.assign(browserState, typeof patch === 'function' ? patch(browserState) : patch);
  notify();
}

/** Preact hook with the same semantics as the app's useStore. */
export function useBrowser(selector = (s) => s) {
  const [, force] = useState(0);
  const seen = version;
  useEffect(() => {
    const l = () => force((x) => x + 1);
    listeners.add(l);
    if (version !== seen) l();
    return () => listeners.delete(l);
  }, []);
  return selector(browserState);
}

// ─────────────────────────── event processing ───────────────────────────
const seenPayloads = new WeakSet();
const sessionOf = (data) => (data && typeof data.sessionId === 'string' ? data.sessionId : MAIN_SESSION);

/** Fold one contract event into the store. Safe to call from api.js directly. */
export function processBrowserEvent(type, data = {}) {
  if (data && typeof data === 'object') {
    if (seenPayloads.has(data)) return;
    seenPayloads.add(data);
  }
  switch (type) {
    case 'mini_browser_state': {
      const id = sessionOf(data);
      const previous = browserState.views[id] || {};
      browserState.views = {
        ...browserState.views,
        [id]: {
          ...previous,
          ...data,
          sessionId: id,
          navResult: data.navResult !== undefined ? data.navResult : previous.navResult || null,
        },
      };
      // Moat 2 has one browser; keep the flat fields in sync for convenience.
      browserState.tabs = Array.isArray(data.tabs) ? data.tabs : browserState.tabs;
      notify();
      break;
    }
    case 'mini_browser_activity':
      browserState.activity = {
        sessions: Array.isArray(data.sessions) ? data.sessions : [],
        snapshot: data.snapshot ?? null,
      };
      notify();
      break;
    case 'mini_browser_last_frame':
      browserState.lastFrame = data && data.image ? data : null;
      notify();
      break;
    case 'mini_browser_event':
      seq += 1;
      browserState.events = [...browserState.events.slice(-99), { ...data, seq }];
      notify();
      break;
    case 'mini_browser_install_progress': {
      const before = browserState.install || { lines: [], done: false, ok: null, doneSeq: 0 };
      const lines = before.lines ? before.lines.slice() : [];
      if (typeof data.line === 'string') lines.push(data.line.replace(/[\r\n]+$/, ''));
      const finished = data.done === true;
      if (finished) doneSeq += 1;
      browserState.install = {
        lines: lines.slice(-200),
        done: before.done || finished,
        ok: finished ? (data.ok === true) : before.ok,
        doneSeq,
        error: data.error || (finished ? null : before.error || null),
      };
      notify();
      break;
    }
    case 'mini_browser_nav_result': {
      const id = sessionOf(data);
      browserState.navResult = data;
      const view = browserState.views[id] || { sessionId: id };
      browserState.views = { ...browserState.views, [id]: { ...view, navResult: data } };
      notify();
      break;
    }
    case 'mini_browser_clipboard':
      browserState.clipboard = data;
      notify();
      break;
    case 'mini_browser_vault_list':
      browserState.vault = {
        entries: Array.isArray(data.entries) ? data.entries : [],
        status: data.status || null,
        error: data.error || null,
        loaded: true,
      };
      notify();
      break;
    case 'mini_browser_vault_result':
      resultSeq += 1;
      browserState.vaultResult = { ...data, seq: resultSeq };
      notify();
      break;
    case 'mini_browser_vault_value':
      // One-shot secret: never stored, only handed to the reveal dialog.
      break;
    case 'mini_browser_frame':
    case 'mini_browser_pointer':
      // High frequency: painted by live.js, not stored here.
      break;
    default:
      break;
  }
}

// Subscribing here means every importer of state.js keeps the store current,
// whether api.js bridges through browserBus.emit() or onBrowserEvent().
browserBus.on('mini_browser_state', (d) => processBrowserEvent('mini_browser_state', d));
browserBus.on('mini_browser_activity', (d) => processBrowserEvent('mini_browser_activity', d));
browserBus.on('mini_browser_last_frame', (d) => processBrowserEvent('mini_browser_last_frame', d));
browserBus.on('mini_browser_event', (d) => processBrowserEvent('mini_browser_event', d));
browserBus.on('mini_browser_install_progress', (d) => processBrowserEvent('mini_browser_install_progress', d));
browserBus.on('mini_browser_nav_result', (d) => processBrowserEvent('mini_browser_nav_result', d));
browserBus.on('mini_browser_clipboard', (d) => processBrowserEvent('mini_browser_clipboard', d));
browserBus.on('mini_browser_vault_list', (d) => processBrowserEvent('mini_browser_vault_list', d));
browserBus.on('mini_browser_vault_result', (d) => processBrowserEvent('mini_browser_vault_result', d));
