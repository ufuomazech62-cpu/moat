// BrowserFleet — one core per session, lazy creation and limits. Ported from fleet.py.
import { BrowserCore } from './core.js';
import { browserSettings, DEFAULT_SESSION } from './config.js';
import { BrowserError } from './errors.js';

const cores = new Map();

export function coreFor(sessionId = DEFAULT_SESSION) {
  const key = String(sessionId || DEFAULT_SESSION);
  if (!cores.has(key)) cores.set(key, new BrowserCore(key));
  return cores.get(key);
}

export function allCores() { return [...cores.values()]; }

export function activity() {
  return { sessions: allCores().map((c) => c.activity()).filter((a) => a.status !== 'stopped'), snapshot: true };
}

export async function makeRoom() {
  const s = browserSettings();
  const running = allCores().filter((c) => c.status === 'ready');
  if (running.length < s.maxRunningBrowsers) return;
  const idle = running.filter((c) => c.viewers === 0 && !c.busyByOwner.size).sort((a, b) => a.lastTouch - b.lastTouch)[0];
  if (idle) await idle.shutdown();
  else throw new BrowserError('MINI_BROWSER_TOO_MANY_BROWSERS');
}

export async function shutdownAll() { for (const c of allCores()) await c.shutdown().catch(() => {}); }
