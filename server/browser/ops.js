// Agent operations — ported from app/mini_browser/ops.py.
import fs from 'node:fs';
import path from 'node:path';
import { ensureDir, screenshotsDir } from './config.js';
import { BrowserError, actionError } from './errors.js';
import { resolveUrl, normalizeInput } from './urls.js';
import * as vault from './vault.js';

const ok = (message, extra = {}) => ({ status: 'success', message, ...extra });

async function tabFor(core, owner = 'main') {
  let t = core.tabs.get(core.viewedTabId);
  if (!t) t = await core.newTab('about:blank', owner, 'session');
  return t;
}
function guard(t, owner) {
  if (t.userControl) throw new BrowserError('MINI_BROWSER_USER_IN_CONTROL');
  if (owner && t.owner !== 'user' && t.owner !== owner) {
    // allow driving any tab, but mark busy on the owning driver
  }
}

async function withBusy(core, t, owner, fn) {
  core.busyByOwner.add(owner); t.busy = true; core.publishState();
  try { return await fn(); }
  finally { core.busyByOwner.delete(owner); t.busy = false; core.publishState(); }
}

export const OPS = {
  async navigate(core, input, owner) {
    const t = await tabFor(core, owner); guard(t);
    return withBusy(core, t, owner, async () => {
      const raw = String(input.url || '').slice(0, 8192);
      const n = normalizeInput(raw);
      if (n.kind === 'history') { await core.history(t, n.value); return ok(`Went ${n.value}.`); }
      const r = await core.navigate(t, raw, owner);
      return ok(`Opened ${r.url}`, { page: await core.observe(t, { maxText: 1500 }) });
    });
  },

  async read(core, input, owner) {
    const t = await tabFor(core, owner); guard(t);
    const page = await core.observe(t, { maxText: Math.min(8000, Math.max(500, Number(input.max_text_chars) || 4000)), maxElements: Math.min(500, Math.max(1, Number(input.max_elements) || 150)) });
    return ok(`Read ${t.title || page.url}`, { page, tab: t.id });
  },

  async click(core, input, owner) {
    const { t, loc } = await core.element(input.tabId, input.element_id);
    guard(t);
    return withBusy(core, t, owner, async () => {
      const label = (await loc.innerText().catch(() => '')) || '';
      await loc.click({ button: input.button || 'left', clickCount: input.double ? 2 : 1, timeout: 10_000 });
      await t.page.waitForLoadState('domcontentloaded', { timeout: 5000 }).catch(() => {});
      core.touch();
      return ok(`Clicked "${label.slice(0, 80)}".`, { page: await core.observe(t, { maxText: 2500 }) });
    });
  },

  async hover(core, input, owner) {
    const { t, loc } = await core.element(input.tabId, input.element_id);
    guard(t);
    await loc.hover({ timeout: 10_000 });
    return ok('Hovered the element.', { page: await core.observe(t, { maxText: 1500 }) });
  },

  async type_text(core, input, owner) {
    const { t, loc } = await core.element(input.tabId, input.element_id);
    guard(t);
    return withBusy(core, t, owner, async () => {
      const text = String(input.text ?? '').slice(0, 20000);
      if (input.clear !== false) await loc.fill('').catch(() => {});
      await loc.fill(text, { timeout: 10_000 });
      if (input.submit) await loc.press('Enter').catch(() => {});
      return ok(`Typed ${text.length} characters.`, { page: await core.observe(t, { maxText: 1500 }) });
    });
  },

  async press_key(core, input, owner) {
    const t = core.tabs.get(input.tabId) || await tabFor(core, owner); guard(t);
    const keys = String(input.keys || input.key || '').slice(0, 64);
    if (!keys) throw new BrowserError('MINI_BROWSER_NAV_FAILED', 'No key was given.');
    if (input.element_id) {
      const { loc } = await core.element(input.tabId, input.element_id);
      await loc.press(keys, { timeout: 10_000 });
    } else await t.page.keyboard.press(keys);
    await t.page.waitForLoadState('domcontentloaded', { timeout: 5000 }).catch(() => {});
    return ok(`Pressed ${keys}.`, { page: await core.observe(t, { maxText: 1500 }) });
  },

  async select_option(core, input, owner) {
    const { t, loc } = await core.element(input.tabId, input.element_id); guard(t);
    await loc.selectOption({ label: String(input.value || '').slice(0, 1000) }).catch(async () => { await loc.selectOption(String(input.value || '').slice(0, 1000)); });
    return ok(`Selected ${input.value}.`, { page: await core.observe(t, { maxText: 1500 }) });
  },

  async scroll(core, input, owner) {
    const t = core.tabs.get(input.tabId) || await tabFor(core, owner); guard(t);
    const dir = ['down', 'up', 'top', 'bottom'].includes(input.direction) ? input.direction : 'down';
    const amount = Math.min(5000, Math.max(50, Number(input.amount) || 600));
    const v = { down: amount, up: -amount, top: -1e9, bottom: 1e9 }[dir];
    const before = await t.page.evaluate(() => window.scrollY).catch(() => 0);
    await t.page.mouse.wheel(0, v).catch(() => {});
    await t.page.waitForTimeout(250);
    const after = await t.page.evaluate(() => ({ y: window.scrollY, bottom: window.scrollY + window.innerHeight >= document.body.scrollHeight - 4 })).catch(() => ({ y: before, bottom: false }));
    return ok(`Scrolled ${dir}.`, { scrolled: Math.abs(after.y - before), at_bottom: !!after.bottom, page: await core.observe(t, { maxText: 2500 }) });
  },

  async wait(core, input, owner) {
    const t = core.tabs.get(input.tabId) || await tabFor(core, owner);
    if (input.for_user) {
      const deadline = Date.now() + Math.min(900_000, Math.max(1000, Number(input.timeout_ms) || 300_000));
      while (Date.now() < deadline) {
        if (!t.userControl) return ok('The user handed control back. Look at the page again before acting.', { page: await core.observe(t) });
        await new Promise((r) => setTimeout(r, 400));
      }
      throw new BrowserError('MINI_BROWSER_TIMEOUT', 'The user did not hand control back in time.');
    }
    if (input.text) {
      const deadline = Date.now() + Math.min(60_000, Math.max(1000, Number(input.timeout_ms) || 30_000));
      try { await t.page.getByText(String(input.text).slice(0, 1000)).first().waitFor({ timeout: deadline - Date.now() }); }
      catch { throw new BrowserError('MINI_BROWSER_TIMEOUT', `Text "${input.text}" did not appear.`); }
    } else await new Promise((r) => setTimeout(r, Math.min(60_000, Math.max(0, Number(input.seconds) || 1) * 1000)));
    return ok('Done waiting.', { page: await core.observe(t) });
  },

  async upload_file(core, input, owner) {
    const { t, loc } = await core.element(input.tabId, input.element_id); guard(t);
    const paths = (Array.isArray(input.paths) ? input.paths : []).slice(0, 10).map((p) => String(p).slice(0, 1024));
    if (!paths.length) throw new BrowserError('MINI_BROWSER_NAV_FAILED', 'No file paths given.');
    await loc.setInputFiles(paths, { timeout: 15_000 });
    return ok(`Uploaded ${paths.length} file(s).`, { page: await core.observe(t, { maxText: 1500 }) });
  },

  async login(core, input, owner) {
    const t = core.tabs.get(input.tabId) || await tabFor(core, owner); guard(t);
    const url = t.page.url();
    const candidates = vault.candidatesFor(url);
    const wanted = String(input.login_name || '').toLowerCase();
    const entry = candidates.find((e) => !wanted || (e.site + ' ' + e.username + ' ' + e.label).toLowerCase().includes(wanted)) || candidates[0];
    if (!entry) return ok('No saved login found for this site.', { outcome: 'unknown', site: vault.siteHost?.(url) || '', username: '' });
    const filled = { username: false, password: false };
    try {
      const userInputs = t.page.locator('input[type="text"],input[type="email"],input[name*="user" i],input[id*="user" i]');
      const passInputs = t.page.locator('input[type="password"]');
      if (await userInputs.count()) { await userInputs.first().fill(String(input.username || entry.username || ''), { timeout: 5000 }); filled.username = true; }
      if (await passInputs.count()) { await passInputs.first().fill(entry.password, { timeout: 5000 }); filled.password = true; vault.markUsed(entry.id); }
      if (input.submit !== false && filled.password) {
        const btn = t.page.locator('button[type="submit"],input[type="submit"],button:has-text("Sign in"),button:has-text("Log in")').first();
        if (await btn.count()) await btn.click({ timeout: 5000 }).catch(() => {});
      }
      await t.page.waitForLoadState('domcontentloaded', { timeout: 5000 }).catch(() => {});
      return ok('Filled the saved login.', { outcome: 'filled', site: entry.site, username: entry.username, other_usernames: candidates.filter((c) => c.id !== entry.id).map((c) => c.username), page: await core.observe(t, { maxText: 1500 }) });
    } catch (e) {
      return ok('The login needs your attention.', { outcome: 'needs_verification', site: entry.site, username: entry.username, page: await core.observe(t, { maxText: 1500 }) });
    }
  },

  async screenshot(core, input, owner) {
    const t = core.tabs.get(input.tabId) || await tabFor(core, owner); guard(t);
    const dir = ensureDir(screenshotsDir());
    const file = path.join(dir, `browser-${Date.now()}.png`);
    await t.page.screenshot({ path: file, fullPage: !!input.full_page });
    return ok('Saved a screenshot.', { file_path: file, page: await core.observe(t, { maxText: 800 }) });
  },

  async tabs(core, input, owner) {
    const action = ['list', 'new', 'switch', 'close'].includes(input.action) ? input.action : 'list';
    if (action === 'new') { const t = await core.newTab(input.url || 'about:blank', owner, 'session'); return ok('Opened a new tab.', { tabs: core.tabs.size, tab: t.id }); }
    if (action === 'switch') { core.switchTab(String(input.tab || input.tabId)); return ok('Switched tab.', { tabs: [...core.tabs.values()].map((t) => core.tabSummary(t)) }); }
    if (action === 'close') { await core.closeTab(String(input.tab || input.tabId)); return ok('Closed the tab.', { tabs: core.tabs.size }); }
    return ok('Listed tabs.', { tabs: [...core.tabs.values()].map((t) => core.tabSummary(t)) });
  },
};

export async function runAction(core, op, input = {}, owner = 'main') {
  const fn = OPS[op];
  if (!fn) return actionError('MINI_BROWSER_NAV_FAILED', `Unknown browser action: ${op}`);
  try {
    await core.ensureStarted();
    return await fn(core, input || {}, owner);
  } catch (e) {
    if (e instanceof BrowserError) return actionError(e.code, e.message);
    return actionError('MINI_BROWSER_NAV_FAILED', e.message);
  }
}
