import { html, useState, useEffect } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { BrandLogo, brandForToolkit, BRAND_HEX } from '../lib/brands.js';
import { t } from '../lib/i18n.js';
import { api } from '../api.js';
import { useStore, setUI } from '../store.js';
import { money } from './ui.js';

const money0 = (n) => '$' + Math.round(n).toLocaleString('en-US');

function Hero({ d }) {
  return html`<div class="an-hero">
    <div class="an-hero-top">
      <div>
        <div class="an-label">${t('Today')}</div>
        <div class="an-big">${money0(d.spend)}</div>
        <div class="an-delta"><${Icon} name="up" size="sm" />+${d.delta}% ${t('vs yesterday')}</div>
      </div>
      <div class="an-hero-mark"><${Icon} name="chart" /></div>
    </div>
    <div class="an-metrics">
      <div><b>${d.purchases}</b><small>${t('Purchases')}</small></div>
      <div><b>$${d.cpa.toFixed(2)}</b><small>${t('CPA')}</small></div>
      <div><b>${d.roas}×</b><small>${t('ROAS')}</small></div>
    </div>
  </div>`;
}

function Move({ m }) {
  return html`<div class="an-move">
    <div class="an-move-head"><span class="an-spark"><${Icon} name="sparkle" size="sm" /></span><b>${t(m.title)}</b></div>
    <p class="an-move-text">${m.text}</p>
    <button class="btn primary sm" onClick=${() => {
      setUI({ tab: 'chat', viewer: null });
      setTimeout(() => window.dispatchEvent(new CustomEvent('moat:compose', { detail: m.text })), 60);
    }}>${m.action} <${Icon} name="right" size="sm" /></button>
  </div>`;
}

function Channels({ rows }) {
  return html`<div class="an-card">
    <div class="an-card-head"><b>${t('Channels')}</b><span class="hint">${t('Spend · CPA · ROAS')}</span></div>
    ${rows.map((c) => {
      const brand = brandForToolkit(c.id);
      return html`<div class="an-ch" key=${c.id}>
      <div class="an-ch-name">
        <span class="an-brand" style=${`--brand:${BRAND_HEX[brand] || 'var(--ink-2)'}`}><${BrandLogo} brand=${brand} size=${20} /></span>
        <span>${c.name}</span>
        ${c.connected && html`<span class="connected-tag"><${Icon} name="check" size="sm" />${t('Connected')}</span>`}
      </div>
      <div class="an-ch-stats"><span>${money0(c.spend)}</span><span>$${c.cpa.toFixed(2)}</span><span class="good">${c.roas}×</span></div>
      <div class="bar"><i style=${`width:${Math.min(100, c.roas / 5 * 100)}%`}></i></div>
    </div>`; })}
  </div>`;
}

const CHANNEL_BRAND = { 'Meta Ads': 'metaads', 'Google Ads': 'googleads', 'TikTok Ads': 'tiktok', 'Instagram': 'instagram', 'Facebook': 'facebook' };

function Campaigns({ rows }) {
  const max = Math.max(...rows.map((r) => r.spend));
  return html`<div class="an-card">
    <div class="an-card-head"><b>${t('Campaigns')}</b><span class="hint">${rows.length}</span></div>
    ${rows.map((c) => html`<div class="an-camp" key=${c.name}>
      <div class="row" style="justify-content:space-between"><b>${c.name}</b><span class="an-roas">${c.roas}×</span></div>
      <div class="an-camp-channel"><${BrandLogo} brand=${CHANNEL_BRAND[c.channel] || ''} size=${14} />${c.channel}</div>
      <div class="an-camp-bar"><i style=${`width:${c.spend / max * 100}%`}></i></div>
      <div class="an-camp-foot"><span>${money0(c.spend)}</span><span>${c.purchases} ${t('purchases')}</span><span>${t('CPA')} $${c.cpa.toFixed(2)}</span></div>
    </div>`)}
  </div>`;
}

export function AnalyticsView() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('overview');
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/api/analytics').then(setData).catch((e) => setErr(e.message)); }, []);
  if (err) return html`<div class="empty">${err}</div>`;
  if (!data) return html`<div class="empty"><${Icon} name="chart" /><div>${t('Loading analytics…')}</div></div>`;

  return html`<div class="stack" style="gap:16px">
    <div class="row" style="justify-content:space-between;align-items:flex-end">
      <div><h1 class="page-title" style="margin:0">${t('Analytics')}</h1>
        <p class="hint" style="margin:2px 0 0">${t('Your ads at a glance.')}</p></div>
    </div>

    <${Hero} d=${data.today} />
    <${Move} m=${data.insight} />

    <div class="seg">
      <button class=${tab === 'overview' ? 'on' : ''} onClick=${() => setTab('overview')}>${t('Overview')}</button>
      <button class=${tab === 'campaigns' ? 'on' : ''} onClick=${() => setTab('campaigns')}>${t('Campaigns')}</button>
    </div>

    ${tab === 'overview' ? html`<${Channels} rows=${data.channels} />` : html`<${Campaigns} rows=${data.campaigns} />`}

    ${data.sample && html`<p class="hint" style="text-align:center;font-size:var(--fs-xs)">${t('Sample data from the marketing site — live ad-platform sync is being connected.')}</p>`}
  </div>`;
}
