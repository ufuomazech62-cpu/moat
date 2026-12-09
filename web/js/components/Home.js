import { html, useEffect, useState } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { t } from '../lib/i18n.js';
import { api } from '../api.js';
import { useStore, setUI, get } from '../store.js';
import { Orb } from './Orb.js';
import { needsCount } from '../needs.js';
import { sendMessage } from './Composer.js';
import { fmtTime } from './ui.js';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? t('Good morning') : h < 18 ? t('Good afternoon') : t('Good evening');
}

function openCompose(text) {
  setUI({ tab: 'chat', viewer: null });
  setTimeout(() => window.dispatchEvent(new CustomEvent('moat:compose', { detail: text })), 60);
}

export function HomeView() {
  const s = useStore((x) => x);
  const p = s.settings?.profile || {};
  const needs = needsCount(s);
  const [analytics, setAnalytics] = useState(null);
  useEffect(() => { api.get('/api/analytics').then(setAnalytics).catch(() => {}); }, []);

  const go = (tab) => setUI({ tab });
  const name = p.name ? ', ' + p.name.split(' ')[0] : '';

  return html`<div class="stack" style="gap:16px">
    <div class="home-hero">
      <div class="home-hero-top">
        <div>
          <div class="home-eyebrow"><${Icon} name="home" size="sm" />${t('Home')}</div>
          <div class="home-hi">${greeting()}${name}.</div>
          <div class="home-sub">${t("Here's where things stand.")}</div>
        </div>
        <${Orb} size=${54} onClick=${() => go('chat')} />
      </div>
      <button class="home-ask" onClick=${() => go('chat')}><${Icon} name="chat" size="sm" />${t('Ask Moat anything')}<${Icon} name="right" size="sm" cls="flip-rtl" /></button>
    </div>

    ${needs > 0 && html`<button class="home-need" onClick=${() => go('tasks')}>
      <span class="an-spark"><${Icon} name="bell" size="sm" /></span>
      <div class="grow"><b>${needs} ${t('need your attention')}</b><div class="hint">${t('Open tasks to review')}</div></div>
      <${Icon} name="right" size="sm" />
    </button>`}

    <div class="home-grid">
      <button class="home-tile" onClick=${() => go('analytics')}>
        <span class="home-tile-ic an"><${Icon} name="chart" /></span>
        <b>${t('Analytics')}</b>
        <div class="hint">${analytics ? `${'$' + Math.round(analytics.today.spend).toLocaleString('en-US')} ${t('spent today')}` : t('Ads at a glance')}</div>
      </button>
      <button class="home-tile" onClick=${() => go('integrations')}>
        <span class="home-tile-ic vio"><${Icon} name="grid" /></span>
        <b>${t('Integrations')}</b>
        <div class="hint">${t('Connect ads & socials')}</div>
      </button>
      <button class="home-tile" onClick=${() => go('tasks')}>
        <span class="home-tile-ic am"><${Icon} name="tasks" /></span>
        <b>${t('Tasks')}</b>
        <div class="hint">${s.tasks.length} ${t('total')}</div>
      </button>
      <button class="home-tile" onClick=${() => go('chat')}>
        <span class="home-tile-ic bl"><${Icon} name="sparkle" /></span>
        <b>${t('Make')}</b>
        <div class="hint">${t('Draft, research, build')}</div>
      </button>
    </div>

    ${s.topics.length > 0 && html`<section>
      <h2 class="int-head"><${Icon} name="grid" size="sm" />${t('Recent topics')}</h2>
      <div class="int-card">${s.topics.slice(-4).reverse().map((tp) => html`<button class="conn-row" key=${tp.id} onClick=${() => { setUI({ tab: 'chat', topicFilter: tp.id }); }}>
        <div class="conn-mark"><${Icon} name="chat" size="sm" /></div>
        <div class="grow"><div class="conn-name">${tp.title}</div><div class="conn-desc">${tp.status === 'needs_you' ? t('Needs you') : tp.status === 'done' ? t('Done') : t('In progress')}</div></div>
        <${Icon} name="right" size="sm" />
      </button>`)}</div>
    </section>`}

    <p class="hint" style="text-align:center">${t('Moat works in the background and brings you what matters.')}</p>
  </div>`;
}
