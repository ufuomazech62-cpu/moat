// BrowserCore — one live Chromium per chat session. Ported from app/mini_browser/core.py.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';
import { bus } from '../bus.js';
import { id, sleep } from '../util.js';
import { browserSettings, profileDir, chromiumPath, ensureDir, screenshotsDir, DEFAULT_SESSION } from './config.js';
import { BrowserError, errorSpec } from './errors.js';
import { resolveUrl, normalizeInput } from './urls.js';

const STATE_DEBOUNCE = 50;
const VIEWER_IDLE_MS = 3 * 60_000;

// A container restart can leave Chromium's SingletonLock files behind with no
// live process holding them. Clear those stale locks before launching.
function clearStaleProfileLocks(dir) {
  try {
    const names = ['SingletonLock', 'SingletonSocket', 'SingletonCookie'];
    // If any chromium process still references this profile, do not touch it.
    let alive = false;
    try {
      const procs = fs.readdirSync('/proc').filter((x) => /^\d+$/.test(x));
      for (const pid of procs) {
        try {
          const cmd = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8');
          if (cmd.includes('chromium') && cmd.includes(dir)) { alive = true; break; }
        } catch {}
      }
    } catch {}
    if (alive) return false;
    let removed = false;
    for (const n of names) {
      try { fs.unlinkSync(path.join(dir, n)); removed = true; } catch {}
    }
    return removed;
  } catch { return false; }
}

let tabCounter = 0;
function newTabId() { return `tab_${(++tabCounter).toString(36)}_${crypto.randomBytes(3).toString('hex')}`; }

export class BrowserCore {
  constructor(sessionId = DEFAULT_SESSION) {
    this.key = sessionId;
    this.status = 'stopped';
    this.error = null;
    this.context = null;
    this.tabs = new Map();
    this.viewedTabId = null;
    this.follow = true;
    this.viewport = { width: 1000, height: 700 };
    this.adblock = browserSettings().adblock;
    this.viewers = 0;
    this.lastTouch = Date.now();
    this.launching = null;
    this.streamTimer = null;
    this.screencastSessions = new Map();
    this.frameSeq = 0;
    this.pointerSeq = 0;
    this.lastFrame = null;
    this.pendingNav = new Map();
    this.busyByOwner = new Set();
    this._stateTimer = null;
  }

  touch() { this.lastTouch = Date.now(); }
  get settings() { return browserSettings(); }
  get primary() { return this.tabs.get(this.viewedTabId) || [...this.tabs.values()][0] || null; }

  // ── lifecycle ─────────────────────────────────────────────────────────────
  async start() {
    if (this.status === 'ready' || this.launching) return this.launching || true;
    this.launching = (async () => {
      this.status = 'starting'; this.error = null; this.publishState();
      try {
        const dir = ensureDir(profileDir(this.key));
        clearStaleProfileLocks(dir);
        const s = this.settings;
        const opts = {
          headless: s.headless,
          viewport: this.viewport,
          args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-blink-features=AutomationControlled'],
          acceptDownloads: true,
          timeout: 90_000,
        };
        const exe = chromiumPath();
        if (exe) opts.executablePath = exe;
        // Playwright-managed Chromium: let it use its bundled build.
        this.context = await chromium.launchPersistentContext(dir, opts);
        this.context.on('page', (page) => this.adoptPage(page));
        const existing = this.context.pages();
        if (existing.length) {
          for (const p of existing) this.adoptPage(p);
          this.viewedTabId = [...this.tabs.keys()][0];
        } else {
          await this.newTab('https://duckduckgo.com/', 'user');
        }
        this.status = 'ready';
        this.publishState();
        this.syncStreaming();
        return true;
      } catch (e) {
        this.status = 'error';
        this.error = errorSpec('MINI_BROWSER_CHROMIUM_MISSING', e.message);
        this.publishState();
        throw new BrowserError('MINI_BROWSER_CHROMIUM_MISSING', e.message);
      } finally { this.launching = null; }
    })();
    return this.launching;
  }

