// Browser toolbar: history, address bar, follow/ad-block/passwords toggles,
// overflow menu, stop-agent button and the navigation error banner.
import { html, useEffect, useRef, useState } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { toast } from '../store.js';
import { bt, copyText, errorText, isBlankUrl, isWebUrl } from './util.js';

const ADBLOCK_PENDING_MS = 8000;

function menuEntries(menu) {
  if (!menu) return [];
  return Array.from(menu.querySelectorAll('[role^="menuitem"]:not(:disabled)'))
    .filter((item) => item.offsetParent !== null);
}

/** Port of Toolbar.tsx (forwardRef handle exposed via props.toolbarRef). */
export function Toolbar(props) {
  const {
    tab, follow, adblock, browserOpen, navError, stopTarget,
    onNavigate, onHistory, onFollow, onAdblock, onOpenPasswords,
    onCloseBrowser, onStopAgent, onDismissNavError, onSubmitted,
  } = props;

  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const editTargetRef = useRef({ tabId: null, owner: null, url: '' });
  const selectOnMouseUpRef = useRef(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [adblockPending, setAdblockPending] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const url = tab ? tab.url || '' : '';
  const shownUrl = isBlankUrl(url) ? '' : url;
  const value = editing ? text : shownUrl;

  const focusAddress = () => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    input.select();
  };

  useEffect(() => {
    if (props.toolbarRef) props.toolbarRef.current = { focusAddress };
    return () => { if (props.toolbarRef) props.toolbarRef.current = null; };
  });

  const onAddressFocus = (e) => {
    editTargetRef.current = { tabId: tab ? tab.id : null, owner: tab ? tab.owner : null, url: shownUrl };
    setText(shownUrl);
    setEditing(true);
    selectOnMouseUpRef.current = true;
    e.currentTarget.select();
  };

  const onAddressMouseUp = (e) => {
    if (!selectOnMouseUpRef.current) return;
    selectOnMouseUpRef.current = false;
    if (e.currentTarget.selectionStart === e.currentTarget.selectionEnd) e.preventDefault();
  };

  const onAddressKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    const original = editTargetRef.current.url;
    if (text !== original) {
      setText(original);
      requestAnimationFrame(() => inputRef.current && inputRef.current.select());
    } else {
      e.currentTarget.blur();
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const target = text.trim();
    if (!target) return;
    const { tabId, owner } = editTargetRef.current;
    onNavigate(target, { tabId, owner });
    setEditing(false);
    if (inputRef.current) inputRef.current.blur();
    if (onSubmitted) onSubmitted();
  };

  // Ad-block changes stay "pending" until the state broadcast confirms them.
  useEffect(() => {
    if (adblockPending === null) return;
    if (adblock === adblockPending) { setAdblockPending(null); return; }
    const timer = setTimeout(() => setAdblockPending(null), ADBLOCK_PENDING_MS);
    return () => clearTimeout(timer);
  }, [adblock, adblockPending]);

  const toggleAdblock = () => {
    if (adblock === null || adblockPending !== null) return;
    setAdblockPending(!adblock);
    onAdblock(!adblock);
  };

  const adblockShown = adblockPending !== null ? adblockPending : adblock;
  const adblockLabel = adblock === null ? bt('Checking the ad blocker…')
    : adblockPending !== null ? bt('Updating the ad blocker…')
      : adblock ? bt('Ad blocker is on. Click to turn it off.') : bt('Ad blocker is off. Click to turn it on.');

  const closeMenu = (returnFocus) => {
    setMenuOpen(false);
    if (returnFocus && menuButtonRef.current) menuButtonRef.current.focus();
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e) => {
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      if (menuButtonRef.current && menuButtonRef.current.contains(e.target)) return;
      setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    const first = menuEntries(menuRef.current)[0];
    if (first) first.focus();
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [menuOpen]);

  const onMenuKeyDown = (e) => {
    const items = menuEntries(menuRef.current);
    const index = items.indexOf(document.activeElement);
    if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      closeMenu(e.key === 'Escape');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (items.length) items[(index + 1) % items.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (items.length) items[(index - 1 + items.length) % items.length].focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (items.length) items[0].focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      if (items.length) items[items.length - 1].focus();
    }
  };

  const webUrl = isWebUrl(url) ? url : '';
  const copyLink = async () => {
    if (!webUrl) return;
    const ok = await copyText(webUrl);
    toast(ok ? { title: bt('Link copied'), ms: 1800 } : { title: bt("Couldn't copy to the clipboard") });
  };
  const openExternal = () => {
    if (webUrl) window.open(webUrl, '_blank', 'noopener,noreferrer');
  };

  const menuItems = [
    {
      id: 'forward', label: bt('Forward'), icon: 'right',
      onSelect: () => onHistory('forward'), disabled: !(tab && tab.canGoForward), collapsed: 'narrowest',
    },
    {
      id: 'follow', label: bt('Follow the agent'), icon: 'checkCircle',
      onSelect: () => onFollow(!follow), checked: follow, collapsed: 'narrow',
    },
    {
      id: 'adblock', label: bt('Ad blocker'), icon: adblockShown === false ? 'eyeOff' : 'shield',
      onSelect: toggleAdblock, checked: !!adblockShown,
      disabled: adblock === null || adblockPending !== null, collapsed: 'narrow',
    },
    {
      id: 'passwords', label: bt('Saved passwords'), icon: 'key',
      onSelect: onOpenPasswords, collapsed: 'narrow',
    },
    {
      id: 'copy', label: bt('Copy link'), icon: 'copy',
      onSelect: () => { copyLink(); }, disabled: !webUrl,
    },
    {
      id: 'external', label: bt('Open in your browser'), icon: 'external',
      onSelect: openExternal, disabled: !webUrl,
      title: bt('Opens this page in your usual browser. Logins from the Mini Browser don\'t carry over.'),
    },
    {
      id: 'close', label: bt('Close browser'), icon: 'stop',
      onSelect: onCloseBrowser, disabled: !browserOpen, danger: true,
    },
  ];

  let securityIcon = 'globe';
  let securityLabel = '';
  if (editing) securityIcon = 'search';
  else if (/^https:\/\//i.test(url)) { securityIcon = 'lock'; securityLabel = bt('Secure connection (HTTPS)'); }
  else if (/^http:\/\//i.test(url)) { securityIcon = 'info'; securityLabel = bt('Not secure (HTTP)'); }

  const navErrorText = navError ? errorText(navError) : null;
  const stopping = !!(stopTarget && stopTarget.runState === 'stopping');

  return html`<div class="mb-toolbar-container">
    <div class="mb-toolbar" role="toolbar" aria-label=${bt('Browser controls')}>
      <div class="mb-nav-buttons">
        <button type="button" class="icon-btn" title=${bt('Back')} aria-label=${bt('Back')}
          disabled=${!(tab && tab.canGoBack)} onClick=${() => onHistory('back')}>
          <${Icon} name="left" />
        </button>
        <button type="button" class="icon-btn mb-forward-button" title=${bt('Forward')} aria-label=${bt('Forward')}
          disabled=${!(tab && tab.canGoForward)} onClick=${() => onHistory('forward')}>
          <${Icon} name="right" />
        </button>
        ${tab && tab.loading ? html`
          <button type="button" class="icon-btn" title=${bt('Stop loading')} aria-label=${bt('Stop loading')}
            onClick=${() => onHistory('stop')}>
            <${Icon} name="x" />
          </button>`
        : html`
          <button type="button" class="icon-btn" title=${bt('Reload')} aria-label=${bt('Reload')}
            disabled=${!tab} onClick=${() => onHistory('reload')}>
            <${Icon} name="refresh" />
          </button>`}
      </div>

      <form class="mb-address-form" onSubmit=${submit} role="search">
        <span class="mb-security-icon" title=${securityLabel || undefined} aria-label=${securityLabel || undefined}
          role=${securityLabel ? 'img' : undefined} aria-hidden=${securityLabel ? undefined : 'true'}>
          <${Icon} name=${securityIcon} size="sm" cls=${securityIcon === 'info' ? 'mb-insecure-icon' : ''} />
        </span>
        <input ref=${inputRef} class="mb-address" type="text" value=${value}
          onChange=${(e) => { setText(e.target.value); setEditing(true); }}
          onFocus=${onAddressFocus} onBlur=${() => setEditing(false)} onMouseUp=${onAddressMouseUp}
          onKeyDown=${onAddressKeyDown} placeholder=${bt('Search or type a web address')}
          aria-label=${bt('Address and search bar')} inputMode="url" enterKeyHint="go"
          autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck=${false}
          data-1p-ignore="" data-lpignore="true" data-form-type="other" />
      </form>

      <div class="mb-actions">
        <button type="button" class="icon-btn mb-wide-only" aria-pressed=${follow}
          aria-label=${bt('Follow the agent')}
          title=${follow ? bt('Following the agent: the view jumps to whichever tab an agent is working in') : bt('Not following: the view stays on the tab you chose')}
          onClick=${() => onFollow(!follow)}>
          <${Icon} name="checkCircle" cls=${follow ? 'mb-toggle-on' : ''} />
        </button>
        <button type="button" class=${`icon-btn mb-wide-only ${adblockPending !== null ? 'mb-pending' : ''}`}
          aria-pressed=${adblock === null ? undefined : !!adblockShown} aria-label=${bt('Ad blocker')}
          title=${adblockLabel} disabled=${adblock === null || adblockPending !== null}
          onClick=${toggleAdblock}>
          <${Icon} name=${adblockShown === false ? 'eyeOff' : 'shield'} cls=${adblockShown ? 'mb-toggle-on' : ''} />
        </button>
        <button type="button" class="icon-btn mb-wide-only" aria-label=${bt('Saved passwords')}
          title=${bt('Saved passwords')} onClick=${onOpenPasswords}>
          <${Icon} name="key" />
        </button>
        <div class="mb-menu-anchor">
          <button ref=${menuButtonRef} type="button" class="icon-btn" aria-haspopup="menu"
            aria-expanded=${menuOpen} aria-label=${bt('More')} title=${bt('More')}
            onClick=${() => setMenuOpen((open) => !open)}>
            <${Icon} name="more" />
          </button>
          ${menuOpen && html`<div ref=${menuRef} class="mb-menu" role="menu" aria-label=${bt('More')}
            onKeyDown=${onMenuKeyDown}>
            ${menuItems.map((item) => html`<button key=${item.id} type="button"
              role=${item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
              aria-checked=${item.checked}
              class=${[
                'mb-menu-item',
                item.collapsed === 'narrow' ? 'mb-narrow-only' : '',
                item.collapsed === 'narrowest' ? 'mb-narrowest-only' : '',
                item.danger ? 'mb-menu-item-danger' : '',
              ].filter(Boolean).join(' ')}
              disabled=${item.disabled} title=${item.title}
              onClick=${() => { closeMenu(true); item.onSelect(); }}>
              <span class="mb-menu-icon"><${Icon} name=${item.icon} size="sm" /></span>
              <span class="mb-menu-label">${item.label}</span>
              ${item.checked !== undefined && html`<span class="mb-menu-check" aria-hidden="true">
                ${item.checked && html`<${Icon} name="check" size="sm" />`}
              </span>`}
            </button>`)}
          </div>`}
        </div>
        ${stopTarget && html`<button type="button"
          class=${`btn sm outline mb-stop-button ${stopping ? 'mb-pending' : ''}`}
          title=${stopping ? bt('Stopping…') : bt('Stop the agent that is using this tab')}
          aria-label=${stopping ? bt('Stopping…') : bt('Stop agent')} onClick=${onStopAgent}>
          <${Icon} name="stop" size="sm" />
          <span class="mb-stop-label">${stopping ? bt('Stopping…') : bt('Stop agent')}</span>
        </button>`}
      </div>
    </div>

    ${navErrorText && html`<div class="mb-nav-error" role="alert">
      <${Icon} name="info" cls="mb-nav-error-icon" />
      <div class="mb-nav-error-text">
        <strong>${navErrorText.title}</strong>
        <span>${navErrorText.message}</span>
        ${navErrorText.detail && html`<span class="mb-nav-error-detail">${navErrorText.detail}</span>`}
      </div>
      <button type="button" class="icon-btn sm" aria-label=${bt('Dismiss')} title=${bt('Dismiss')}
        onClick=${onDismissNavError}>
        <${Icon} name="x" size="sm" />
      </button>
    </div>`}
  </div>`;
}
