// Single source of truth for browser errors — ported from app/mini_browser/errors.py.
const SPECS = {
  MINI_BROWSER_CHROMIUM_MISSING: { title: 'Browser not installed', message: 'Chromium is not installed. Install it to let Moat browse sites for you.' },
  MINI_BROWSER_PLAYWRIGHT_MISSING: { title: 'Browser engine missing', message: 'The browser engine is not installed on this server.' },
  MINI_BROWSER_PROFILE_IN_USE: { title: 'Browser already in use', message: 'This browser profile is open somewhere else. Close it and try again.' },
  MINI_BROWSER_SESSION_GONE: { title: 'Chat no longer exists', message: 'This chat was deleted, so its browser was closed.' },
  MINI_BROWSER_TOO_MANY_BROWSERS: { title: 'Too many browsers', message: 'The browser limit was reached. Close another chat browser first.' },
  MINI_BROWSER_USER_IN_CONTROL: { title: 'You are in control', message: 'The agent paused because you took control of this tab. Hand it back when you are done.' },
  MINI_BROWSER_TIMEOUT: { title: 'Timed out', message: 'The browser did not finish in time.' },
  MINI_BROWSER_INSTALL_FAILED: { title: 'Install failed', message: 'The browser could not be installed. Check the server logs.' },
  MINI_BROWSER_NAV_FAILED: { title: 'Could not open that page', message: 'The page did not load. Check the address or try again.' },
  MINI_BROWSER_NO_TAB: { title: 'No tab selected', message: 'Open a tab first.' },
  MINI_BROWSER_BLOCKED_URL: { title: 'Blocked address', message: 'That address is blocked for safety.' },
  MINI_BROWSER_ELEMENT_MISSING: { title: 'Element not found', message: 'That element is no longer on the page. Read the page again.' },
  MINI_BROWSER_ELEMENT_AMBIGUOUS: { title: 'Unclear element', message: 'More than one element matched. Read the page again.' },
  MINI_BROWSER_LOGIN_FAILED: { title: 'Sign-in failed', message: 'The saved login did not complete. You may need to finish it yourself.' },
  MINI_BROWSER_CLOSED: { title: 'Browser closed', message: 'This browser was closed.' },
  MINI_BROWSER_CRASHED: { title: 'Browser crashed', message: 'This tab stopped responding. Reload it to continue.' },
};

export function errorSpec(code, message) {
  const s = SPECS[code] || { title: 'Browser error', message: 'The browser could not complete that action.' };
  return { code, title: s.title, message: message || s.message };
}

export class BrowserError extends Error {
  constructor(code, message) { super(message || SPECS[code]?.message || code); this.code = code; this.spec = errorSpec(code, message); }
  get ui() { return this.spec; }
}
export const actionError = (code, message) => ({ status: 'error', error_code: code, message: message || SPECS[code]?.message || code });