  async shutdown() {
    this.stopStream();
    for (const t of this.tabs.values()) { try { await t.cdp?.detach(); } catch {} }
    try { await this.context?.close(); } catch {}
    this.context = null; this.tabs.clear(); this.viewedTabId = null;
    this.status = 'stopped'; this.error = null; this.publishState();
  }

  async ensureStarted() {
    if (this.status === 'ready' && this.context) return;
    if (this.status === 'error') throw new BrowserError('MINI_BROWSER_CHROMIUM_MISSING', this.error?.message);
    await this.start();
  }

  adoptPage(page, owner = 'user', ownerKind = 'user') {
    if (this.tabs.size >= 40) return null;
    const t = {
      id: newTabId(), page, owner, ownerKind, parentOwner: null,
      ownerLabel: owner === 'user' ? 'You' : 'Agent',
      busy: false, userControl: false, loading: false,
      canGoBack: false, canGoForward: false, crashed: false,
      favicon: '', title: '', url: '', lastTouch: Date.now(), cdp: null,
    };
    this.tabs.set(t.id, t);
    if (!this.viewedTabId) this.viewedTabId = t.id;
    this.wirePage(t);
    this.refreshTab(t).catch(() => {});
    this.publishState();
    return t;
  }

  wirePage(t) {
    const p = t.page;
    p.on('framenavigated', (f) => { if (f === p.mainFrame()) { t.loading = true; this.publishState(); } });
    p.on('load', () => { t.loading = false; this.refreshTab(t).catch(() => {}); this.publishState(); });
    p.on('crash', () => { t.crashed = true; this.publishState(); this.emitEvent({ kind: 'crash', level: 'error', message: 'This tab stopped responding.', tabId: t.id }); });
    p.on('close', () => { this.tabs.delete(t.id); if (this.viewedTabId === t.id) this.viewedTabId = [...this.tabs.keys()][0] || null; this.publishState(); });
    p.on('dialog', async (d) => {
      this.emitEvent({ kind: 'dialog', level: 'info', message: `${d.type()}: ${d.message()}`, tabId: t.id });
      try { await d.accept(); } catch {}
    });
  }

  async refreshTab(t) {
    try { t.url = t.page.url(); t.title = await t.page.title(); } catch {}
    // Never use goBack as a probe — it navigates the page and races real navigation.
    t.canGoBack = await t.page.evaluate(() => window.history.length > 1).catch(() => false);
    t.canGoForward = false;
  }

  // ── tabs ──────────────────────────────────────────────────────────────────
  async newTab(url, owner = 'user', ownerKind = 'user') {
    await this.ensureStarted();
    const agentTabs = [...this.tabs.values()].filter((t) => t.owner !== 'user').length;
    if (owner !== 'user' && agentTabs >= this.settings.maxAgentTabs) throw new BrowserError('MINI_BROWSER_TOO_MANY_BROWSERS', 'Agent tab limit reached.');
    const page = await this.context.newPage();
    await page.setViewportSize(this.viewport);
    const t = this.adoptPage(page, owner, ownerKind);
    this.viewedTabId = t.id;
    if (url) await this.navigate(t, url, owner);
    this.publishState();
    return t;
  }

  async navigate(t, raw, owner = 'user') {
    if (t.userControl && owner !== 'user') throw new BrowserError('MINI_BROWSER_USER_IN_CONTROL');
    const url = resolveUrl(raw);
    if (/^(back|forward|reload)$/i.test(String(raw).trim())) {
      if (/back/i.test(raw)) await t.page.goBack({ waitUntil: 'domcontentloaded', timeout: 30_000 }).catch(() => {});
      else if (/forward/i.test(raw)) await t.page.goForward({ waitUntil: 'domcontentloaded', timeout: 30_000 }).catch(() => {});
      else await t.page.reload({ waitUntil: 'domcontentloaded', timeout: 30_000 }).catch(() => {});
      await this.refreshTab(t); this.publishState();
      return { ok: true, url: t.page.url() };
    }
    t.loading = true;
    try {
      await t.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
      await this.refreshTab(t);
      return { ok: true, url: t.page.url() };
    } catch (e) {
      throw new BrowserError('MINI_BROWSER_NAV_FAILED', e.message);
    } finally { t.loading = false; this.publishState(); }
  }

