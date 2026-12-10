// Live screencast view: Preact shell around the plain live engine.
import { html, useEffect, useRef, useState } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { toast } from '../store.js';
import { bt } from './util.js';
import { getBrowser } from './state.js';
import {
  attachCursor,
  attachFramePainter,
  attachPointerInput,
  createKeyboardSink,
  createLiveInput,
} from './live.js';

const SINK_MARGIN_PX = 8;

// The icon set has no keyboard; draw a small one inline rather than fail.
function KeyboardIcon() {
  return html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M8 16h8" />
  </svg>`;
}

/** Preact port of live/LiveView.tsx. Frames and pointers never re-render it. */
export function LiveView(props) {
  const latest = useRef(props);
  latest.current = props;
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const sinkRef = useRef(null);
  const engines = useRef(null);
  const anchorRef = useRef({ x: 0, y: 0 });
  const shownTabRef = useRef(props.tab ? props.tab.id : null);
  const [hasFrame, setHasFrame] = useState(false);
  const [coarsePointer] = useState(() =>
    typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  const tabId = props.tab ? props.tab.id : null;

  const placeSink = () => {
    const stage = stageRef.current;
    const sink = sinkRef.current;
    if (!stage || !sink) return;
    const { x, y } = anchorRef.current;
    // Measure in the corner; near an edge an absolutely placed box would
    // otherwise shrink and wrap to fit.
    sink.style.left = '0px';
    sink.style.top = '0px';
    const maxLeft = Math.max(SINK_MARGIN_PX, stage.clientWidth - sink.offsetWidth - SINK_MARGIN_PX);
    const maxTop = Math.max(0, stage.clientHeight - sink.offsetHeight - SINK_MARGIN_PX);
    sink.style.left = `${Math.round(Math.max(0, Math.min(x, maxLeft)))}px`;
    sink.style.top = `${Math.round(Math.max(0, Math.min(y, maxTop)))}px`;
  };

  const focusSink = () => {
    const p = latest.current;
    if (!p.active || !p.tab || !sinkRef.current) return;
    sinkRef.current.focus({ preventScroll: true });
  };

  const focusAt = (clientX, clientY) => {
    const stage = stageRef.current;
    if (stage) {
      const box = stage.getBoundingClientRect();
      anchorRef.current = { x: clientX - box.left, y: clientY - box.top };
      placeSink();
    }
    focusSink();
  };

  useEffect(() => {
    const sinkEl = sinkRef.current;
    const stageEl = stageRef.current;
    const imgEl = imgRef.current;
    const initialTab = latest.current.tab ? latest.current.tab.id : null;
    const painter = attachFramePainter(imgEl, initialTab, { onHasFrame: setHasFrame });
    const cursor = attachCursor(stageEl, initialTab, {
      imgEl,
      isEnabled: () => !!latest.current.showCursor,
    });
    const input = createLiveInput(initialTab, {
      canInput: () => {
        const p = latest.current;
        return !!(p.active && p.connected && p.tab && !p.tab.crashed);
      },
      isTabOpen: (id) => (getBrowser().tabs || []).some((t) => t.id === id && !t.crashed),
      onUserInput: () => { if (latest.current.onUserInput) latest.current.onUserInput(); },
    });
    const sink = createKeyboardSink(sinkEl, input, {
      getTab: () => { const t = latest.current.tab; return t ? t.id : null; },
      getTarget: () => latest.current,
      placeSink,
      onPasteTruncated: (max) => toast({
        title: bt('The text was too long, so only the first {{max}} characters were pasted.', { max: max.toLocaleString() }),
      }),
      onCopyFailed: () => toast({ title: bt("Couldn't copy the selection to your clipboard") }),
    });
    // Bind the sink's handlers natively: they are created after the first
    // render, and IME/composition events must not be lost in between.
    const sinkEvents = [
      ['keydown', sink.handlers.onKeyDown],
      ['input', sink.handlers.onInput],
      ['compositionstart', sink.handlers.onCompositionStart],
      ['compositionend', sink.handlers.onCompositionEnd],
      ['paste', sink.handlers.onPaste],
      ['blur', sink.handlers.onBlur],
    ];
    for (const [type, fn] of sinkEvents) sinkEl.addEventListener(type, fn);
    const pointer = attachPointerInput({
      stage: stageEl,
      img: imgEl,
      input,
      shownFrame: painter.shownFrameRef,
      getTarget: () => latest.current,
      focusAt,
    });
    engines.current = { painter, cursor, input, sink, pointer };

    const handle = { focus: focusSink };
    if (props.viewRef) props.viewRef.current = handle;
    if (props.ref) props.ref.current = handle;

    return () => {
      pointer.dispose();
      for (const [type, fn] of sinkEvents) sinkEl.removeEventListener(type, fn);
      sink.dispose();
      input.dispose();
      painter.dispose();
      cursor.dispose();
      engines.current = null;
      if (props.viewRef) props.viewRef.current = null;
      if (props.ref) props.ref.current = null;
    };
  }, []);

  // Input always follows the tab on screen; a change releases the old tab.
  useEffect(() => {
    const e = engines.current;
    if (!e || shownTabRef.current === tabId) return;
    const previous = shownTabRef.current;
    shownTabRef.current = tabId;
    e.sink.leave(previous);
    e.input.setTab(tabId);
    e.painter.setTab(tabId);
    e.cursor.setTab(tabId);
  }, [tabId]);

  useEffect(() => {
    if (!engines.current) return;
    const open = props.tabIdsKey ? props.tabIdsKey.split('\n') : [];
    engines.current.painter.forgetClosed(open);
  }, [props.tabIdsKey]);

  // Disconnecting or leaving the ready state releases the keyboard.
  useEffect(() => {
    if ((!props.active || !props.connected) && sinkRef.current && document.activeElement === sinkRef.current) {
      sinkRef.current.blur();
    }
  }, [props.active, props.connected]);

  const agentWorking = !!(tabId && props.tab && props.tab.busy && props.tab.ownerKind !== 'user' && !props.tab.userControl);
  const inControl = !!(props.tab && props.tab.userControl);
  const stageClass = [
    'mb-stage',
    hasFrame ? 'mb-stage-live' : '',
    agentWorking ? 'mb-stage-agent' : '',
    inControl ? 'mb-stage-control' : '',
  ].filter(Boolean).join(' ');

  return html`<div class="mb-live-root">
    <div ref=${stageRef} class=${stageClass} role="application"
      aria-label=${bt('Live web page')} aria-busy=${props.tab && props.tab.loading ? 'true' : undefined}>
      <img ref=${imgRef} class=${`mb-frame ${hasFrame ? 'mb-frame-visible' : ''}`}
        alt="" draggable="false" onLoad=${() => { if (engines.current) engines.current.painter.onLoad(); }} />
      <textarea ref=${sinkRef} class="mb-sink" tabIndex=${props.active && props.tab ? 0 : -1}
        aria-label=${bt('Live web page')} autoCapitalize="off" autoComplete="off" autoCorrect="off"
        spellCheck=${false} data-gramm="false" data-1p-ignore="" data-lpignore="true" rows="1" />
      <span class="sr-only">${bt('Your clicks and typing go to the web page. Press Escape twice to return to the address bar.')}</span>
      <div class="mb-cursor" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" focusable="false">
          <path d="M4 2.5 19.5 13l-6.6 1.3 3.9 7.2-2.7 1.4-3.9-7.2L5.6 20z" />
        </svg>
      </div>
      <span class="mb-ripple" aria-hidden="true"></span>
    </div>

    ${props.active && html`<div class="mb-overlays">
      ${!props.tab && html`<div class="mb-placeholder">
        <p>${bt('No tab is open.')}</p>
        <button class="btn outline sm" type="button" onClick=${() => props.onNewTab && props.onNewTab()}>
          <${Icon} name="plus" size="sm" /> ${bt('New tab')}
        </button>
      </div>`}
      ${props.tab && props.tab.crashed && html`<div class="mb-placeholder" role="alert">
        <${Icon} name="info" cls="mb-crash-icon" />
        <p class="mb-placeholder-title">${bt('This tab crashed')}</p>
        <p>${bt('Reload it to try again.')}</p>
        <button class="btn outline sm" type="button" onClick=${() => props.onHistory && props.onHistory('reload')}>
          <${Icon} name="refresh" size="sm" /> ${bt('Reload tab')}
        </button>
      </div>`}
      ${props.tab && !props.tab.crashed && !hasFrame && html`<div class="mb-placeholder" role="status">
        <${Icon} name="refresh" cls="mb-spin" />
        <p>${bt('Loading the page…')}</p>
      </div>`}

      ${agentWorking && html`<div class="mb-pill" role="status">
        <${Icon} name="bot" size="sm" cls="mb-pill-icon" />
        <span class="mb-pill-text">${bt('{{owner}} is browsing', { owner: props.ownerName || '' })}</span>
        <button type="button" class="mb-pill-button mb-pill-button-strong"
          title=${bt('Pause the agent on this tab and use it yourself — for example to solve a CAPTCHA or enter a sign-in code. Hand it back when you\'re done.')}
          onClick=${() => { if (props.onControl) props.onControl(true); focusSink(); }}>
          <${Icon} name="hand" size="sm" /> ${bt('Take control')}
        </button>
      </div>`}
      ${inControl && html`<div class="mb-pill mb-pill-control" role="status">
        <${Icon} name="hand" size="sm" cls="mb-pill-icon" />
        <span class="mb-pill-text">${bt("You're in control — the agent is paused on this tab")}</span>
        <button type="button" class="mb-pill-button mb-pill-button-strong"
          title=${bt('Let the agent continue on this tab')}
          onClick=${() => { if (props.onControl) props.onControl(false); }}>
          ${bt('Hand back')}
        </button>
      </div>`}

      ${coarsePointer && props.tab && !props.tab.crashed && html`<button type="button" class="mb-keyboard-button"
        title=${bt('Show keyboard')} aria-label=${bt('Show keyboard')} onClick=${focusSink}>
        <${KeyboardIcon} />
      </button>`}
    </div>`}
  </div>`;
}
