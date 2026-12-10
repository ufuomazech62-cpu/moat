// Root Mini Browser panel. One browser keyed by sessionId 'main'.
import { html, useEffect, useMemo, useRef, useState } from '../../vendor/preact-htm.js';
import { Icon } from '../lib/icons.js';
import { Confirm } from '../components/ui.js';
import { api } from '../api.js';
import { toast, useStore } from '../store.js';
import { sendBrowser, sendLive } from './socket.js';
import { getBrowser, setBrowser, useBrowser, MAIN_SESSION } from './state.js';
import {
  bt, errorText, ownerName, downloadName, isDangerousDownload,
  canOpenDownload, stripFormatControls,
} from './util.js';
import { TabStrip } from './TabStrip.js';
import { Toolbar } from './Toolbar.js';
import { LiveView } from './LiveView.js';
import { StatusPanel, StartPage } from './StatusPanel.js';
import { ResumeView } from './ResumeView.js';
import { PasswordsModal } from './PasswordsModal.js';

const RESIZE_DEBOUNCE_MS = 150;
const MIN_STAGE_PX = 50;

/** The session whose run drives a tab: its owner, or a sub-agent's parent. */
function driverSession(tab) {
  if (!tab || tab.ownerKind === 'user') return null;
  if (tab.ownerKind === 'subagent') return tab.parentOwner;
  return tab.owner;
}