  async history(t, action) {
    if (!t) return;
    try {
      if (action === 'back') await t.page.goBack({ waitUntil: 'domcontentloaded', timeout: 30_000 }).catch(() => {});
      else if (action === 'forward') await t.page.goForward({ waitUntil: 'domcontentloaded', timeout: 30_000 }).catch(() => {});
      else if (action === 'reload') await t.page.reload({ waitUntil: 'domcontentloaded', timeout: 30_000 }).catch(() => {});
      else if (action === 'stop') await t.page.evaluate(() => window.stop()).catch(() => {});
      await this.refreshTab(t); this.publishState();
    } catch (e) { this.emitEvent({ kind: 'error', level: 'error', message: e.message, tabId: t.id }); }
  }

  async closeTab(id) {
    const t = this.tabs.get(id);
    if (!t) return;
    try { await t.cdp?.detach(); } catch {}
    try { await t.page.close(); } catch {}
    this.tabs.delete(id);
    if (this.viewedTabId === id) this.viewedTabId = [...this.tabs.keys()][0] || null;
    this.publishState();
  }

  switchTab(id) { if (this.tabs.has(id)) { this.viewedTabId = id; this.stopStream(); this.syncStreaming(); this.publishState(); } }

  setViewport(w, h) {
    this.viewport = { width: Math.min(3840, Math.max(320, w)), height: Math.min(2160, Math.max(240, h)) };
    for (const t of this.tabs.values()) t.page.setViewportSize(this.viewport).catch(() => {});
    this.restartStream(); this.publishState();
  }

  // ── screencast ────────────────────────────────────────────────────────────
  subscribe() { this.viewers++; this.touch(); this.syncStreaming(); this.publishState(); }
  unsubscribe() { this.viewers = Math.max(0, this.viewers - 1); this.syncStreaming(); this.publishState(); }

  syncStreaming() {
    if (this.viewers > 0 && this.status === 'ready' && this.primary) this.startStream();
    else this.stopStream();
  }

  startStream() {
    if (this.streamTimer) return;
    const s = this.settings;
    const tick = async () => {
      const t = this.primary;
      if (!t || !t.page || t.page.isClosed()) return;
      try {
        if (!t.cdp) {
          t.cdp = await this.context.newCDPSession(t.page);
          t.cdp.on('Page.screencastFrame', async (p) => {
            try { await t.cdp.send('Page.screencastFrameAck', { sessionId: p.sessionId }); } catch {}
            if (this.viewedTabId === t.id) this.publishFrame(t, p.data, p.metadata?.deviceWidth || this.viewport.width, p.metadata?.deviceHeight || this.viewport.height);
          });
          await t.cdp.send('Page.enable').catch(() => {});
          await t.cdp.send('Page.startScreencast', { format: 'jpeg', quality: s.jpegQuality, everyNthFrame: 1 }).catch(() => {});
        }
        // Fallback poll for static pages (CDP only fires on change).
        const shot = await t.page.screenshot({ type: 'jpeg', quality: s.jpegQuality, timeout: 5000 });
        const b64 = 'data:image/jpeg;base64,' + shot.toString('base64');
        if (b64 !== this._lastShot) { this._lastShot = b64; this.publishFrame(t, b64, this.viewport.width, this.viewport.height); }
      } catch {}
    };
    tick();
    this.streamTimer = setInterval(tick, Math.max(250, Math.round(1000 / s.maxFps)));
  }

  stopStream() {
    if (this.streamTimer) { clearInterval(this.streamTimer); this.streamTimer = null; }
    for (const t of this.tabs.values()) {
      if (t.cdp) { try { t.cdp.send('Page.stopScreencast').catch(() => {}); t.cdp.detach().catch(() => {}); } catch {} t.cdp = null; }
    }
  }
  restartStream() { this.stopStream(); this._lastShot = null; this.startStream(); }

