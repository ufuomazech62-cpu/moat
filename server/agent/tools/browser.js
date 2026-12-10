// The 13 Mini Browser actions — exact names and parameters from the original Moat.
import { coreFor } from '../../browser/fleet.js';
import { runAction } from '../../browser/ops.js';
import { id } from '../../util.js';

const obj = (properties, required = []) => ({ type: 'object', properties, required });
const str = (description, extra = {}) => ({ type: 'string', description, ...extra });
const num = (description) => ({ type: 'number', description });
const bool = (description) => ({ type: 'boolean', description });

const el = str('Element number from the most recent mini_browser_read page snapshot.');
const tab = str('Optional tab id. Defaults to the tab you are viewing.');

export function browserTools(ctx = {}) {
  const owner = ctx.topicId || 'main';
  const run = (name) => async (input) => runAction(coreFor(owner), String(name).replace(/^mini_browser_/, ''), input || {}, owner);
  const list = [
    {
      name: 'mini_browser_navigate',
      description: 'Open a URL or search in the live browser. Use this for sites you must actually use — log in, click through, fill forms, search inside a site, shop or book. The user can watch and take control.',
      input_schema: obj({ url: str('URL, domain or search query. Can also be back, forward or reload.'), timeout_ms: num('Optional timeout in ms, 1000-60000.') }, ['url']),
      category: 'network',
      summarize: (i) => ({ title: 'Open page', detail: String(i.url || '').slice(0, 90) }),
    },
    {
      name: 'mini_browser_read',
      description: 'Read the current browser page: numbered interactive elements, visible text and scroll position. Call this before clicking or typing, and again after navigation.',
      input_schema: obj({ max_text_chars: num('Max text characters, 500-8000. Default 4000.'), max_elements: num('Max elements, 1-500. Default 150.'), text_offset: num('Optional text offset for pagination.') }),
      category: 'network',
      summarize: () => ({ title: 'Read page', detail: 'numbered elements + text' }),
    },
    {
      name: 'mini_browser_click',
      description: 'Click a numbered element from the last mini_browser_read snapshot.',
      input_schema: obj({ element_id: num('Element number from the snapshot.'), button: str('left | right | middle. Default left.', { enum: ['left', 'right', 'middle'] }), double: bool('Double click. Default false.') }, ['element_id']),
      category: 'network',
      summarize: (i) => ({ title: 'Click element', detail: '#' + i.element_id }),
    },
    {
      name: 'mini_browser_type',
      description: 'Type text into a numbered input element. Clears first by default.',
      input_schema: obj({ element_id: num('Element number from the snapshot.'), text: str('Text to type. Empty allowed to clear.'), submit: bool('Press Enter after typing.'), clear: bool('Clear the field first. Default true.') }, ['element_id', 'text']),
      category: 'network',
      summarize: (i) => ({ title: 'Type text', detail: '#' + i.element_id }),
    },
    {
      name: 'mini_browser_press_key',
      description: 'Press a key or shortcut, optionally on a numbered element. Examples: Enter, Tab, Control+A, Control+Shift+T.',
      input_schema: obj({ keys: str('Key combination to press.'), key: str('Alias for keys.'), element_id: num('Optional element to focus first.') }),
      category: 'network',
      summarize: (i) => ({ title: 'Press key', detail: String(i.keys || i.key || '') }),
    },
    {
      name: 'mini_browser_select_option',
      description: 'Select an option in a numbered select element by label or value.',
      input_schema: obj({ element_id: num('Element number from the snapshot.'), value: str('Option label or value.') }, ['element_id', 'value']),
      category: 'network',
      summarize: (i) => ({ title: 'Select option', detail: String(i.value || '') }),
    },
    {
      name: 'mini_browser_hover',
      description: 'Hover a numbered element to reveal menus or tooltips.',
      input_schema: obj({ element_id: num('Element number from the snapshot.') }, ['element_id']),
      category: 'network',
      summarize: (i) => ({ title: 'Hover element', detail: '#' + i.element_id }),
    },
    {
      name: 'mini_browser_scroll',
      description: 'Scroll the browser page.',
      input_schema: obj({ direction: str('down | up | top | bottom. Default down.', { enum: ['down', 'up', 'top', 'bottom'] }), amount: num('Pixels, 50-5000.') }),
      category: 'network',
      summarize: (i) => ({ title: 'Scroll', detail: String(i.direction || 'down') }),
    },
    {
      name: 'mini_browser_wait',
      description: 'Wait for seconds, for text to appear, or for the user to take and hand back control of a tab.',
      input_schema: obj({ seconds: num('Seconds to wait, 0-60.'), text: str('Wait until this text appears.'), for_user: bool('Wait for the user to take control, then hand it back.'), timeout_ms: num('Timeout in ms.'), tab }),
      category: 'network',
      summarize: () => ({ title: 'Wait', detail: 'browser' }),
    },
    {
      name: 'mini_browser_upload_file',
      description: 'Upload local files into a numbered file input element.',
      input_schema: obj({ element_id: num('Element number from the snapshot.'), paths: { type: 'array', items: str('Absolute file path.'), description: 'Up to 10 paths.' }, tab }, ['element_id', 'paths']),
      category: 'network',
      summarize: (i) => ({ title: 'Upload files', detail: `${(i.paths || []).length} file(s)` }),
    },
    {
      name: 'mini_browser_login',
      description: 'Fill a saved login for the current site from the encrypted vault. Sub-agents should not use this.',
      input_schema: obj({ login_name: str('Optional hint to pick among saved logins.'), username: str('Optional username override.'), submit: bool('Submit the form. Default true.'), tab }),
      category: 'network',
      summarize: (i) => ({ title: 'Saved login', detail: String(i.login_name || 'site') }),
    },
    {
      name: 'mini_browser_screenshot',
      description: 'Save a screenshot of the browser page and return its file path.',
      input_schema: obj({ full_page: bool('Capture the full page. Default false.'), tab }),
      category: 'network',
      summarize: () => ({ title: 'Screenshot', detail: 'browser' }),
    },
    {
      name: 'mini_browser_tabs',
      description: 'List, open, switch or close browser tabs.',
      input_schema: obj({ action: str('list | new | switch | close. Default list.', { enum: ['list', 'new', 'switch', 'close'] }), tab: str('Tab index or id for switch/close.'), url: str('URL for new tab.') }),
      category: 'network',
      summarize: (i) => ({ title: 'Tabs', detail: String(i.action || 'list') }),
    },
  ];
  return list.map((t) => ({ ...t, run: run(t.name) }));
}
