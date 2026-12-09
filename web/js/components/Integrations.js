import { html, useState, useEffect, useRef } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { BrandLogo, brandForToolkit, BRAND_HEX } from '../lib/brands.js';
import { t } from '../lib/i18n.js';
import { api } from '../api.js';
import { toast } from '../store.js';
import { Sheet } from './ui.js';

const CATEGORY_ICON = { 'Paid ads': 'chart', 'Social': 'chat', 'Shops': 'bag', 'Messaging': 'mail', Other: 'grid' };

function AppRow({ app, onConnect, busy }) {
  const connected = !!app.connected;
  const brand = brandForToolkit(app.toolkit);
  const tint = BRAND_HEX[brand] || 'var(--ink-2)';
  return html`<div class="int-row" key=${app.id}>
    <span class="int-mark" style=${`--brand:${tint}`}><${BrandLogo} brand=${brand} size=${22} /></span>
    <div class="int-info">
      <div class="int-name">${app.name} ${connected && html`<span class="connected-tag"><${Icon} name="check" size="sm" />${t('Connected')}</span>`}</div>
      <div class="int-desc">${app.description}</div>
    </div>
    <div class="int-action">
      ${connected
        ? html`<span class="int-connected-dot" title=${t('Connected')}></span>`
        : html`<button class="btn sm outline" disabled=${busy} onClick=${() => onConnect(app)}>${busy ? html`<${Icon} name="refresh" size="sm" cls="spin" />` : t('Connect')}<${Icon} name="right" size="sm" cls="flip-rtl" /></button>`}
    </div>
  </div>`;
}