  publishFrame(t, image, width, height) {
    const frame = { sessionId: this.key, tabId: t.id, image, width, height, seq: ++this.frameSeq };
    this.lastFrame = { sessionId: this.key, image, width, height, url: t.url, title: t.title };
    bus.emit('client', { type: 'mini_browser_frame', data: frame });
  }

  publishPointer(t, x, y, kind) {
    if (!this.settings.showCursor) return;
    bus.emit('client', { type: 'mini_browser_pointer', data: { sessionId: this.key, tabId: t.id, x, y, kind, seq: ++this.pointerSeq } });
  }

  // ── input ─────────────────────────────────────────────────────────────────
  async input(tabId, event) {
    const t = this.tabs.get(tabId) || this.primary;
    if (!t) return;
    if (event.kind === 'mouse') {
      const x = Math.round(event.x * this.viewport.width), y = Math.round(event.y * this.viewport.height);
      const button = event.button || 'left';
      if (event.action === 'move') await t.page.mouse.move(x, y).catch(() => {});
      if (event.action === 'down') await t.page.mouse.move(x, y).catch(() => {}), await t.page.mouse.down({ button, clickCount: event.clickCount || 1 }).catch(() => {});
      if (event.action === 'up') await t.page.mouse.up({ button }).catch(() => {});
      if (event.action !== 'move') this.publishPointer(t, event.x, event.y, event.action === 'down' ? 'down' : 'up');
      else this.publishPointer(t, event.x, event.y, 'move');
      if (event.action === 'up') setTimeout(() => this.publishPointer(t, event.x, event.y, 'click'), 60);
      if (event.action !== 'move') this.noteUserInput(t);
    } else if (event.kind === 'wheel') {
      const x = Math.round(event.x * this.viewport.width), y = Math.round(event.y * this.viewport.height);
      await t.page.mouse.move(x, y).catch(() => {});
      await t.page.mouse.wheel(Math.max(-5000, Math.min(5000, event.dx || 0)), Math.max(-5000, Math.min(5000, event.dy || 0))).catch(() => {});
      this.noteUserInput(t);
    } else if (event.kind === 'key') {
      const mods = event.modifiers || {};
      let key = event.key;
      const parts = [];
      if (mods.ctrl) parts.push('Control'); if (mods.alt) parts.push('Alt'); if (mods.shift) parts.push('Shift'); if (mods.meta) parts.push('Meta');
      parts.push(key);
      await t.page.keyboard.press(parts.join('+')).catch(() => {});
      this.noteUserInput(t);
    } else if (event.kind === 'text') {
      await t.page.keyboard.insertText(String(event.text || '').slice(0, 2000)).catch(() => {});
      this.noteUserInput(t);
    } else if (event.kind === 'cut') {
      try { const text = await t.page.evaluate(() => window.getSelection()?.toString() || ''); bus.emit('client', { type: 'mini_browser_clipboard', data: { text, requestId: event.requestId } }); } catch {}
    }
  }

  noteUserInput(t) {
    t.touch = Date.now; t.lastTouch = Date.now();
    if (t.owner !== 'user' && this.busyByOwner.has(t.owner) && !t.userControl) {
      t.userControl = true;
      this.emitEvent({ kind: 'notice', level: 'info', message: 'You took control of this tab. The agent is paused until you hand it back.', tabId: t.id });
      this.publishState();
    }
  }

  control(tabId, take) {
    const t = this.tabs.get(tabId);
    if (!t) return;
    t.userControl = !!take;
    this.emitEvent({ kind: 'notice', level: 'info', message: take ? 'You are in control. The agent is paused on this tab.' : 'Control handed back. The agent will look at the page again before acting.', tabId: t.id });
    this.publishState();
  }

  view(follow) { this.follow = !!follow; this.publishState(); }
  setAdblock(enabled) { this.adblock = !!enabled; this.publishState(); }