/** Preact port of SessionBrowserPanel.tsx. */
export function BrowserPanel({ sessionId = MAIN_SESSION } = {}) {
  const connected = useStore((s) => s.online);
  const view = useBrowser((s) => s.views[sessionId] || null);
  const tabs = useBrowser((s) => s.tabs || []);
  const lastFrame = useBrowser((s) => s.lastFrame);
  const events = useBrowser((s) => s.events || []);
  const install = useBrowser((s) => s.install || { lines: [], doneSeq: 0 });
  const activity = useBrowser((s) => s.activity || {});

  const known = !!view;
  const status = (view && view.status) || 'stopped';
  const error = view ? view.error || null : null;
  const follow = view ? view.follow !== false : true;
  const adblock = view ? (view.adblock === undefined ? null : view.adblock) : null;
  const settings = (view && view.settings) || { humanlike: true, showCursor: true };
  const viewport = (view && view.viewport) || null;
  const navResult = (view && view.navResult) || getBrowser().navResult || null;

  const viewedTabId = view && view.viewedTabId ? view.viewedTabId : null;
  const viewedTab = tabs.find((t) => t.id === viewedTabId) || null;

  // The run driving the viewed tab. Moat 2 has one agent; activity is the
  // closest equivalent of the original session run state.
  const driver = driverSession(viewedTab);
  const sessions = Array.isArray(activity.sessions) ? activity.sessions : [];
  const driverActivity = sessions.find((s) => s.sessionId === driver);
  const driverRunState = !driver ? 'idle'
    : (driverActivity && driverActivity.status === 'stopping') ? 'stopping'
      : driverActivity && (driverActivity.status === 'starting' || driverActivity.status === 'ready') ? 'working'
        : 'idle';
  const driverActive = !!(viewedTab && viewedTab.busy) || driverRunState !== 'idle';
  const stopTarget = driver && driverActive ? { sessionId: driver, runState: driverRunState } : null;
  const agentBusy = !!(viewedTab && viewedTab.busy) || driverActive ||
    sessions.some((s) => s.browsing);

  const stageAreaRef = useRef(null);
  const liveViewRef = useRef(null);
  const toolbarRef = useRef(null);
  const tabsRef = useRef(tabs);
  const followRef = useRef(follow);
  const viewedTabRef = useRef(viewedTab);
  tabsRef.current = tabs;
  followRef.current = follow;
  viewedTabRef.current = viewedTab;

  // ── Viewer subscription and viewport sizing ─────────────────────────
  const lastSentRef = useRef('');

  const pushSize = (force) => {
    const el = stageAreaRef.current;
    if (!el) return false;
    const width = Math.round(el.clientWidth);
    const height = Math.round(el.clientHeight);
    if (width < MIN_STAGE_PX || height < MIN_STAGE_PX) return false;
    const key = `${width}x${height}`;
    if (!force && key === lastSentRef.current) return false;
    if (sendLive('mini_browser_resize', { sessionId, width, height })) {
      lastSentRef.current = key;
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (!connected) return;
    let subscribed = false;
    const subscribe = () => {
      if (subscribed || document.visibilityState === 'hidden') return;
      pushSize(true);
      if (!sendLive('mini_browser_subscribe', { sessionId })) return;
      subscribed = true;
    };
    const unsubscribe = () => {
      if (!subscribed) return;
      subscribed = false;
      sendLive('mini_browser_unsubscribe', { sessionId });
    };
    const onVisibility = () => (document.visibilityState === 'hidden' ? unsubscribe() : subscribe());
    subscribe();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      unsubscribe();
    };
  }, [connected, sessionId]);

  useEffect(() => {
    const el = stageAreaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let timer = 0;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => pushSize(false), RESIZE_DEBOUNCE_MS);
    });
    observer.observe(el);
    const onFocus = () => {
      if (viewport && viewport.width === Math.round(el.clientWidth) && viewport.height === Math.round(el.clientHeight)) return;
      pushSize(true);
    };
    window.addEventListener('focus', onFocus);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [viewport]);

  // ── Browser actions ──────────────────────────────────────────────────
  const navigate = (text, target) => {
    const tab = target.tabId ? tabsRef.current.find((t) => t.id === target.tabId) : undefined;
    const claimedMeanwhile = !!tab && tab.owner !== null && tab.owner !== target.owner;
    if (tab && !claimedMeanwhile) {
      if (tab.id !== (viewedTabRef.current && viewedTabRef.current.id)) {
        sendBrowser('mini_browser_tab', { sessionId, action: 'switch', tabId: tab.id });
      }
      sendBrowser('mini_browser_navigate', { sessionId, tabId: tab.id, url: text });
    } else if (!target.tabId && tabsRef.current.length === 0) {
      sendBrowser('mini_browser_navigate', { sessionId, url: text });
    } else {
      sendBrowser('mini_browser_tab', { sessionId, action: 'new', url: text });
    }
  };

  const history = (action) => {
    sendBrowser('mini_browser_history',
      viewedTabId ? { sessionId, tabId: viewedTabId, action } : { sessionId, action });
  };

  const newTab = () => sendBrowser('mini_browser_tab', { sessionId, action: 'new' });
  const switchTab = (tabId) => sendBrowser('mini_browser_tab', { sessionId, action: 'switch', tabId });
  const closeTabNow = (tabId) => sendBrowser('mini_browser_tab', { sessionId, action: 'close', tabId });
  const requestCloseTab = (tab) => {
    if (tab.busy && tab.ownerKind !== 'user' && !tab.userControl) setConfirmCloseTab(tab);
    else closeTabNow(tab.id);
  };

  const setFollow = (next) => sendBrowser('mini_browser_view', { sessionId, follow: next });

  // Deliberate input stops following; hovering does not.
  const stopFollowing = () => {
    if (!followRef.current) return;
    followRef.current = false;
    sendLive('mini_browser_view', { sessionId, follow: false });
  };

  const setAdblock = (enabled) => sendBrowser('mini_browser_adblock', { enabled });

  const setControl = (take) => {
    if (!viewedTabId) return;
    if (take) stopFollowing();
    sendBrowser('mini_browser_control', { sessionId, tabId: viewedTabId, take });
  };

  const start = () => sendBrowser('mini_browser_start', { sessionId });
  const installBrowser = () => sendBrowser('mini_browser_install');
  const shutdown = () => sendBrowser('mini_browser_shutdown', { sessionId });
  const requestShutdown = () => {
    if (agentBusy) setConfirmShutdown(true);
    else shutdown();
  };

  const stopAgent = () => {
    if (!stopTarget || stopTarget.runState === 'stopping') return;
    // Moat 2 has one agent; stopping it is a REST action, not a browser action.
    api.post('/api/agent/stop', { sessionId: stopTarget.sessionId })
      .catch((e) => toast({ title: bt('Stop agent'), body: e.message }));
  };

  const focusAddress = () => { if (toolbarRef.current) toolbarRef.current.focusAddress(); };
  const focusPage = () => { if (liveViewRef.current) liveViewRef.current.focus(); };

  const dismissNavError = () => {
    const s = getBrowser();
    setBrowser({
      navResult: null,
      views: {
        ...s.views,
        [sessionId]: { ...(s.views[sessionId] || {}), navResult: null },
      },
    });
  };

  const [confirmCloseTab, setConfirmCloseTab] = useState(null);
  const [confirmShutdown, setConfirmShutdown] = useState(false);
  const [passwordsOpen, setPasswordsOpen] = useState(false);

  const onExample = (prompt) => {
    window.dispatchEvent(new CustomEvent('moat:compose', { detail: prompt }));
  };

  // ── Notices from the browser ──────────────────────────────────────────
  const announceDownload = (event) => {
    const path = event.path;
    if (!path) { toast({ title: bt('A file was downloaded'), ms: 3500 }); return; }
    const name = downloadName(path);
    const showInFolder = { label: bt('Show in folder'), onClick: () => toast({ title: path, ms: 3000 }) };
    if (isDangerousDownload(name, event.dangerous)) {
      toast({
        title: bt('Downloaded {{name}}', { name }),
        body: bt('This type of file can run programs on your computer. Open it only if you trust where it came from.'),
        ms: 7000,
      });
      return;
    }
    toast({
      title: bt('Downloaded {{name}}', { name }),
      body: bt('Show in folder'),
      ms: 4500,
    });
  };

  const announce = (event) => {
    const onViewedTab = !event.tabId || event.tabId === (viewedTabRef.current && viewedTabRef.current.id);
    const kind = event.kind;
    const detail = stripFormatControls(event.message || '').trim();
    if (kind === 'download') { announceDownload(event); return; }
    if (kind === 'crash') { toast({ title: bt('A tab crashed. It reloads the next time it\'s used.') }); return; }
    if (kind === 'blocked') {
      toast({ title: bt("The Mini Browser blocked a page it doesn't open"), body: detail });
      return;
    }
    if (kind === 'dialog') {
      if (onViewedTab) toast({ title: bt('The page showed a dialog, which was answered automatically'), body: detail });
      return;
    }
    if (kind === 'popup') { if (onViewedTab) toast({ title: bt('The page opened a new tab') }); return; }
    if (kind === 'notice') { toast({ title: bt('Notice from the Mini Browser'), body: detail }); return; }
    if (event.code) {
      const text = errorText({ code: event.code, title: event.title || '', message: event.message || '' });
      toast({ title: [text.title, text.detail || text.message].filter(Boolean).join(' — ') });
    } else if (detail) {
      toast({
        title: bt(kind === 'error' ? 'The Mini Browser ran into a problem' : 'Notice from the Mini Browser'),
        body: detail,
      });
    }
  };

  const announcedSeqRef = useRef(null);
  useEffect(() => {
    const newest = events.length ? events[events.length - 1].seq : 0;
    const since = announcedSeqRef.current;
    announcedSeqRef.current = newest;
    if (since === null) return;
    for (const event of events) {
      if (event.seq > since && (!event.sessionId || event.sessionId === sessionId)) announce(event);
    }
  }, [events, sessionId]);

  const installDoneRef = useRef(install.doneSeq);
  useEffect(() => {
    if (install.doneSeq === installDoneRef.current) return;
    installDoneRef.current = install.doneSeq;
    if (install.ok) toast({ title: bt('Browser installed'), ms: 3000 });
  }, [install.doneSeq, install.ok]);

  // ── Derived view state ────────────────────────────────────────────────
  const panelState = !known ? 'connecting' : status === 'ready' ? null : status;
  const resumeMode = !lastFrame ? null
    : panelState === 'connecting' || panelState === 'starting' ? 'resuming'
      : panelState === 'stopped' ? 'paused' : null;
  const blankTab = panelState === null && viewedTab && viewedTab.ownerKind === 'user' &&
    viewedTab.url === 'about:blank' && !viewedTab.canGoBack && !viewedTab.loading && !viewedTab.crashed;
  const browserOpen = known && status !== 'stopped' && status !== 'installing';
  const navError = navResult && !navResult.ok ? navResult.error : null;
  const tabIdsKey = useMemo(() => tabs.map((t) => t.id).join('\n'), [tabs]);

  return html`<div class="mb-panel">
    <${TabStrip} sessionId=${sessionId} tabs=${tabs} viewedTabId=${viewedTabId}
      onSwitch=${switchTab} onClose=${requestCloseTab} onNew=${newTab} />
    <${Toolbar} toolbarRef=${toolbarRef} tab=${viewedTab} follow=${follow} adblock=${adblock}
      browserOpen=${browserOpen} navError=${navError} stopTarget=${stopTarget}
      onNavigate=${navigate} onHistory=${history} onFollow=${setFollow} onAdblock=${setAdblock}
      onOpenPasswords=${() => setPasswordsOpen(true)} onCloseBrowser=${requestShutdown}
      onStopAgent=${stopAgent} onDismissNavError=${dismissNavError} onSubmitted=${focusPage} />

    <div ref=${stageAreaRef} class="mb-stage-area">
      <${LiveView} viewRef=${liveViewRef} sessionId=${sessionId} active=${panelState === null}
        tab=${viewedTab} tabIdsKey=${tabIdsKey} connected=${connected}
        showCursor=${settings.showCursor !== false}
        ownerName=${viewedTab ? ownerName(viewedTab, sessionId) : ''}
        onFocusAddress=${focusAddress} onHistory=${history} onControl=${setControl}
        onNewTab=${newTab} onUserInput=${stopFollowing} />

      ${panelState !== null && (lastFrame && resumeMode
        ? html`<${ResumeView} frame=${lastFrame} mode=${resumeMode} onResume=${start} sessionId=${sessionId} />`
        : html`<${StatusPanel} state=${panelState} error=${error}
            installLines=${install.lines || []} onStart=${start} onInstall=${installBrowser}
            onOpenSite=${focusAddress} onExample=${onExample} />`)}
      ${blankTab && html`<${StartPage} onOpenSite=${focusAddress} onExample=${onExample} />`}
      ${viewedTab && viewedTab.loading && panelState === null && html`<div class="mb-loading-bar" aria-hidden="true"></div>`}
      ${!connected && html`<div class="mb-disconnected" role="status">
        <${Icon} name="plug" />
        <strong>${bt('Reconnecting…')}</strong>
        <span>${bt('The live view resumes as soon as Moat is back.')}</span>
      </div>`}
    </div>

    ${passwordsOpen && html`<${PasswordsModal} isOpen=${true} onClose=${() => setPasswordsOpen(false)} />`}

    ${confirmCloseTab && html`<${Confirm} title=${bt('Close this tab?')}
      body=${bt('{{owner}} is working in this tab. Closing it stops what the agent is doing here.', {
        owner: ownerName(confirmCloseTab, sessionId),
      })}
      confirm=${bt('Close tab')} danger=${true}
      onYes=${() => closeTabNow(confirmCloseTab.id)}
      onClose=${() => setConfirmCloseTab(null)} />`}

    ${confirmShutdown && html`<${Confirm} title=${bt('Close the browser?')}
      body=${bt('An agent is still browsing. Closing the browser closes every tab, but an agent that is still working may open it again. To stop the agent, press Stop.')}
      confirm=${bt('Close browser')} danger=${true}
      onYes=${shutdown} onClose=${() => setConfirmShutdown(false)} />`}
  </div>`;
}

export default BrowserPanel;
