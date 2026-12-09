import { html, useState, useEffect } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { t } from '../lib/i18n.js';
import { api } from '../api.js';
import { toast } from '../store.js';
import { Sheet } from './ui.js';

const CATEGORY_ICON = { 'Paid ads': 'chart', 'Social': 'chat', 'Shops': 'file', 'Messaging': 'mail', Other: 'grid' };

function AppRow({ app, onConnect, busy }) {
  const state = app.connected
    ? html`<span class="pill ok"><span class="d on"></span>${t('Connected')}</span>`
    : html`<span class="pill"><span class="d"></span>${t('Not connected')}</span>`;
  return html`<div class="conn-row">
    <div class="conn-mark"><${Icon} name=${CATEGORY_ICON[app.category] || 'plug'} size="sm" /></div>
    <div class="grow" style="min-width:0">
      <div class="conn-name">${app.name} ${state}</div>
      <div class="conn-desc">${app.description}</div>
    </div>
    ${!app.connected && html`<button class="btn sm outline" disabled=${busy} onClick=${() => onConnect(app)}>${busy ? '…' : app.needsOauthApp ? t('Set up') : t('Connect')}</button>`}
  </div>`;
}

export function IntegrationsView() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState('');
  const [link, setLink] = useState(null);
  const [err, setErr] = useState('');

  const load = () => api.get('/api/integrations').then(setData).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const connect = async (app) => {
    if (app.needsOauthApp) {
      setLink({ name: app.name, url: '', note: 'This connection is being set up. Please try again soon.' });
      return;
    }
    setBusy(app.id);
    try {
      const r = await api.post('/api/integrations/connect', { toolkit: app.toolkit });
      if (r.ok) setLink({ name: app.name, url: r.link });
      else setLink({ name: app.name, url: '', note: r.error });
    } catch (e) { toast({ text: e.message, kind: 'error' }); }
    finally { setBusy(''); }
  };

  if (err) return html`<div class="empty">${err}</div>`;
  if (!data) return html`<div class="empty"><${Icon} name="plug" /><div>${t('Loading integrations…')}</div></div>`;

  return html`<div class="stack" style="gap:18px">
    <div>
      <h1 class="page-title" style="margin:0">${t('Integrations')}</h1>
      <p class="hint" style="margin:2px 0 0">${t('Connect the apps Moat can use for ads, content and data. Sign in once; the key stays on the server.')}</p>
    </div>

    <div class="stat-strip">
      <div><b>${data.summary.total}</b><small>${t('Available')}</small></div>
      <div><b>${data.summary.connected}</b><small>${t('Connected')}</small></div>
      <div><b>${data.mcp.length}</b><small>MCP</small></div>
    </div>

    ${data.groups.map((g) => html`<section class="int-group" key=${g.category}>
      <h2 class="int-head"><${Icon} name=${CATEGORY_ICON[g.category] || 'grid'} size="sm" />${t(g.category)}<span class="int-count">${g.apps.filter((a) => a.connected).length}/${g.apps.length}</span></h2>
      <div class="int-card">${g.apps.map((a) => html`<${AppRow} key=${a.id} app=${a} busy=${busy === a.id} onConnect=${connect} />`)}</div>
    </section>`)}

    ${data.mcp.length > 0 && html`<section class="int-group">
      <h2 class="int-head"><${Icon} name="plug" size="sm" />${t('MCP servers')}<span class="int-count">${data.mcp.filter((m) => m.status === 'ready').length}/${data.mcp.length}</span></h2>
      <div class="int-card">${data.mcp.map((m) => html`<div class="conn-row" key=${m.id}>
        <div class="conn-mark"><${Icon} name="plug" size="sm" /></div>
        <div class="grow"><div class="conn-name">${m.name} ${m.status === 'ready' ? html`<span class="pill ok"><span class="d on"></span>${t('Active')}</span>` : html`<span class="pill"><span class="d"></span>${m.status}</span>`}</div>
        <div class="conn-desc">${m.tools} ${t('tools available')}</div></div>
      </div>`)}</div>
    </section>`}

    <p class="hint" style="text-align:center">${t('Manage MCP servers in Settings → Tools & connectors.')}</p>

    ${link && html`<${Sheet} title=${t('Connect') + ' ' + link.name} onClose=${() => setLink(null)} small>
      <div class="stack" style="padding:8px 16px 24px;gap:12px">
        ${link.url ? html`
          <p class="hint">${t('Open the secure sign-in link below, approve access, then come back. The connection updates automatically.')}</p>
          <a class="btn primary block" href=${link.url} target="_blank" rel="noopener">${t('Open secure sign-in')} <${Icon} name="external" size="sm" /></a>
          <button class="btn outline block" onClick=${() => { setLink(null); setTimeout(load, 1800); }}>${t('Done — check connection')}</button>`
        : html`<p class="hint">${link.note || t('This connection is being set up.')}</p>`}
      </div>
    <//>`}
  </div>`;
}
