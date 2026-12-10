// Mini Browser WebSocket protocol — ported from app/mini_browser/ws.py.
// Handles every mini_browser_* message using the app's existing /ws transport.
import { bus } from '../bus.js';
import { broadcast } from '../bus.js';
import { coreFor, allCores, activity, makeRoom } from './fleet.js';
import { runAction } from './ops.js';
import * as vault from './vault.js';
import { errorSpec } from './errors.js';
import { DEFAULT_SESSION, browserSettings } from './config.js';

function err(e) { return e?.ui || errorSpec(e?.code || 'MINI_BROWSER_NAV_FAILED', e?.message); }

export function handleBrowserMessage(ws, type, data = {}) {
  if (!type.startsWith('mini_browser_')) return false;
  const sid = data.sessionId || DEFAULT_SESSION;
  const core = coreFor(sid);
  const send = (t, d) => { try { ws.send(JSON.stringify({ type: t, data: d })); } catch {} };

  (async () => {
    try {
      switch (type) {
        case 'mini_browser_subscribe':
          await makeRoom();
          await core.start().catch(() => {});
          core.subscribe();
          send('mini_browser_state', core.statePayload());
          if (core.lastFrame) send('mini_browser_last_frame', core.lastFrame);
          broadcast('mini_browser_activity', activity());
          break;
        case 'mini_browser_unsubscribe':
          core.unsubscribe();
          broadcast('mini_browser_activity', activity());
          break;
        case 'mini_browser_activity_query':
          send('mini_browser_activity', activity());
          break;
        case 'mini_browser_start':
          await makeRoom();
          await core.start();
          send('mini_browser_state', core.statePayload());
          break;
        case 'mini_browser_shutdown':
          await core.shutdown();
          broadcast('mini_browser_activity', activity());
          break;
        case 'mini_browser_install':
          send('mini_browser_install_progress', { line: 'Browser install is managed by the server administrator.' });
          send('mini_browser_install_progress', { done: true, ok: true });
          break;
        case 'mini_browser_navigate': {
          const t = core.tabs.get(data.tabId) || core.primary;
          try {
            await core.navigate(t, data.url, 'user');
            send('mini_browser_nav_result', { sessionId: sid, ok: true });
          } catch (e) { send('mini_browser_nav_result', { sessionId: sid, ok: false, error: err(e) }); }
          break;
        }
        case 'mini_browser_history':
          await core.history(core.tabs.get(data.tabId) || core.primary, data.action);
          break;
        case 'mini_browser_tab':
          if (data.action === 'new') await core.newTab(data.url || 'about:blank', 'user');
          else if (data.action === 'switch') core.switchTab(data.tabId);
          else if (data.action === 'close') await core.closeTab(data.tabId);
          break;
        case 'mini_browser_view':
          core.view(data.follow !== false);
          break;
        case 'mini_browser_resize':
          core.setViewport(Number(data.width) || 1000, Number(data.height) || 700);
          break;
        case 'mini_browser_input':
          await core.input(data.tabId, data.event || {});
          break;
        case 'mini_browser_control':
          core.control(data.tabId, !!data.take);
          break;
        case 'mini_browser_adblock':
          for (const c of allCores()) c.setAdblock(!!data.enabled);
          break;
        case 'mini_browser_copy':
          await core.copy(data.tabId, data.requestId, !!data.cut);
          break;
        case 'mini_browser_vault_list':
          send('mini_browser_vault_list', vault.listEntries());
          break;
        case 'mini_browser_vault_add':
          try { vault.addEntry(data); send('mini_browser_vault_result', { op: 'add', ok: true }); broadcast('mini_browser_vault_changed', {}); }
          catch (e) { send('mini_browser_vault_result', { op: 'add', ok: false, error: e.message }); }
          break;
        case 'mini_browser_vault_update':
          try { vault.updateEntry(data); send('mini_browser_vault_result', { op: 'update', ok: true }); broadcast('mini_browser_vault_changed', {}); }
          catch (e) { send('mini_browser_vault_result', { op: 'update', ok: false, error: e.message }); }
          break;
        case 'mini_browser_vault_delete':
          try { vault.deleteEntry(data); send('mini_browser_vault_result', { op: 'delete', ok: true }); broadcast('mini_browser_vault_changed', {}); }
          catch (e) { send('mini_browser_vault_result', { op: 'delete', ok: false, error: e.message }); }
          break;
        case 'mini_browser_vault_reset':
          try { const r = vault.resetVault(); send('mini_browser_vault_result', { op: 'reset', ok: true, backupPath: r.backupPath }); }
          catch (e) { send('mini_browser_vault_result', { op: 'reset', ok: false, error: e.message }); }
          break;
        case 'mini_browser_vault_reveal':
          try { send('mini_browser_vault_value', vault.requestReveal(data.id)); }
          catch (e) { send('mini_browser_vault_result', { op: 'reveal', ok: false, error: e.message }); }
          break;
        default: return false;
      }
    } catch (e) {
      send('mini_browser_event', { sessionId: sid, kind: 'error', level: 'error', message: e.message || 'Browser error' });
    }
  })();
  return true;
}

export function startBrowserSystem() {
  bus.on('client', (evt) => {}); // frames/state already broadcast directly
}
