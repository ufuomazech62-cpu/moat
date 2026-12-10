// The page the browser left off on, dimmed, while it starts again or is off.
import { html, useEffect, useState } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { bt } from './util.js';
import { sendBrowser } from './socket.js';

const PENDING_TIMEOUT_MS = 20000;

export function ResumeView({ frame, mode = 'paused', onResume, sessionId = 'main' }) {
  const [pending, setPending] = useState(false);

  useEffect(() => { setPending(false); }, [mode]);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setPending(false), PENDING_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [pending]);

  const resume = (e) => {
    if (e) e.stopPropagation();
    if (pending) return;
    setPending(true);
    if (onResume) onResume();
    else sendBrowser('mini_browser_start', { sessionId });
  };

  return html`<div class=${`mb-resume-view ${mode === 'paused' ? 'mb-resume-paused' : ''}`}
    onClick=${mode === 'paused' ? resume : undefined}>
    <img class="mb-resume-picture" src=${frame && frame.image} alt="" draggable="false" />
    ${mode === 'resuming' ? html`<div class="mb-resume-notice" role="status">
      <${Icon} name="refresh" size="sm" cls="mb-spin" />
      <span>${bt('Picking up where you left off…')}</span>
    </div>`
    : html`<div class="mb-resume-card" role="status">
      <strong class="mb-resume-card-title">${bt('Browser paused')}</strong>
      <p class="mb-resume-card-body">${bt('Your pages reopen where you left off.')}</p>
      <button type="button" class="btn primary" disabled=${pending} onClick=${resume}>
        ${pending ? html`<${Icon} name="refresh" size="sm" cls="mb-spin" />` : html`<${Icon} name="play" size="sm" />`}
        ${bt('Resume')}
      </button>
    </div>`}
  </div>`;
}
