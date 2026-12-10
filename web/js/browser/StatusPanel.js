// Status screens while the browser is connecting, starting, installing,
// stopped or in error. Includes the friendly StartPage.
import { html, useEffect, useRef, useState } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { bt, errorText } from './util.js';

const PENDING_TIMEOUT_MS = 20000;
const INSTALL_CODES = new Set(['MINI_BROWSER_PLAYWRIGHT_MISSING', 'MINI_BROWSER_CHROMIUM_MISSING']);

const EXAMPLES = [
  'Compare prices for noise-cancelling headphones on three shopping sites',
  "Open a news site and summarize today's top stories",
  'Look up the weather forecast for Tokyo this weekend',
];

/** Port of StatusPanel.tsx + StartPage. */
export function StatusPanel({ state, error, installLines = [], onStart, onInstall, onOpenSite, onExample }) {
  const [pending, setPending] = useState(null);
  const logRef = useRef(null);

  useEffect(() => { setPending(null); }, [state, error]);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setPending(null), PENDING_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [pending]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [installLines]);

  const start = () => { if (!pending) { setPending('start'); onStart(); } };
  const install = () => { if (!pending) { setPending('install'); onInstall(); } };

  const log = installLines.length ? html`<pre ref=${logRef} class="mb-status-log">${installLines.join('\n')}</pre>` : null;

  if (state === 'connecting') {
    return html`<div class="mb-status-panel" role="status"><div class="mb-status-inner">
      <${Icon} name="refresh" cls="mb-spin" />
      <p class="mb-status-lead">${bt('Connecting to the Mini Browser…')}</p>
    </div></div>`;
  }

  if (state === 'starting') {
    return html`<div class="mb-status-panel" role="status"><div class="mb-status-inner">
      <${Icon} name="refresh" cls="mb-spin" />
      <p class="mb-status-lead">${bt('Starting the browser…')}</p>
    </div></div>`;
  }

  if (state === 'installing') {
    return html`<div class="mb-status-panel" role="status"><div class="mb-status-inner">
      <${Icon} name="refresh" cls="mb-spin" />
      <p class="mb-status-lead">${bt('Installing the browser…')}</p>
      <p class="mb-status-hint">${bt('Downloading Chromium. This can take a few minutes.')}</p>
      ${log}
    </div></div>`;
  }

  if (state === 'error') {
    const text = error ? errorText(error) : null;
    const code = (error && error.code) || '';
    const installFailed = code === 'MINI_BROWSER_INSTALL_FAILED';
    const canInstall = INSTALL_CODES.has(code) || installFailed;
    return html`<div class="mb-status-panel" role="alert"><div class="mb-status-inner">
      <div class="mb-status-badge mb-status-badge-error">
        <${Icon} name="info" />
      </div>
      <h2 class="mb-status-title">${text && text.title || bt('The browser ran into a problem')}</h2>
      ${text && text.message && html`<p class="mb-status-body">${text.message}</p>`}
      ${code === 'MINI_BROWSER_PROFILE_IN_USE' && html`<p class="mb-status-hint">
        ${bt('Close the other Moat that is using this chat\'s browser, then try again.')}
      </p>`}
      ${text && text.detail && html`<p class="mb-status-detail">${text.detail}</p>`}
      ${installFailed && log}
      <div class="mb-status-actions">
        ${canInstall && html`<button type="button" class="btn primary"
          disabled=${!!pending} onClick=${install}>
          ${pending === 'install' ? html`<${Icon} name="refresh" size="sm" cls="mb-spin" />` : html`<${Icon} name="download" size="sm" />`}
          ${installFailed ? bt('Try installing again') : bt('Install browser')}
        </button>`}
        ${code !== 'MINI_BROWSER_SESSION_GONE' && html`<button type="button"
          class=${canInstall ? 'btn outline' : 'btn primary'} disabled=${!!pending} onClick=${start}>
          ${pending === 'start' ? html`<${Icon} name="refresh" size="sm" cls="mb-spin" />` : html`<${Icon} name="refresh" size="sm" />`}
          ${bt('Try again')}
        </button>`}
      </div>
    </div></div>`;
  }

  return html`<${StartPage} onOpenSite=${onOpenSite} onExample=${onExample}
    start=${{ pending: pending === 'start', disabled: !!pending, onStart: start }} />`;
}

/** The friendly browser intro, also shown over a blank first tab. */
export function StartPage({ onOpenSite, onExample, start }) {
  const example = (text) => {
    if (onExample) onExample(text);
    else window.dispatchEvent(new CustomEvent('moat:compose', { detail: text }));
  };
  return html`<div class="mb-status-panel">
    <div class="mb-status-inner">
      <div class="mb-status-badge"><${Icon} name="globe" /></div>
      <h2 class="mb-status-title">${bt('Browse the web together with your agent')}</h2>
      <p class="mb-status-body">${bt("This chat's own browser. Watch your agent work live, or step in whenever you like.")}</p>
      <div class="mb-status-actions">
        ${start && html`<button type="button" class="btn primary" disabled=${start.disabled} onClick=${start.onStart}>
          ${start.pending ? html`<${Icon} name="refresh" size="sm" cls="mb-spin" />` : html`<${Icon} name="stop" size="sm" />`}
          ${bt('Start browser')}
        </button>`}
        <button type="button" class=${start ? 'btn outline' : 'btn primary'} onClick=${onOpenSite}>
          <${Icon} name="globe" size="sm" /> ${bt('Open a site')}
        </button>
      </div>

      <div class="mb-status-examples">
        <span class="mb-status-examples-label">${bt('Try asking the agent')}</span>
        <div class="mb-status-chips">
          ${EXAMPLES.map((text) => html`<button key=${text} type="button" class="mb-status-chip"
            title=${bt(text)} onClick=${() => example(text)}>
            <${Icon} name="chat" size="sm" /><span>${bt(text)}</span>
          </button>`)}
        </div>
      </div>

      <ul class="mb-status-features">
        <li><${Icon} name="eye" size="sm" /><div>
          <strong>${bt('Watch it work')}</strong>
          <span>${bt('Each agent works in its own tab. Follow along as it clicks, types and scrolls.')}</span>
        </div></li>
        <li><${Icon} name="hand" size="sm" /><div>
          <strong>${bt('Take over anytime')}</strong>
          <span>${bt('Click or type in the page and the agent pauses on that tab until you hand it back.')}</span>
        </div></li>
        <li><${Icon} name="key" size="sm" /><div>
          <strong>${bt('Saved logins')}</strong>
          <span>${bt('Save a password once and agents can sign in for you, without ever seeing it.')}</span>
        </div></li>
      </ul>
    </div>
  </div>`;
}
