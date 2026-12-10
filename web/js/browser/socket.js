// Mini Browser socket gateway.
//
// Moat 2 already owns the one /ws connection (see ../api.js). This module is
// deliberately transport-agnostic: api.js registers its sender once with
// setBrowserSender() and forwards every browser message to the bus with
// emitBrowserEvent(). Nothing here opens a second socket.
//
// Two sending rules mirror the original browser:
//   - user actions (navigate, tabs, start, control, vault…) use the normal
//     queued sender (sendBrowser / sendAction);
//   - live traffic (resize, input, subscriptions) is sent only while online.
import { get } from '../store.js';

let sender = null;

/** api.js registers `ws.send({type,data})` (or an equivalent function) here. */
export function setBrowserSender(fn) {
  sender = typeof fn === 'function' ? fn : null;
}
// The short name is kept for callers that wire the sender from api.js.
export const setSender = setBrowserSender;

/** Queued/normal send: one envelope, exactly as in the wire contract. */
export function sendBrowser(type, data = {}) {
  if (!sender) return false;
  sender(type, data);
  return true;
}
export const sendAction = sendBrowser;

/**
 * Connected-only send. `store.online` is maintained by api.js's socket.
 * Returns whether it was actually sent (false when offline).
 */
export function sendLive(type, data = {}) {
  if (!get().online) return false;
  return sendBrowser(type, data);
}

export function isBrowserConnected() {
  return !!get().online && !!sender;
}

/** Raw event listeners, used by api.js's handleEvent bridge. */
const eventListeners = new Set();

export function onBrowserEvent(cb) {
  if (typeof cb !== 'function') return () => {};
  eventListeners.add(cb);
  return () => eventListeners.delete(cb);
}

/** Tiny EventTarget-like emitter for the high-frequency / one-shot channels. */
class BrowserBus {
  constructor() {
    this.listeners = new Map();
  }

  on(type, cb) {
    if (typeof cb !== 'function') return () => {};
    let set = this.listeners.get(type);
    if (!set) { set = new Set(); this.listeners.set(type, set); }
    set.add(cb);
    return () => {
      set.delete(cb);
      if (!set.size) this.listeners.delete(type);
    };
  }

  once(type, cb) {
    const off = this.on(type, (...args) => { off(); cb(...args); });
    return off;
  }

  emit(type, data) {
    const set = this.listeners.get(type);
    if (set) for (const cb of [...set]) cb(data, type);
    for (const cb of [...eventListeners]) cb({ type, data });
    return !!set || eventListeners.size > 0;
  }
}

export const browserBus = new BrowserBus();

/** The single entry point api.js should call for every mini_browser_* event. */
export function emitBrowserEvent(type, data) {
  return browserBus.emit(type, data);
}
/** Convenience for `handleEvent({type,data})` style bridges. */
export function deliverBrowserEvent({ type, data }) {
  return browserBus.emit(type, data);
}
export const receiveBrowserEvent = emitBrowserEvent;
