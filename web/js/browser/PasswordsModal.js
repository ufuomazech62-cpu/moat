// Saved credentials manager: list, filters, add/edit form and one-time
// reveal dialog. Uses the Moat 2 Sheet/Confirm components.
import { html, useEffect, useMemo, useRef, useState } from '../../vendor/preact-htm.js';
import { Sheet, Confirm } from '../components/ui.js';
import { Icon } from '../lib/icons.js';
import { toast } from '../store.js';
import { browserBus, sendBrowser } from './socket.js';
import { useBrowser } from './state.js';
import {
  bt, errorText, KINDS, GROUPS,
  kindOf, groupOf, siteHost, validateSite,
  USERNAME_MAX, PASSWORD_MAX, LABEL_MAX, NOTE_MAX,
  validateVaultForm,
} from './util.js';

const RESULT_TIMEOUT_MS = 15000;
const KIND_LABELS = {
  login: 'Logins',
  api_key: 'API keys',
  secure_note: 'Secure notes',
};
const GROUP_LABELS = { work: 'Work', personal: 'Personal', other: 'Other' };

function toDate(value) {
  if (value === null || value === undefined || value === '') return null;
  const date = typeof value === 'number' ? new Date(value < 1e12 ? value * 1000 : value) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(date) {
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

const titleOf = (entry) => entry.label || entry.site;
const fieldError = (message) => message && html`<span class="mb-vault-field-error">${message}</span>`;

/** Port of PasswordsModal.tsx (PasswordsPanel) and CredentialValueModal.tsx. */
export function PasswordsModal({ isOpen = true, onClose }) {
  const vault = useBrowser((s) => s.vault);
  const result = useBrowser((s) => s.vaultResult);
  const idPrefix = useRef(`mb-vault-${Math.random().toString(36).slice(2, 8)}`);

  const [retrying, setRetrying] = useState(false);
  const [mode, setMode] = useState(null);
  const [site, setSite] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [label, setLabel] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState(null);
  const [pending, setPending] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [filter, setFilter] = useState('');
  const [kindFilter, setKindFilter] = useState('all');
  const [groupFilter, setGroupFilter] = useState('all');
  const [kind, setKind] = useState('login');
  const [group, setGroup] = useState('other');
  const [viewEntry, setViewEntry] = useState(null);
  const siteRef = useRef(null);
  const seenResultSeqRef = useRef(result ? result.seq : 0);

  const entries = vault && Array.isArray(vault.entries) ? vault.entries : [];
  const status = vault ? vault.status : null;
  const listError = vault ? vault.error : null;
  const loaded = !!(vault && vault.loaded);

  // Every opening refreshes the vault; it may have recovered or changed.
  useEffect(() => {
    if (isOpen) sendBrowser('mini_browser_vault_list');
  }, [isOpen]);

  const resetForm = () => {
    setMode(null);
    setSite(''); setUsername(''); setPassword(''); setLabel('');
    setShowPassword(false); setSubmitted(false); setFormError(null);
  };

  // Closing clears every field, the password above all.
  useEffect(() => {
    if (isOpen) return;
    resetForm();
    setPending(null);
    setConfirmDelete(null);
    setConfirmReset(false);
    setFilter('');
  }, [isOpen]);

  const retryList = () => {
    setRetrying(true);
    sendBrowser('mini_browser_vault_list');
  };

  useEffect(() => { setRetrying(false); }, [status, listError]);
  useEffect(() => {
    if (!retrying) return;
    const timer = setTimeout(() => setRetrying(false), RESULT_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [retrying]);

  useEffect(() => {
    if (!mode) return;
    const opener = document.activeElement;
    if (siteRef.current) siteRef.current.focus();
    return () => { if (opener && opener.focus) opener.focus({ preventScroll: true }); };
  }, [mode, kind]);

  useEffect(() => { setViewEntry(null); }, [filter, kindFilter, groupFilter, isOpen]);

  // Results of our writes.
  useEffect(() => {
    if (!result || result.seq === seenResultSeqRef.current) return;
    seenResultSeqRef.current = result.seq;
    if (!pending) return;
    const { op, entryId } = pending;
    setPending(null);
    if (!result.ok) {
      const text = result.error ? errorText(result.error) : null;
      setFormError(text ? [text.message || text.title, text.detail].filter(Boolean).join(' — ') : bt('Something went wrong. Try again.'));
      return;
    }
    sendBrowser('mini_browser_vault_list');
    if (op === 'add' || op === 'update') {
      resetForm();
      if (op === 'add') { setFilter(''); setKindFilter('all'); setGroupFilter('all'); }
      toast({ title: op === 'add' ? bt('Credential saved') : bt('Credential updated'), ms: 2000 });
    } else if (op === 'delete') {
      if (mode && mode.kind === 'edit' && mode.entry.id === entryId) resetForm();
      toast({ title: bt('Credential deleted'), ms: 2000 });
    } else {
      toast({ title: bt('Password vault reset'), ms: 2000 });
    }
  }, [result, pending, mode]);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      setPending(null);
      setFormError(bt("Moat didn't answer in time. Check the list and try again."));
      sendBrowser('mini_browser_vault_list');
    }, RESULT_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [pending]);

  const sendVault = (type, data, pendingOp) => {
    setFormError(null);
    setPending(pendingOp);
    sendBrowser(type, data);
  };

  const editing = !!(mode && mode.kind === 'edit');
  const validation = validateVaultForm({ kind, editing, site, username, password, label });
  const {
    isLogin, isNote, secretMax, siteMessage,
    usernameProblem, passwordProblem, labelProblem, invalid,
  } = validation;

  const secretPlaceholder = editing ? bt('Leave blank to keep the saved value')
    : bt(isNote ? 'Write anything you want to keep private'
      : isLogin ? 'Enter the password' : 'Paste the API key');

  const replaces = useMemo(() => {
    if (!isLogin || editing || !site.trim() || !username.trim()) return null;
    const host = siteHost(site);
    const user = username.trim().toLowerCase();
    return entries.find((entry) => kindOf(entry) === 'login' && siteHost(entry.site) === host &&
      (entry.username || '').toLowerCase() === user) || null;
  }, [isLogin, editing, entries, site, username]);

  const unreadable = !!(status && status.unreadable);
  const unavailable = loaded && !unreadable && (!!listError || (status !== null && !status.ok));
  const locked = unreadable || unavailable;
  const busy = pending !== null;

  const listErrorText = (error) => {
    const text = errorText(error);
    return [text.message || text.title, text.detail].filter(Boolean).join(' — ');
  };

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (invalid || busy || locked) return;
    if (mode && mode.kind === 'edit') {
      const data = {
        id: mode.entry.id,
        site: isNote ? '' : site.trim(),
        username: isLogin ? username.trim() : '',
        label: label.trim(),
        kind, group,
      };
      if (password) data.password = password;
      sendVault('mini_browser_vault_update', data, { op: 'update' });
    } else {
      sendVault('mini_browser_vault_add', {
        site: isNote ? '' : site.trim(),
        username: isLogin ? username.trim() : '',
        password, label: label.trim(), kind, group,
      }, { op: 'add' });
    }
  };

  const startEdit = (entry) => {
    setKind(kindOf(entry));
    setGroup(groupOf(entry));
    setViewEntry(null);
    setMode({ kind: 'edit', entry });
    setSite(entry.site || '');
    setUsername(entry.username || '');
    setLabel(entry.label || '');
    setPassword('');
    setShowPassword(false);
    setSubmitted(false);
    setFormError(null);
  };

  const startAdd = () => {
    resetForm();
    setKind(kindFilter === 'all' ? 'login' : kindFilter);
    setGroup(groupFilter === 'all' ? 'other' : groupFilter);
    setMode({ kind: 'add' });
  };

  const doDelete = () => {
    const entry = confirmDelete;
    setConfirmDelete(null);
    if (!entry) return;
    sendVault('mini_browser_vault_delete', { id: entry.id }, { op: 'delete', entryId: entry.id });
  };

  const doReset = () => {
    setConfirmReset(false);
    sendVault('mini_browser_vault_reset', {}, { op: 'reset' });
  };

  const needle = filter.trim().toLowerCase();
  const visible = entries.filter((entry) =>
    (kindFilter === 'all' || kindOf(entry) === kindFilter) &&
    (groupFilter === 'all' || groupOf(entry) === groupFilter) &&
    (!needle || [entry.site, entry.username, entry.label,
      bt(KIND_LABELS[kindOf(entry)] || kindOf(entry)),
      bt(GROUP_LABELS[groupOf(entry)] || groupOf(entry)),
    ].some((value) => String(value || '').toLowerCase().includes(needle))),
  ).sort((a, b) => titleOf(a).localeCompare(titleOf(b)));

  const lastUsed = (entry) => {
    const date = toDate(entry.lastUsedAt);
    return date ? bt('Last used {{date}}', { date: formatDate(date) }) : bt('Not used yet');
  };
  const detailOf = (entry) => {
    const entryKind = kindOf(entry);
    if (entryKind !== 'login') return entry.site || bt(KIND_LABELS[entryKind] || entryKind);
    return [entry.label ? entry.site : '', entry.username, lastUsed(entry)].filter(Boolean).join(' · ');
  };

  const kindIcon = (entryKind) => entryKind === 'login' ? 'globe' : entryKind === 'api_key' ? 'code' : 'doc';
  const dirty = !!(site || username || password || label);
  const showErrors = submitted;
  const fid = (name) => `${idPrefix.current}-${name}`;

  const content = html`<div class="mb-vault-body">
    <p class="mb-vault-intro">${bt('Your logins, API keys and private notes, in one place.')}</p>
    ${status && status.ok && !locked && html`<p class="mb-vault-protection">
      <${Icon} name="shield" size="sm" />
      ${bt(status.protection === 'dpapi' ? 'Encrypted with your Windows account' : 'Encrypted with a key stored on this computer')}
    </p>`}

    ${unreadable && html`<div class="mb-vault-unreadable" role="alert">
      <${Icon} name="info" />
      <div><strong>${bt("The password vault can't be read")}</strong>
        <p>${bt('Your saved logins are still there, but they can\'t be decrypted on this computer (for example, because the encryption key changed). Nothing was overwritten. Reset the vault to start over; the unreadable file is kept as a backup.')}</p>
        <button type="button" class="btn danger sm" disabled=${busy} onClick=${() => setConfirmReset(true)}>${bt('Reset vault')}</button>
      </div>
    </div>`}
    ${unavailable && html`<div class="mb-vault-unavailable" role="alert">
      <${Icon} name="info" />
      <div><strong>${bt("Saved logins can't be loaded right now")}</strong>
        <p>${bt('The password vault is busy or unavailable at the moment — for example, another program is using its file. Your saved logins aren\'t lost. Try again in a moment.')}</p>
        ${listError && html`<p class="mb-vault-unavailable-detail">${listErrorText(listError)}</p>`}
        <button type="button" class="btn outline sm" disabled=${retrying} onClick=${retryList}>${bt('Try again')}</button>
      </div>
    </div>`}

    <div class="mb-vault-toolbar">
      <label class="mb-vault-search">
        <${Icon} name="search" size="sm" />
        <input type="search" value=${filter} onInput=${(e) => setFilter(e.target.value)}
          placeholder=${bt('Search credentials')} aria-label=${bt('Search credentials')} spellCheck=${false}
          autocomplete="off" data-1p-ignore="" data-lpignore="true" data-bwignore="" data-form-type="other" />
      </label>
      <button type="button" class="btn primary" disabled=${!loaded || busy || locked} onClick=${startAdd}>
        <${Icon} name="plus" size="sm" /> ${bt('Add credential')}
      </button>
    </div>

    <div class="mb-vault-filters">
      <div class="mb-vault-categories" role="group" aria-label=${bt('Type')}>
        ${['all', ...KINDS].map((value) => html`<button key=${value} type="button"
          aria-pressed=${kindFilter === value}
          class=${`mb-vault-category ${kindFilter === value ? 'mb-vault-category-active' : ''}`}
          onClick=${() => setKindFilter(value)}>
          ${value === 'all' ? bt('All items') : bt(KIND_LABELS[value])}
          <span>${value === 'all' ? entries.length : entries.filter((e) => kindOf(e) === value).length}</span>
        </button>`)}
      </div>
      <select class="mb-vault-group-select" value=${groupFilter}
        onChange=${(e) => setGroupFilter(e.target.value)} aria-label=${bt('Group')}>
        <option value="all">${bt('All groups')}</option>
        ${GROUPS.map((value) => html`<option key=${value} value=${value}>${bt(GROUP_LABELS[value])}</option>`)}
      </select>
    </div>

    <section aria-label=${bt('Saved credentials')}>
      ${!loaded ? html`<div class="mb-vault-loading" role="status"><${Icon} name="refresh" size="sm" cls="mb-spin" />${bt('Loading credentials…')}</div>`
        : visible.length === 0 ? html`<div class="mb-vault-empty">
          <${Icon} name=${entries.length === 0 ? 'key' : 'search'} />
          <strong>${bt(entries.length === 0 ? 'Your vault starts here' : 'No matching credentials')}</strong>
          <p>${bt(entries.length === 0 ? 'Add a login, API key or secure note to keep it in one place.' : 'Try another search or change your filters.')}</p>
          ${entries.length > 0 && html`<button type="button" class="btn ghost sm"
            onClick=${() => { setFilter(''); setKindFilter('all'); setGroupFilter('all'); }}>${bt('Clear filters')}</button>`}
        </div>`
        : html`<ul class="mb-vault-list">
          ${visible.map((entry) => html`<li key=${entry.id} class="mb-vault-row">
            <span class="mb-vault-item-icon" data-kind=${kindOf(entry)}><${Icon} name=${kindIcon(kindOf(entry))} size="sm" /></span>
            <div class="mb-vault-row-main">
              <div class="mb-vault-row-header">
                <span class="mb-vault-row-title">${titleOf(entry)}</span>
                <span class="badge primary mb-vault-row-badge">${bt(GROUP_LABELS[groupOf(entry)] || groupOf(entry))}</span>
              </div>
              <span class="mb-vault-row-detail">${detailOf(entry)}</span>
            </div>
            <div class="mb-vault-row-actions">
              ${kindOf(entry) !== 'login' && html`<button type="button" class="icon-btn sm" title=${bt('View value')}
                disabled=${busy || locked} aria-label=${bt('View {{name}}', { name: titleOf(entry) })}
                onClick=${() => setViewEntry(entry)}><${Icon} name="eye" size="sm" /></button>`}
              <button type="button" class="icon-btn sm" title=${bt('Edit')} disabled=${busy || locked}
                aria-label=${bt('Edit {{name}}', { name: titleOf(entry) })} onClick=${() => startEdit(entry)}>
                <${Icon} name="edit" size="sm" />
              </button>
              <button type="button" class="icon-btn sm mb-vault-delete-button" title=${bt('Delete')}
                disabled=${busy || locked} aria-label=${bt('Delete {{name}}', { name: titleOf(entry) })}
                onClick=${() => setConfirmDelete(entry)}><${Icon} name="trash" size="sm" /></button>
            </div>
          </li>`)}
        </ul>`}
    </section>
    ${!mode && formError && html`<div class="mb-vault-error-box" role="alert">
      <${Icon} name="info" size="sm" />${formError}
    </div>`}
  </div>`;

  return html`<${Sheet} title=${html`<${Icon} name="key" size="sm" /> ${bt('Saved passwords')}`}
    onClose=${onClose} wide>
    ${content}
    <div class="mb-vault-footer"><button type="button" class="btn outline" onClick=${onClose}>${bt('Close')}</button></div>

    ${mode && html`<${Sheet} title=${bt(editing ? 'Edit credential' : 'Add credential')}
      onClose=${busy ? () => {} : resetForm}>
      <form class="mb-vault-editor-form" onSubmit=${submit} noValidate autocomplete="off">
        <div class="mb-vault-form-columns">
          <div class="mb-vault-field">
            <label for=${fid('kind')}>${bt('Type')}</label>
            <select id=${fid('kind')} value=${kind} disabled=${editing || busy}
              onChange=${(e) => { setKind(e.target.value); setPassword(''); setSite(''); setUsername(''); setShowPassword(false); setSubmitted(false); }}>
              ${KINDS.map((value) => html`<option key=${value} value=${value}>${bt(KIND_LABELS[value])}</option>`)}
            </select>
          </div>
          <div class="mb-vault-field">
            <label for=${fid('group')}>${bt('Group')}</label>
            <select id=${fid('group')} value=${group} disabled=${busy}
              onChange=${(e) => setGroup(e.target.value)}>
              ${GROUPS.map((value) => html`<option key=${value} value=${value}>${bt(GROUP_LABELS[value])}</option>`)}
            </select>
          </div>
        </div>

        <div class="mb-vault-field">
          <label for=${fid('label')}>${bt(isLogin ? 'Name (optional)' : 'Name')}</label>
          <input ref=${!isLogin ? siteRef : undefined} id=${fid('label')} value=${label}
            onInput=${(e) => setLabel(e.target.value)} disabled=${busy} maxLength=${LABEL_MAX + 1}
            placeholder=${bt(isLogin ? 'e.g. Work account' : isNote ? 'e.g. Recovery codes' : 'e.g. OpenAI API key')}
            aria-invalid=${showErrors && !!labelProblem}
            autocomplete="off" data-1p-ignore="" data-lpignore="true" data-bwignore="" data-form-type="other" />
          ${showErrors && fieldError(labelProblem)}
        </div>

        ${!isNote && html`<div class="mb-vault-field">
          <label for=${fid('site')}>${bt(isLogin ? 'Website' : 'Website (optional)')}</label>
          <input ref=${isLogin ? siteRef : undefined} id=${fid('site')} value=${site}
            onInput=${(e) => setSite(e.target.value)} disabled=${busy} inputMode="url"
            autoCapitalize="off" autoCorrect="off" spellCheck=${false}
            placeholder=${bt(isLogin ? 'example.com' : 'api.example.com')}
            aria-invalid=${showErrors && !!siteMessage}
            autocomplete="off" data-1p-ignore="" data-lpignore="true" data-bwignore="" data-form-type="other" />
          ${showErrors && siteMessage ? fieldError(siteMessage)
            : html`<span class="mb-vault-field-hint">${bt(isLogin
              ? 'Used only on this exact site (with or without “www.”), over a secure (HTTPS) connection. A sign-in page on a different subdomain needs its own entry.'
              : 'Set the API host (for example api.example.com) to let agents use this key without seeing it. Requests must match this host and port exactly, over HTTPS (or HTTP on localhost). Redirects are blocked.')}</span>`}
        </div>`}

        ${isLogin && html`<div class="mb-vault-field">
          <label for=${fid('username')}>${bt('Username or email')}</label>
          <input id=${fid('username')} value=${username} onInput=${(e) => setUsername(e.target.value)}
            disabled=${busy} maxLength=${USERNAME_MAX + 1} placeholder=${bt('you@example.com')}
            autoCapitalize="off" autoCorrect="off" spellCheck=${false}
            aria-invalid=${showErrors && !!usernameProblem}
            autocomplete="off" data-1p-ignore="" data-lpignore="true" data-bwignore="" data-form-type="other" />
          ${showErrors && fieldError(usernameProblem)}
        </div>`}

        <div class="mb-vault-field">
          <label for=${fid('password')}>${bt(isNote ? 'Note' : isLogin ? 'Password' : 'API key')}</label>
          <div class="mb-vault-password-row">
            ${isNote ? html`<textarea id=${fid('password')} value=${password} rows="7"
              onInput=${(e) => setPassword(e.target.value)} disabled=${busy} maxLength=${secretMax + 1}
              placeholder=${secretPlaceholder} aria-invalid=${showErrors && !!passwordProblem}
              autocomplete="off" data-1p-ignore="" data-lpignore="true" data-bwignore="" data-form-type="other" />`
              : html`<input id=${fid('password')} type=${showPassword ? 'text' : 'password'} value=${password}
                onInput=${(e) => setPassword(e.target.value)} placeholder=${secretPlaceholder} disabled=${busy}
                maxLength=${secretMax + 1} autoCapitalize="off" autoCorrect="off" spellCheck=${false}
                aria-invalid=${showErrors && !!passwordProblem}
                autocomplete="off" data-1p-ignore="" data-lpignore="true" data-bwignore="" data-form-type="other" />
                <button type="button" class="icon-btn" disabled=${busy}
                  aria-label=${bt(showPassword ? 'Hide password' : 'Show password')} aria-pressed=${showPassword}
                  onClick=${() => setShowPassword(!showPassword)}>
                  <${Icon} name=${showPassword ? 'eyeOff' : 'eye'} size="sm" />
                </button>`}
          </div>
          ${showErrors && fieldError(passwordProblem)}
        </div>

        ${replaces && html`<p class="mb-vault-replace-note">
          ${bt('You already have a login for {{username}} on {{site}}. Saving replaces its password.', {
            site: replaces.site, username: replaces.username,
          })}
        </p>`}
        ${formError && html`<div class="mb-vault-error-box" role="alert"><${Icon} name="info" size="sm" />${formError}</div>`}
      </form>
      <div class="mb-vault-footer">
        <button type="button" class="btn outline" disabled=${busy} onClick=${resetForm}>${bt('Cancel')}</button>
        <button type="button" class="btn primary" disabled=${busy || locked}
          onClick=${() => submit({ preventDefault() {} })}>
          ${busy ? html`<${Icon} name="refresh" size="sm" cls="mb-spin" />` : null}
          ${bt(editing ? 'Save changes' : 'Save credential')}
        </button>
      </div>
    </Sheet>`}

    ${viewEntry && html`<${CredentialValueModal} key=${viewEntry.id} entry=${viewEntry}
      onClose=${() => setViewEntry(null)} />`}
    ${confirmDelete && html`<${Confirm} title=${bt('Delete this credential?')}
      body=${bt('Delete “{{name}}”? This removes the saved credential from this vault.', { name: titleOf(confirmDelete) })}
      confirm=${bt('Delete')} danger=${true} onYes=${doDelete} onClose=${() => setConfirmDelete(null)} />`}
    ${confirmReset && html`<${Confirm} title=${bt('Reset the password vault?')}
      body=${bt('This starts a new, empty vault. The unreadable vault file is kept as a backup.')}
      confirm=${bt('Reset vault')} danger=${true} onYes=${doReset} onClose=${() => setConfirmReset(false)} />`}
  <//>`;
}

/** One-time reveal: the value is never kept in the vault store. */
export function CredentialValueModal({ entry, onClose }) {
  const [value, setValue] = useState(null);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState(false);
  const tokenRef = useRef(null);

  const hide = () => { tokenRef.current = null; setValue(null); setWaiting(false); };

  const reveal = () => {
    const token = (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : `reveal-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    tokenRef.current = token;
    setValue(null);
    setError(false);
    setWaiting(true);
    sendBrowser('mini_browser_vault_reveal', { id: entry.id, token });
  };

  useEffect(() => {
    const offValue = browserBus.on('mini_browser_vault_value', (data) => {
      if (!tokenRef.current || !data || data.id !== entry.id || data.token !== tokenRef.current) return;
      tokenRef.current = null;
      setWaiting(false);
      if (typeof data.value === 'string') setValue(data.value);
      else setError(true);
    });
    const offError = browserBus.on('mini_browser_vault_result', (data) => {
      if (tokenRef.current && data && data.op === 'reveal' && data.ok === false) {
        hide();
        setError(true);
      }
    });
    const onBlur = () => hide();
    const onVisibility = () => { if (document.hidden) hide(); };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      tokenRef.current = null;
      offValue(); offError();
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [entry.id]);

  useEffect(() => {
    if (!waiting && value === null) return;
    const timer = setTimeout(() => {
      hide();
      if (waiting) setError(true);
    }, waiting ? 15000 : 30000);
    return () => clearTimeout(timer);
  }, [waiting, value]);

  const copy = async () => {
    if (value === null) return;
    try {
      await navigator.clipboard.writeText(value);
      toast({ title: bt('Copied to clipboard'), ms: 1800 });
    } catch {
      toast({ title: bt('Could not copy. Select and copy the value manually.') });
    }
  };

  return html`<${Sheet} title=${entry.label || entry.site} onClose=${onClose}>
    <p class="mb-vault-intro">${bt('Hidden until you reveal it. Values hide again after 30 seconds or when you leave this window.')}</p>
    ${error && html`<p class="mb-vault-field-error" role="alert">${bt('Could not load the value. Check your connection and try again.')}</p>`}
    ${value !== null && html`<pre class="mb-vault-revealed-value">${value}</pre>`}
    <div class="mb-vault-value-actions">
      <button type="button" class="btn outline" onClick=${value === null ? reveal : hide}>
        <${Icon} name=${value === null ? 'eye' : 'eyeOff'} size="sm" />
        ${bt(value === null ? 'Reveal value' : 'Hide value')}
      </button>
      <button type="button" class="btn outline" disabled=${value === null} onClick=${copy}>
        <${Icon} name="copy" size="sm" /> ${bt('Copy value')}
      </button>
    </div>
    <div class="mb-vault-footer"><button type="button" class="btn outline" onClick=${onClose}>${bt('Close')}</button></div>
  <//>`;
}
