// Plain-function port of the Mini Browser live view engine. No Preact state is
// touched per frame or per pointer event: frames are painted to an <img>, the
// agent cursor is moved with direct DOM writes, and input is sent over the
// connected-only socket gateway.
import { browserBus, sendLive } from './socket.js';
import { setBrowser } from './state.js';
import { copyTextWhenReady } from './util.js';

const SESSION = 'main';

// ─────────────────────────── geometry ───────────────────────────────────

export function containRect(box, naturalWidth, naturalHeight) {
  if (!(naturalWidth > 0 && naturalHeight > 0 && box.width > 0 && box.height > 0)) return null;
  const scale = Math.min(box.width / naturalWidth, box.height / naturalHeight);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top + (box.height - height) / 2,
    width,
    height,
  };
}

const clamp01 = (value) => Math.min(1, Math.max(0, value));

export function toFramePoint(drawn, clientX, clientY, clamp) {
  const x = (clientX - drawn.left) / drawn.width;
  const y = (clientY - drawn.top) / drawn.height;
  if (clamp) return { x: clamp01(x), y: clamp01(y) };
  if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) return null;
  return { x, y };
}

export function drawnImageRect(img) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return null;
  const box = img.getBoundingClientRect();
  return containRect(
    { left: box.left, top: box.top, width: box.width, height: box.height },
    img.naturalWidth,
    img.naturalHeight,
  );
}

// ─────────────────────────── frame painter ──────────────────────────────

const isImageDataUrl = (value) =>
  typeof value === 'string' && /^data:image\/(?:jpeg|png|webp);base64,/.test(value);

/** A `mini_browser_frame` payload, or null when malformed/remote. */
export function parseFrame(data) {
  if (!data || typeof data !== 'object') return null;
  const d = data;
  if (typeof d.sessionId !== 'string' || typeof d.tabId !== 'string' || !isImageDataUrl(d.image)) return null;
  return {
    sessionId: d.sessionId,
    tabId: d.tabId,
    image: d.image,
    width: typeof d.width === 'number' && d.width > 0 ? d.width : 0,
    height: typeof d.height === 'number' && d.height > 0 ? d.height : 0,
    seq: typeof d.seq === 'number' ? d.seq : 0,
  };
}

/**
 * Paint the newest frame of `tabId` into imgEl, at most once per animation
 * frame. Frames of other tabs are cached so switching back is instant.
 * Returns a controller so view changes don't need a new socket subscription.
 */
export function attachFramePainter(imgEl, tabId, opts = {}) {
  const sessionId = opts.sessionId || SESSION;
  const onHasFrame = opts.onHasFrame || (() => {});
  const frames = new Map();
  const shownFrameRef = { current: null };
  let currentTab = tabId || null;
  let raf = 0;
  let hasFrame = false;

  const setHas = (value) => { if (hasFrame !== value) { hasFrame = value; onHasFrame(value); } };

  const paint = () => {
    raf = 0;
    if (!imgEl) return;
    const frame = currentTab ? frames.get(currentTab) : undefined;
    if (!frame) {
      if (shownFrameRef.current) {
        shownFrameRef.current = null;
        imgEl.removeAttribute('src');
      }
      setHas(false);
      return;
    }
    if (shownFrameRef.current === frame) return;
    shownFrameRef.current = frame;
    imgEl.src = frame.image;
  };

  const schedulePaint = () => {
    if (!raf) raf = requestAnimationFrame(paint);
  };

  const off = browserBus.on('mini_browser_frame', (data) => {
    const frame = parseFrame(data);
    if (!frame || frame.sessionId !== sessionId) return;
    frames.set(frame.tabId, frame);
    if (frame.tabId === currentTab) schedulePaint();
  });

  schedulePaint();

  return {
    shownFrameRef,
    setTab(next) {
      if (next === currentTab) return;
      currentTab = next || null;
      shownFrameRef.current = null;
      setHas(false);
      schedulePaint();
    },
    forgetClosed(ids) {
      const open = new Set(ids || []);
      for (const id of Array.from(frames.keys())) if (!open.has(id)) frames.delete(id);
    },
    onLoad() { if (shownFrameRef.current) setHas(true); },
    dispose() {
      off();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      frames.clear();
    },
  };
}

// ─────────────────────────── agent cursor ───────────────────────────────

const CURSOR_IDLE_MS = 2500;
const RIPPLE_MS = 480;

