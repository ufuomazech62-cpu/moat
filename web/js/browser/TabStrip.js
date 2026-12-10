// Chrome-style tab strip: the browser's own icons, marks and keyboard
// behavior, with the shared ChromeTabs look inlined as plain CSS classes.
import { html, useEffect, useRef, useState } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { bt, useTabLabels, ownerName as ownerNameOf, tabTitle as tabTitleOf } from './util.js';

const MIDDLE_BUTTON = 1;

function SiteIcon({ src }) {
  const [failed, setFailed] = useState(null);
  if (!src || failed === src) return html`<${Icon} name="globe" size="sm" />`;
  return html`<img class="mb-favicon" src=${src} alt="" draggable="false" onError=${() => setFailed(src)} />`;
}

/** Port of TabStrip.tsx + ChromeTabs.tsx. */
export function TabStrip({ sessionId = 'main', tabs = [], viewedTabId, onSwitch, onClose, onNew }) {
  const listRef = useRef(null);
  const labels = useTabLabels(sessionId);

  // Keep the selected tab in view without scrolling the panels around it.
  useEffect(() => {
    const list = listRef.current;
    if (!viewedTabId || !list) return;
    const el = Array.from(list.querySelectorAll('[data-mb-tab-id]'))
      .find((node) => node.getAttribute('data-mb-tab-id') === viewedTabId);
    if (!el) return;
    const listBox = list.getBoundingClientRect();
    const tabBox = el.getBoundingClientRect();
    if (tabBox.left < listBox.left) list.scrollLeft -= listBox.left - tabBox.left;
    else if (tabBox.right > listBox.right) list.scrollLeft += tabBox.right - listBox.right;
  }, [viewedTabId, tabs]);

  const onListKeyDown = (e) => {
    const buttons = Array.from(listRef.current ? listRef.current.querySelectorAll('[role="tab"]') : []);
    const index = buttons.indexOf(document.activeElement);
    if (index === -1) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (index + 1) % buttons.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = buttons.length - 1;
    else if (e.key === 'Delete') {
      e.preventDefault();
      const tab = tabs[index];
      if (tab && onClose) onClose(tab);
      return;
    }
    if (next === -1) return;
    e.preventDefault();
    buttons[next].focus();
  };

  const items = tabs.map((tab) => {
    const title = labels.tabTitle(tab);
    const owner = labels.ownerName(tab);
    const userHolds = !!tab.userControl && tab.ownerKind !== 'user';
    const agentWorking = !!tab.busy && tab.ownerKind !== 'user' && !userHolds;
    let icon;
    let state = '';
    if (tab.crashed) {
      icon = html`<${Icon} name="info" size="sm" cls="mb-crashed-icon" />`;
      state = bt('This tab crashed');
    } else if (userHolds) {
      icon = html`<${Icon} name="hand" size="sm" />`;
      state = bt('Agent paused — you have control of this tab');
    } else if (tab.loading || agentWorking) {
      icon = html`<${Icon} name="refresh" size="sm" cls=${`mb-spin ${agentWorking ? 'mb-busy-icon' : ''}`} />`;
      state = agentWorking ? bt('An agent is working in this tab') : bt('Loading');
    } else {
      icon = html`<${SiteIcon} src=${tab.favicon || null} />`;
    }
    const ownerText = bt('Used by: {{owner}}', { owner });
    return {
      id: tab.id,
      title,
      icon,
      tooltip: [title, tab.url !== 'about:blank' ? tab.url : '', ownerText, userHolds ? state : ''].filter(Boolean).join('\n'),
      description: [state, ownerText].filter(Boolean).join('. '),
      mark: tab.ownerKind !== 'user'
        ? html`<span class="mb-agent-mark" aria-hidden="true"><${Icon} name="bot" size="sm" /></span>`
        : null,
      busy: agentWorking,
      closeLabel: bt('Close tab: {{title}}', { title }),
    };
  });

  const focusableIndex = Math.max(0, tabs.findIndex((tab) => tab.id === viewedTabId));

  return html`<div class="mb-tab-strip">
    <div ref=${listRef} class="mb-tabs-list" role="tablist" aria-label=${bt('Browser tabs')} onKeyDown=${onListKeyDown}>
      ${items.map((item, index) => {
        const selected = item.id === viewedTabId;
        return html`<div key=${item.id} data-mb-tab-id=${item.id}
          class=${`mb-tab ${selected ? 'mb-tab-selected' : ''} ${item.busy ? 'mb-tab-busy' : ''}`}
          onMouseDown=${(e) => { if (e.button === MIDDLE_BUTTON) e.preventDefault(); }}
          onAuxClick=${(e) => {
            if (e.button !== MIDDLE_BUTTON) return;
            e.preventDefault();
            const tab = tabs.find((t) => t.id === item.id);
            if (tab && onClose) onClose(tab);
          }}>
          <button type="button" role="tab" aria-selected=${selected} aria-keyshortcuts="Delete"
            tabIndex=${index === focusableIndex ? 0 : -1} class="mb-tab-button"
            title=${item.tooltip}
            onClick=${() => { if (!selected && onSwitch) onSwitch(item.id); }}>
            <span class="mb-tab-icon">${item.icon}</span>
            <span class="mb-tab-title">${item.title}</span>
            ${item.description && html`<span class="sr-only">${item.description}</span>`}
            ${item.mark}
          </button>
          <button type="button" class="mb-tab-close" tabIndex=${-1}
            onClick=${() => { const tab = tabs.find((t) => t.id === item.id); if (tab && onClose) onClose(tab); }}
            aria-label=${item.closeLabel} title=${bt('Close tab')}>
            <${Icon} name="x" size="sm" />
          </button>
        </div>`;
      })}
    </div>
    <div class="mb-tab-after">
      <button type="button" class="icon-btn sm" aria-label=${bt('New tab')}
        title=${bt('New tab')} onClick=${() => onNew && onNew()}>
        <${Icon} name="plus" size="sm" />
      </button>
    </div>
  </div>`;
}