  async copy(tabId, requestId, cut) {
    const t = this.tabs.get(tabId) || this.primary;
    let text = '';
    try { text = await t.page.evaluate(() => window.getSelection()?.toString() || ''); } catch {}
    bus.emit('client', { type: 'mini_browser_clipboard', data: { text, requestId } });
  }

  // ── observation (what the AI sees) ────────────────────────────────────────
  async observe(t, { maxText = 4000, maxElements = 150 } = {}) {
    await t.page.waitForLoadState('domcontentloaded', { timeout: 5000 }).catch(() => {});
    const data = await t.page.evaluate(({ maxElements }) => {
      const out = { url: location.href, title: document.title, elements: [], text: '', scroll: { x: 0, y: 0, height: 0 } };
      const seen = new Set();
      const els = [...document.querySelectorAll('a,button,input,textarea,select,[role="button"],[contenteditable="true"]')].filter((e) => {
        const r = e.getBoundingClientRect();
        const st = getComputedStyle(e);
        return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' && !seen.has(e);
      }).slice(0, maxElements);
      els.forEach((e, i) => {
        seen.add(e);
        const r = e.getBoundingClientRect();
        const attrs = {};
        for (const a of ['type', 'name', 'placeholder', 'aria-label', 'value', 'href', 'title']) {
          const v = e.getAttribute(a); if (v) attrs[a] = v.slice(0, 200);
        }
        out.elements.push({ id: i + 1, tag: e.tagName.toLowerCase(), text: (e.innerText || e.value || attrs['aria-label'] || '').trim().slice(0, 200), attrs, x: Math.round(r.x), y: Math.round(r.y) });
        e.setAttribute('data-moat-el', String(i + 1));
      });
      out.text = (document.body?.innerText || '').replace(/\n{3,}/g, '\n\n').slice(0, 50000);
      out.scroll = { x: Math.round(window.scrollX), y: Math.round(window.scrollY), height: document.body?.scrollHeight || 0 };
      return out;
    }, { maxElements });
    if (data.text.length > maxText) data.text = data.text.slice(0, maxText) + '\n… [truncated]';
    data.tab = t.id;
    return data;
  }

  async element(tabId, id) {
    const t = this.tabs.get(tabId) || this.primary;
    if (!t) throw new BrowserError('MINI_BROWSER_NO_TAB');
    const loc = t.page.locator(`[data-moat-el="${Number(id)}"]`).first();
    if (await loc.count() === 0) throw new BrowserError('MINI_BROWSER_ELEMENT_MISSING');
    return { t, loc };
  }

  // ── state & events ────────────────────────────────────────────────────────
  tabSummary(t) {
    return {
      id: t.id, url: t.url || t.page?.url() || '', title: t.title || '', loading: !!t.loading,
      owner: t.owner, parentOwner: t.parentOwner, ownerLabel: t.ownerLabel, ownerKind: t.ownerKind,
      busy: !!t.busy, userControl: !!t.userControl, canGoBack: !!t.canGoBack, canGoForward: !!t.canGoForward,
      crashed: !!t.crashed, favicon: t.favicon || '',
    };
  }

  statePayload() {
    return {
      sessionId: this.key, status: this.status, error: this.error || null, adblock: this.adblock,
      viewedTabId: this.viewedTabId, follow: this.follow, viewport: this.viewport,
      tabs: [...this.tabs.values()].map((t) => this.tabSummary(t)),
      settings: { humanlike: this.settings.humanlike, showCursor: this.settings.showCursor },
    };
  }

  publishState() {
    if (this._stateTimer) return;
    this._stateTimer = setTimeout(() => { this._stateTimer = null; bus.emit('client', { type: 'mini_browser_state', data: this.statePayload() }); }, STATE_DEBOUNCE);
  }

  emitEvent(ev) {
    bus.emit('client', { type: 'mini_browser_event', data: { sessionId: this.key, level: 'info', ...ev } });
  }

  activity() { return { sessionId: this.key, status: this.status, browsing: [...this.tabs.values()].some((t) => t.busy) }; }
}