export function parsePointer(data) {
  if (!data || typeof data !== 'object') return null;
  const d = data;
  if (typeof d.sessionId !== 'string' || typeof d.tabId !== 'string') return null;
  if (typeof d.x !== 'number' || typeof d.y !== 'number') return null;
  if (!Number.isFinite(d.x) || !Number.isFinite(d.y)) return null;
  const kind = d.kind === 'down' || d.kind === 'up' || d.kind === 'click' ? d.kind : 'move';
  return {
    sessionId: d.sessionId,
    tabId: d.tabId,
    x: Math.min(1, Math.max(0, d.x)),
    y: Math.min(1, Math.max(0, d.y)),
    kind,
  };
}

/** Draw the agent's pointer over the stage using direct DOM writes. */
export function attachCursor(rootEl, tabId, opts = {}) {
  const sessionId = opts.sessionId || SESSION;
  const visibleClass = opts.visibleClass || 'mb-cursor-visible';
  const cursorEl = opts.cursorEl || rootEl && rootEl.querySelector('.mb-cursor');
  const rippleEl = opts.rippleEl || rootEl && rootEl.querySelector('.mb-ripple');
  const imgEl = opts.imgEl || rootEl && rootEl.querySelector('img');
  let currentTab = tabId || null;
  let idleTimer = 0;

  const off = browserBus.on('mini_browser_pointer', (data) => {
    const pointer = parsePointer(data);
    if (!pointer || pointer.sessionId !== sessionId || pointer.tabId !== currentTab) return;
    if (opts.isEnabled && !opts.isEnabled()) return;
    if (!rootEl || !cursorEl) return;
    const drawn = drawnImageRect(imgEl);
    if (!drawn) return;
    const box = rootEl.getBoundingClientRect();
    const x = drawn.left - box.left + pointer.x * drawn.width;
    const y = drawn.top - box.top + pointer.y * drawn.height;
    cursorEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    cursorEl.classList.add(visibleClass);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => cursorEl.classList.remove(visibleClass), CURSOR_IDLE_MS);

    if ((pointer.kind === 'click' || pointer.kind === 'down') && rippleEl && typeof rippleEl.animate === 'function') {
      rippleEl.style.left = `${x}px`;
      rippleEl.style.top = `${y}px`;
      rippleEl.animate([
        { transform: 'translate(-50%, -50%) scale(0.2)', opacity: 0.7 },
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 },
      ], { duration: RIPPLE_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  });

  return {
    setTab(next) {
      currentTab = next || null;
      if (cursorEl) cursorEl.classList.remove(visibleClass);
    },
    dispose() {
      off();
      clearTimeout(idleTimer);
      if (cursorEl) cursorEl.classList.remove(visibleClass);
    },
  };
}

// ─────────────────────────── live input ─────────────────────────────────

const TEXT_BATCH_MS = 30;
export const TEXT_CHUNK_CHARS = 2000;
const MOVE_INTERVAL_PRESSED_MS = 33;
const MOVE_INTERVAL_HOVER_MS = 66;
const WHEEL_MAX_DELTA = 5000;
const USER_INPUT_NOTICE_MS = 2000;

export function chunkText(text, size) {
  const points = Array.from(text);
  const chunks = [];
  for (let i = 0; i < points.length; i += size) chunks.push(points.slice(i, i + size).join(''));
  return chunks;
}

const clampDelta = (value) => Math.max(-WHEEL_MAX_DELTA, Math.min(WHEEL_MAX_DELTA, value));

/**
 * Create the input queue for one tab. Text is batched (~30ms), moves are
 * throttled (33ms held / 66ms hover), wheel deltas are summed per rAF.
 */
export function createLiveInput(tabId = null, opts = {}) {
  const sessionId = opts.sessionId || SESSION;
  let currentTab = tabId || null;
  let text = '';
  let textTabId = null;
  let textTimer = 0;
  let pendingMove = null;
  let moveTimer = 0;
  let lastMoveAt = 0;
  const wheel = { dx: 0, dy: 0, x: 0.5, y: 0.5, frame: 0, tabId: null };
  let lastNoticeAt = -Infinity;
  const leaveHandlers = new Set();

  const canInput = () => (opts.canInput ? opts.canInput() : true);
  const sendTo = (id, event) => {
    if (!id || !canInput()) return false;
    if (opts.isTabOpen && !opts.isTabOpen(id)) return false;
    return sendLive('mini_browser_input', { sessionId, tabId: id, event });
  };
  const send = (event) => sendTo(currentTab, event);

  const noteUserInput = () => {
    const now = performance.now();
    if (now - lastNoticeAt < USER_INPUT_NOTICE_MS) return;
    lastNoticeAt = now;
    if (opts.onUserInput) opts.onUserInput();
  };

  const flushText = () => {
    clearTimeout(textTimer);
    textTimer = 0;
    const batch = text;
    const tab = textTabId;
    text = '';
    textTabId = null;
    if (!batch || !tab) return;
    for (const chunk of chunkText(batch, TEXT_CHUNK_CHARS)) {
      if (!sendTo(tab, { kind: 'text', text: chunk })) return;
    }
  };

  const queueText = (value, id = currentTab) => {
    if (!value || !id) return;
    if (text && textTabId !== id) flushText();
    textTabId = id;
    text += value;
    if (id === currentTab) noteUserInput();
    if (text.length >= TEXT_CHUNK_CHARS) flushText();
    else if (!textTimer) textTimer = setTimeout(flushText, TEXT_BATCH_MS);
  };

  const pressKey = (key, modifiers) => {
    flushText();
    send(modifiers ? { kind: 'key', key, modifiers } : { kind: 'key', key });
    noteUserInput();
  };

  const flushMove = () => {
    clearTimeout(moveTimer);
    moveTimer = 0;
    const move = pendingMove;
    pendingMove = null;
    if (!move) return;
    lastMoveAt = performance.now();
    sendTo(move.tabId, { kind: 'mouse', action: 'move', x: move.point.x, y: move.point.y });
  };

  const cancelMove = () => {
    clearTimeout(moveTimer);
    moveTimer = 0;
    pendingMove = null;
  };

  const scheduleMove = (point, heldTabId = null) => {
    const id = heldTabId || currentTab;
    if (!id || !point) return;
    if (pendingMove && pendingMove.tabId !== id) flushMove();
    pendingMove = { point, tabId: id };
    const interval = heldTabId ? MOVE_INTERVAL_PRESSED_MS : MOVE_INTERVAL_HOVER_MS;
    const wait = lastMoveAt + interval - performance.now();
    if (wait <= 0) flushMove();
    else if (!moveTimer) moveTimer = setTimeout(flushMove, wait);
  };

  const cancelWheel = () => {
    if (wheel.frame) cancelAnimationFrame(wheel.frame);
    wheel.frame = 0;
    wheel.dx = 0;
    wheel.dy = 0;
    wheel.tabId = null;
  };

  const flushWheel = () => {
    wheel.frame = 0;
    const dx = Math.trunc(wheel.dx);
    const dy = Math.trunc(wheel.dy);
    wheel.dx -= dx;
    wheel.dy -= dy;
    const id = wheel.tabId;
    if ((!dx && !dy) || !id) return;
    flushText();
    sendTo(id, { kind: 'wheel', x: wheel.x, y: wheel.y, dx: clampDelta(dx), dy: clampDelta(dy) });
  };

  const queueWheel = (point, dx, dy) => {
    const id = currentTab;
    if (!id) return;
    if (wheel.tabId !== id) cancelWheel();
    wheel.tabId = id;
    wheel.dx += dx;
    wheel.dy += dy;
    wheel.x = point.x;
    wheel.y = point.y;
    if (!wheel.frame) wheel.frame = requestAnimationFrame(flushWheel);
    noteUserInput();
  };

  const click = (point, button = 'left', clickCount = 1) => {
    flushText();
    cancelMove();
    send({ kind: 'mouse', action: 'down', x: point.x, y: point.y, button, clickCount });
    send({ kind: 'mouse', action: 'up', x: point.x, y: point.y, button, clickCount });
    noteUserInput();
  };

  const leaveTab = () => {
    flushText();
    cancelMove();
    cancelWheel();
    for (const handler of Array.from(leaveHandlers)) handler();
  };

  const onLeave = (handler) => {
    leaveHandlers.add(handler);
    return () => leaveHandlers.delete(handler);
  };

  return {
    canInput,
    currentTabId: () => currentTab,
    send,
    sendTo,
    queueText,
    flushText,
    pressKey,
    scheduleMove,
    cancelMove,
    queueWheel,
    click,
    noteUserInput,
    leaveTab,
    onLeave,
    setTab(next) {
      if (next === currentTab) return;
      leaveTab();
      currentTab = next || null;
    },
    dispose() {
      flushText();
      cancelMove();
      cancelWheel();
      leaveHandlers.clear();
    },
  };
}

// Thin standalone helpers. `target` may be an input instance or a tab id
// (a cached input is then used, so text batches still work).
const inputCache = new Map();
function resolveInput(target) {
  if (!target) return null;
  if (typeof target.send === 'function') return target;
  const id = String(target);
  if (!inputCache.has(id)) inputCache.set(id, createLiveInput(id));
  return inputCache.get(id);
}
function asPoint(point, y) {
  return typeof point === 'number' ? { x: point, y: y || 0 } : (point || { x: 0, y: 0 });
}

export function pointerDown(target, point, opts = {}) {
  const input = resolveInput(target);
  const p = asPoint(point, opts.y);
  if (!input) return false;
  const id = opts.tabId || input.currentTabId();
  const event = { kind: 'mouse', action: 'down', x: p.x, y: p.y, button: opts.button || 'left', clickCount: opts.clickCount || 1 };
  return id ? input.sendTo(id, event) : false;
}

export function pointerMove(target, point, opts = {}) {
  const input = resolveInput(target);
  if (!input) return;
  input.scheduleMove(asPoint(point, opts.y), opts.heldTabId || null);
}

export function pointerUp(target, point, opts = {}) {
  const input = resolveInput(target);
  const p = asPoint(point, opts.y);
  if (!input) return false;
  const id = opts.tabId || input.currentTabId();
  const event = { kind: 'mouse', action: 'up', x: p.x, y: p.y, button: opts.button || 'left', clickCount: opts.clickCount || 1 };
  return id ? input.sendTo(id, event) : false;
}

export function wheel(target, point, dx, dy, opts = {}) {
  const input = resolveInput(target);
  if (input) input.queueWheel(asPoint(point, opts.y), dx, dy);
}
export const Wheel = wheel;
export const pointerWheel = wheel;

export function key(target, keyName, modifiers) {
  const input = resolveInput(target);
  if (input) input.pressKey(keyName, modifiers);
}
export const Key = key;

export function text(target, value, tabId) {
  const input = resolveInput(target);
  if (input) input.queueText(value, tabId || undefined);
}
export const Text = text;

export function cut(target, requestId) {
  const input = resolveInput(target);
  if (input) input.send({ kind: 'cut', requestId });
}
export const Cut = cut;

// ─────────────────────────── keyboard classification ───────────────────

export const IS_MAC = typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');

const NATIVE = { kind: 'native' };
const MODIFIER_ONLY = new Set([
  'Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'OS', 'Hyper', 'Super',
  'CapsLock', 'NumLock', 'ScrollLock', 'Fn', 'FnLock', 'Symbol', 'SymbolLock',
]);
const PAGE_KEYS = new Set([
  'Enter', 'Tab', 'Backspace', 'Delete', 'Insert',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Home', 'End', 'PageUp', 'PageDown',
  'F1', 'F2', 'F3', 'F4', 'F7', 'F8', 'F9', 'F10',
]);
const HOST_KEYS = new Set(['F6', 'F11', 'F12']);
const HOST_SHORTCUTS = new Set(['t', 'n', 'w', 'q', '+', '-', '=', '_', '0']);
const HOST_SHORTCUTS_MAC = new Set(['h', 'm', ',']);

function shortcutKey(e) {
  if (e.key.length === 1 && e.key >= '!' && e.key <= '~') return e.key;
  const match = /^(?:Key([A-Z])|Digit([0-9]))$/.exec(e.code || '');
  if (!match) return null;
  if (match[1]) return e.shiftKey ? match[1] : match[1].toLowerCase();
  return match[2];
}

function modifiersOf(e) {
  if (!e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) return undefined;
  return { shift: e.shiftKey, ctrl: e.ctrlKey, alt: e.altKey, meta: e.metaKey };
}

const press = (key, e) => {
  const modifiers = modifiersOf(e);
  return modifiers ? { kind: 'press', key, modifiers } : { kind: 'press', key };
};

/** Decide what a keydown in the live view should do. */
export function classifyKey(e, isMac = IS_MAC) {
  if (!e.key || e.isComposing || e.keyCode === 229) return NATIVE;
  if (e.key === 'Process' || e.key === 'Dead' || e.key === 'Unidentified') return NATIVE;
  if (MODIFIER_ONLY.has(e.key) || HOST_KEYS.has(e.key)) return NATIVE;

  const altGraph = typeof e.getModifierState === 'function' ? e.getModifierState('AltGraph') : false;
  const primary = isMac ? e.metaKey : e.ctrlKey;
  const ascii = shortcutKey(e);
  const letter = ascii ? ascii.toLowerCase() : null;

  if (e.key === 'F5') return { kind: 'history', action: 'reload' };

  if (!isMac && !e.altKey && !e.metaKey && !altGraph) {
    if (e.key === 'Insert' && e.shiftKey && !e.ctrlKey) return NATIVE;
    if (e.key === 'Insert' && e.ctrlKey && !e.shiftKey) return { kind: 'copy', cut: false };
    if (e.key === 'Delete' && e.shiftKey && !e.ctrlKey) return { kind: 'copy', cut: true };
  }

  if (primary && !e.altKey && !altGraph) {
    if (e.key === 'Tab' || e.key === 'PageUp' || e.key === 'PageDown' || e.key === 'F4') return NATIVE;
    if (letter === 'v') return NATIVE;
    if (!isMac && e.shiftKey && (letter === 'i' || letter === 'j' || letter === 'c')) return NATIVE;
    if (letter && (HOST_SHORTCUTS.has(letter) || (isMac && HOST_SHORTCUTS_MAC.has(letter)))) return NATIVE;
    if (letter === 'c' && !e.shiftKey) return { kind: 'copy', cut: false };
    if (letter === 'x' && !e.shiftKey) return { kind: 'copy', cut: true };
    if (letter === 'l') return { kind: 'focusAddress' };
    if (letter === 'r') return { kind: 'history', action: 'reload' };
    if (isMac && e.key === '[') return { kind: 'history', action: 'back' };
    if (isMac && e.key === ']') return { kind: 'history', action: 'forward' };
  }

  if (!isMac && e.altKey && !e.ctrlKey && !e.metaKey && !altGraph) {
    if (e.key === 'ArrowLeft') return { kind: 'history', action: 'back' };
    if (e.key === 'ArrowRight') return { kind: 'history', action: 'forward' };
  }

  if (e.key === 'Escape') {
    return e.shiftKey || e.ctrlKey || e.altKey || e.metaKey ? press('Escape', e) : { kind: 'escape' };
  }

  if (e.key === ' ') return press('Space', e);
  if (PAGE_KEYS.has(e.key)) return press(e.key, e);
  if ([...(e.key || '')].length !== 1) return NATIVE;
  if (altGraph) return NATIVE;
  if (e.altKey && !e.ctrlKey && !e.metaKey) {
    if (isMac || !ascii) return NATIVE;
    return press(ascii, e);
  }
  if (e.ctrlKey && e.altKey && !/^[a-z0-9]$/i.test(e.key)) return NATIVE;
  if (e.ctrlKey || e.metaKey) return ascii ? press(ascii, e) : NATIVE;
  return NATIVE;
}

// ─────────────────────────── keyboard sink ──────────────────────────────

const MAX_PASTE_CHARS = 20000;
const DOUBLE_ESCAPE_MS = 500;
const COPY_TIMEOUT_MS = 4000;

/**
 * IME textarea sink. Typing, composition, dead keys, AltGr and paste arrive
 * as text; keydown forwards named keys and shortcuts (see classifyKey).
 */
export function createKeyboardSink(sinkEl, input, opts = {}) {
  const getTab = opts.getTab || (() => input.currentTabId());
  const getTarget = opts.getTarget || (() => ({}));
  const sessionId = opts.sessionId || SESSION;
  const composingClass = opts.composingClass || 'mb-sink-composing';
  const placeSink = opts.placeSink || (() => {});
  const onPasteTruncated = opts.onPasteTruncated || (() => {});
  const onCopyFailed = opts.onCopyFailed || (() => {});

  let composing = false;
  let compositionTabId = null;
  let leavingTabId = null;
  let lastEscape = 0;
  let copyPending = null;
  let copySeq = 0;
  const copyPrefix = Math.random().toString(36).slice(2, 10);

  const copySelection = (doCut) => {
    const tab = getTarget().tab;
    if (!tab || !sinkEl) return;
    const tabId = tab.id;
    input.flushText();
    copySeq += 1;
    const requestId = `copy-${copyPrefix}-${copySeq}`;
    if (!sendLive('mini_browser_copy', { sessionId, tabId, requestId, cut: doCut })) return;
    if (copyPending) {
      copyPending.superseded = true;
      copyPending.reject(new Error('superseded'));
    }
    let settle = { resolve: () => {}, reject: () => {} };
    const value = new Promise((resolve, reject) => { settle = { resolve, reject }; });
    const timer = setTimeout(() => {
      if (copyPending === pending) copyPending = null;
      settle.reject(new Error('timeout'));
    }, COPY_TIMEOUT_MS);
    const pending = {
      requestId,
      superseded: false,
      resolve: (v) => { clearTimeout(timer); settle.resolve(v); },
      reject: (err) => { clearTimeout(timer); settle.reject(err); },
    };
    copyPending = pending;
    if (doCut) input.noteUserInput();
    // Called inside the key press: that is what lets the browser write.
    copyTextWhenReady(value).then((outcome) => {
      if (outcome === 'failed' && !pending.superseded) onCopyFailed();
      if (doCut && outcome === 'copied' && !pending.superseded) {
        input.sendTo(tabId, { kind: 'cut', requestId });
      }
    });
  };

  const offClipboard = browserBus.on('mini_browser_clipboard', (data) => {
    if (!data) return;
    if (copyPending && (data.requestId == null || data.requestId === copyPending.requestId)) {
      const pending = copyPending;
      copyPending = null;
      pending.resolve(data.text || '');
    }
    // Don't keep the user's selection in shared state.
    setBrowser({ clipboard: null });
  });

  const takeText = (tabId) => {
    if (!sinkEl || !sinkEl.value) return;
    const value = sinkEl.value;
    sinkEl.value = '';
    input.queueText(value, tabId == null ? input.currentTabId() : tabId);
  };

  const settle = () => {
    if (sinkEl && sinkEl.value) takeText(compositionTabId || leavingTabId);
    composing = false;
    compositionTabId = null;
    if (sinkEl) sinkEl.classList.remove(composingClass);
    input.flushText();
  };

  const handlers = {
    onKeyDown(e) {
      const native = e.nativeEvent || e;
      const intent = classifyKey(native);
      if (intent.kind === 'native') return;
      e.preventDefault();
      switch (intent.kind) {
        case 'focusAddress':
          input.flushText();
          if (getTarget().onFocusAddress) getTarget().onFocusAddress();
          return;
        case 'history':
          input.flushText();
          if (getTarget().onHistory) getTarget().onHistory(intent.action);
          return;
        case 'copy':
          if (!e.repeat) copySelection(intent.cut);
          return;
        case 'escape': {
          const now = performance.now();
          if (now - lastEscape < DOUBLE_ESCAPE_MS) {
            lastEscape = 0;
            input.flushText();
            if (getTarget().onFocusAddress) getTarget().onFocusAddress();
            return;
          }
          lastEscape = now;
          input.pressKey('Escape');
          return;
        }
        case 'press':
          input.pressKey(intent.key, intent.modifiers);
          return;
        default:
          return;
      }
    },
    onInput(e) {
      const native = (e && e.nativeEvent) || e;
      if (composing || (native && native.isComposing)) { placeSink(); return; }
      takeText();
    },
    onCompositionStart() {
      composing = true;
      compositionTabId = input.currentTabId();
      input.noteUserInput();
      if (sinkEl) sinkEl.classList.add(composingClass);
      placeSink();
    },
    onCompositionEnd() {
      const tab = compositionTabId;
      composing = false;
      compositionTabId = null;
      if (sinkEl) sinkEl.classList.remove(composingClass);
      placeSink();
      takeText(tab);
    },
    onPaste(e) {
      e.preventDefault();
      let value = ((e.clipboardData && e.clipboardData.getData('text/plain')) || '').replace(/\r\n?/g, '\n');
      if (!value) return;
      if (value.length > MAX_PASTE_CHARS) {
        value = Array.from(value).slice(0, MAX_PASTE_CHARS).join('');
        onPasteTruncated(MAX_PASTE_CHARS);
      }
      input.queueText(value);
      input.flushText();
    },
    onBlur() { settle(); },
  };

  const onBeforeInput = (e) => {
    if (composing || e.isComposing) return;
    const mapped = e.inputType === 'deleteContentBackward' ? 'Backspace'
      : e.inputType === 'deleteContentForward' ? 'Delete'
        : e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph' ? 'Enter' : null;
    if (!mapped) return;
    e.preventDefault();
    input.pressKey(mapped);
  };
  if (sinkEl && sinkEl.addEventListener) sinkEl.addEventListener('beforeinput', onBeforeInput);

  return {
    handlers,
    getTab,
    leave(previousTabId) {
      leavingTabId = previousTabId || null;
      try {
        if (sinkEl && document.activeElement === sinkEl) {
          sinkEl.blur();
          if (document.getSelection) document.getSelection().removeAllRanges();
        }
        settle();
      } finally {
        leavingTabId = null;
      }
    },
    dispose() {
      offClipboard();
      if (sinkEl && sinkEl.removeEventListener) sinkEl.removeEventListener('beforeinput', onBeforeInput);
      if (copyPending) {
        copyPending.superseded = true;
        copyPending.reject(new Error('unmounted'));
        copyPending = null;
      }
    },
  };
}

// ─────────────────────────── pointer input ──────────────────────────────

const WHEEL_LINE_PX = 16;
const TAP_SLOP_PX = 10;
const LONG_PRESS_MS = 550;
const DOUBLE_TAP_MS = 350;
const MOUSE_BUTTONS = { 0: 'left', 1: 'middle', 2: 'right' };
const BROWSER_BACK_BUTTON = 3;
const BROWSER_FORWARD_BUTTON = 4;
const clampClicks = (detail) => Math.min(3, Math.max(1, detail || 1));

/** Native mouse/wheel/touch listeners for the live stage. */
export function attachPointerInput({ stage, img, input, shownFrame, getTarget, focusAt }) {
  if (!stage) return { dispose() {} };

  const framePoint = (clientX, clientY, clamp) => {
    const drawn = drawnImageRect(img);
    return drawn ? toFramePoint(drawn, clientX, clientY, clamp) : null;
  };
  const canHover = () => {
    const tab = getTarget().tab;
    if (!tab || !input.canInput()) return false;
    return tab.userControl || !tab.busy || tab.ownerKind === 'user';
  };

  let pressed = null;

  const release = (point, clicks) => {
    const held = pressed;
    pressed = null;
    window.removeEventListener('mousemove', onDragMove, true);
    window.removeEventListener('mouseup', onDragEnd, true);
    window.removeEventListener('blur', onWindowBlur);
    input.cancelMove();
    if (held) pointerUp(input, point, { tabId: held.tabId, button: held.button, clickCount: clicks });
  };

  const onMouseDown = (e) => {
    if (e.button === BROWSER_BACK_BUTTON || e.button === BROWSER_FORWARD_BUTTON) { e.preventDefault(); return; }
    const button = MOUSE_BUTTONS[e.button];
    if (!button) return;
    e.preventDefault();
    const tabId = input.currentTabId();
    if (pressed || !tabId || !input.canInput()) return;
    const point = framePoint(e.clientX, e.clientY, false);
    if (!point) return;
    if (focusAt) focusAt(e.clientX, e.clientY);
    input.flushText();
    input.cancelMove();
    const clicks = clampClicks(e.detail);
    pressed = { button, clicks, last: point, tabId };
    pointerDown(input, point, { tabId, button, clickCount: clicks });
    input.noteUserInput();
    window.addEventListener('mousemove', onDragMove, true);
    window.addEventListener('mouseup', onDragEnd, true);
    window.addEventListener('blur', onWindowBlur);
  };

  const onDragMove = (e) => {
    if (!pressed) return;
    const point = framePoint(e.clientX, e.clientY, true);
    if (!point) return;
    pressed.last = point;
    input.scheduleMove(point, pressed.tabId);
  };

  const onDragEnd = (e) => {
    if (!pressed || MOUSE_BUTTONS[e.button] !== pressed.button) return;
    release(framePoint(e.clientX, e.clientY, true) || pressed.last, clampClicks(e.detail || pressed.clicks));
  };

  const onWindowBlur = () => { if (pressed) release(pressed.last, pressed.clicks); };

  const onHover = (e) => {
    if (pressed || !canHover()) return;
    const point = framePoint(e.clientX, e.clientY, false);
    if (point) input.scheduleMove(point, null);
  };

  const onMouseUp = (e) => {
    if (e.button !== BROWSER_BACK_BUTTON && e.button !== BROWSER_FORWARD_BUTTON) return;
    e.preventDefault();
    if (input.canInput() && getTarget().onHistory) {
      getTarget().onHistory(e.button === BROWSER_BACK_BUTTON ? 'back' : 'forward');
    }
  };

  const preventDefault = (e) => e.preventDefault();

  const onWheel = (e) => {
    if (e.ctrlKey) return;
    const point = framePoint(e.clientX, e.clientY, false);
    if (!point) return;
    e.preventDefault();
    if (!input.canInput()) return;
    const pageHeight = shownFrame && shownFrame.current && shownFrame.current.height || stage.clientHeight;
    const unit = e.deltaMode === 1 ? WHEEL_LINE_PX : e.deltaMode === 2 ? pageHeight : 1;
    let dx = e.deltaX * unit;
    let dy = e.deltaY * unit;
    if (e.shiftKey && dx === 0) { dx = dy; dy = 0; }
    input.queueWheel(point, dx, dy);
  };

  let touch = null;
  let lastTap = null;
  const endTouch = () => {
    if (touch) clearTimeout(touch.timer);
    touch = null;
  };

  const onPointerDown = (e) => {
    if (e.pointerType !== 'touch') return;
    e.preventDefault();
    if (!e.isPrimary) { endTouch(); return; }
    if (!input.canInput()) return;
    const point = framePoint(e.clientX, e.clientY, false);
    if (!point) return;
    try { stage.setPointerCapture(e.pointerId); } catch { /* already released */ }
    const gesture = {
      pointerId: e.pointerId,
      startX: e.clientX, startY: e.clientY,
      lastX: e.clientX, lastY: e.clientY,
      point, moved: false, handled: false, timer: 0,
    };
    gesture.timer = setTimeout(() => {
      if (touch !== gesture || gesture.moved) return;
      gesture.handled = true;
      input.click(gesture.point, 'right', 1);
    }, LONG_PRESS_MS);
    touch = gesture;
  };

  const onPointerMove = (e) => {
    if (!touch || e.pointerId !== touch.pointerId) return;
    if (!touch.moved && Math.hypot(e.clientX - touch.startX, e.clientY - touch.startY) > TAP_SLOP_PX) {
      touch.moved = true;
      clearTimeout(touch.timer);
    }
    if (touch.moved && !touch.handled) {
      const drawn = drawnImageRect(img);
      const cssWidth = shownFrame && shownFrame.current && shownFrame.current.width;
      const scale = drawn && cssWidth ? drawn.width / cssWidth : 1;
      const point = framePoint(e.clientX, e.clientY, true) || touch.point;
      input.queueWheel(point, (touch.lastX - e.clientX) / scale, (touch.lastY - e.clientY) / scale);
    }
    touch.lastX = e.clientX;
    touch.lastY = e.clientY;
  };

  const onPointerUp = (e) => {
    if (!touch || e.pointerId !== touch.pointerId) return;
    const gesture = touch;
    endTouch();
    if (gesture.moved || gesture.handled) return;
    const now = performance.now();
    const repeat = lastTap && now - lastTap.at < DOUBLE_TAP_MS &&
      Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < TAP_SLOP_PX * 2;
    const clicks = repeat && lastTap ? Math.min(3, lastTap.clicks + 1) : 1;
    lastTap = { at: now, x: e.clientX, y: e.clientY, clicks };
    input.click(gesture.point, 'left', clicks);
  };

  const onPointerCancel = (e) => { if (touch && e.pointerId === touch.pointerId) endTouch(); };

  const listeners = [
    ['mousedown', onMouseDown],
    ['mousemove', onHover],
    ['mouseup', onMouseUp],
    ['auxclick', preventDefault],
    ['contextmenu', preventDefault],
    ['dragstart', preventDefault],
    ['dragover', preventDefault],
    ['drop', preventDefault],
    ['wheel', onWheel, { passive: false }],
    ['pointerdown', onPointerDown],
    ['pointermove', onPointerMove],
    ['pointerup', onPointerUp],
    ['pointercancel', onPointerCancel],
  ];
  for (const [type, fn, options] of listeners) stage.addEventListener(type, fn, options);

  const stopLeaving = input.onLeave(() => {
    if (pressed) release(pressed.last, pressed.clicks);
    endTouch();
  });

  return {
    dispose() {
      stopLeaving();
      if (pressed) release(pressed.last, pressed.clicks);
      endTouch();
      for (const [type, fn] of listeners) stage.removeEventListener(type, fn);
    },
  };
}