export function IntegrationsView() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState('');
  const [flow, setFlow] = useState(null);
  const [err, setErr] = useState('');
  const poll = useRef(null);
  const popup = useRef(null);

  const load = (force = false) => api.get('/api/integrations' + (force ? '?force=1' : '')).then(setData).catch((e) => setErr(e.message));
  useEffect(() => {
    load();
    return () => { if (poll.current) clearInterval(poll.current); };
  }, []);

  const stopPolling = () => { if (poll.current) { clearInterval(poll.current); poll.current = null; } };

  const connect = async (app) => {
    setBusy(app.id);
    try {
      const r = await api.post('/api/integrations/connect', { toolkit: app.toolkit });
      if (!r.ok || !r.link) {
        setFlow({ name: app.name, brand: brandForToolkit(app.toolkit), status: 'error', note: r.error || t('Could not start sign-in. Please try again.') });
        return;
      }
      // Open the real hosted Composio sign-in, then watch for completion.
      try {
        if (popup.current && !popup.current.closed) popup.current.location.href = r.link;
        else popup.current = window.open(r.link, '_blank', 'noopener');
      } catch { window.open(r.link, '_blank', 'noopener'); }
      setFlow({ name: app.name, brand: brandForToolkit(app.toolkit), status: 'wait', toolkit: app.toolkit, link: r.link });
      stopPolling();
      poll.current = setInterval(async () => {
        try {
          const fresh = await api.get('/api/integrations?force=1');
          const hit = fresh.groups.flatMap((g) => g.apps).find((a) => a.toolkit === app.toolkit);
          if (hit && hit.connected) {
            stopPolling();
            setData(fresh);
            setFlow((f) => f ? { ...f, status: 'done' } : f);
          }
        } catch {}
      }, 2500);
    } catch (e) {
      toast({ text: e.message, kind: 'error' });
    } finally { setBusy(''); }
  };

  const reopen = () => window.open(flow?.link || 'https://backend.composio.dev', '_blank', 'noopener');
  const closeFlow = () => {
    stopPolling();
    if (flow?.status !== 'done') load(true);
    setFlow(null);
  };

  if (err) return html`<div class="empty">${err}</div>`;
  if (!data) return html`<div class="empty"><${Icon} name="grid" /><div>${t('Loading integrations…')}</div></div>`;

  const appCount = data.groups.reduce((n, g) => n + g.apps.length, 0);
  const connectedCount = data.groups.reduce((n, g) => n + g.apps.filter((a) => a.connected).length, 0);

  return html`<div class="int-page">
    <header class="int-page-head">
      <h1 class="page-title">${t('Integrations')}</h1>
      <p class="hint">${t('Connect your ads, social channels and shops once. Moat uses them to plan, publish and report.')}</p>
      <div class="int-overview">
        <span class="int-overview-item"><b>${connectedCount}</b> ${t('connected')}</span>
        <span class="int-overview-sep"></span>
        <span class="int-overview-item"><b>${appCount}</b> ${t('available')}</span>
        ${data.configured && html`<span class="int-overview-secure"><${Icon} name="shield" size="sm" />${t('Secure sign-in')}</span>`}
      </div>
    </header>

    ${data.groups.map((g) => html`<section class="int-section" key=${g.category}>
      <div class="int-section-head">
        <span class="int-section-ic"><${Icon} name=${CATEGORY_ICON[g.category] || 'grid'} size="sm" /></span>
        <h2>${t(g.category)}</h2>
        <span class="int-section-count">${g.apps.length}</span>
      </div>
      <div class="int-list">${g.apps.map((a) => html`<${AppRow} key=${a.id} app=${a} busy=${busy === a.id} onConnect=${connect} />`)}</div>
    </section>`)}

    ${data.mcp.length > 0 && html`<section class="int-section">
      <div class="int-section-head">
        <span class="int-section-ic"><${Icon} name="cpu" size="sm" /></span>
        <h2>${t('MCP servers')}</h2>
        <span class="int-section-count">${data.mcp.length}</span>
      </div>
      <div class="int-list">${data.mcp.map((m) => html`<div class="int-row" key=${m.id}>
        <span class="int-mark monochrome"><${Icon} name="plug" size="sm" /></span>
        <div class="int-info">
          <div class="int-name">${m.name} ${m.status === 'ready' && html`<span class="connected-tag"><${Icon} name="check" size="sm" />${t('Active')}</span>`}</div>
          <div class="int-desc">${m.tools} ${t('tools available')}</div>
        </div>
        <div class="int-action">${m.status === 'ready' ? html`<span class="int-connected-dot"></span>` : html`<span class="int-status-text">${m.status}</span>`}</div>
      </div>`)}</div>
    </section>`}

    <p class="int-footnote">${t('Manage MCP servers in Settings → Tools & connectors.')}</p>

    ${flow && html`<${Sheet} title=${t('Connect') + ' ' + flow.name} onClose=${closeFlow} small>
      <div class="connect-sheet">
        <span class="connect-mark" style=${`--brand:${BRAND_HEX[flow.brand] || 'var(--ink-2)'}`}><${BrandLogo} brand=${flow.brand} size=${34} /></span>
        ${flow.status === 'wait' && html`
          <h3>${t('Finish signing in')}</h3>
          <p class="hint">${t('A secure sign-in window opened. Approve access there — we will detect it automatically.')}</p>
          <div class="connect-wait"><${Icon} name="refresh" size="sm" cls="spin" />${t('Waiting for connection…')}</div>
          <button class="btn outline block" onClick=${reopen}>${t('Reopen sign-in')}</button>
        `}
        ${flow.status === 'done' && html`
          <h3>${t('Connected')}</h3>
          <p class="hint">${t(flow.name + ' is connected. You can now use it with Moat.')}</p>
          <button class="btn primary block" onClick=${closeFlow}>${t('Done')}</button>
        `}
        ${flow.status === 'error' && html`
          <h3>${t('Could not connect')}</h3>
          <p class="hint">${flow.note}</p>
          <button class="btn outline block" onClick=${closeFlow}>${t('Close')}</button>
        `}
      </div>
    </Sheet>`}
  </div>`;
}
