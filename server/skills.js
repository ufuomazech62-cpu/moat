import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { log, truncate } from './util.js';

// Server-side marketing/social skills layer.
// Loads SKILL.md playbooks (frontmatter + body) from the repo's `skills/`
// directory. Skills are exposed to the agent through tools and a compact
// catalog injected into the system prompt. Nothing here touches the UI.

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_DIR = path.join(ROOT, 'skills');

const cache = new Map(); // name -> { name, description, body, file }

function parseFrontmatter(text) {
  const out = { meta: {}, body: text };
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return out;
  out.body = m[2];
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (kv) out.meta[kv[1]] = kv[2].trim().replace(/^['"]|['"]$/g, '');
  }
  return out;
}

export function loadSkills(force = false) {
  if (cache.size && !force) return [...cache.values()];
  cache.clear();
  let dirs = [];
  try { dirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true }); } catch { return []; }
  for (const d of dirs) {
    if (!d.isDirectory()) continue;
    const file = path.join(SKILLS_DIR, d.name, 'SKILL.md');
    if (!fs.existsSync(file)) continue;
    try {
      const parsed = parseFrontmatter(fs.readFileSync(file, 'utf8'));
      const name = parsed.meta.name || d.name;
      const description = String(parsed.meta.description || '').replace(/\s+/g, ' ').trim();
      cache.set(name, { name, description, body: parsed.body.trim(), file: path.relative(ROOT, file) });
    } catch (e) { log.warn(`[skills] failed to load ${d.name}: ${e.message}`); }
  }
  log.info(`[skills] loaded ${cache.size} skill playbooks`);
  return [...cache.values()];
}

export function skillCatalog() {
  const skills = loadSkills();
  return skills.map((s) => ({ name: s.name, description: truncate(s.description, 320) }));
}
export const listSkills = skillCatalog;

// Compact text for the system prompt. Kept short so prompt caching still works.
export function skillsPromptAddendum() {
  const skills = loadSkills();
  if (!skills.length) return '';
  const lines = [
    '',
    '# Marketing & social skills',
    'You have a library of specialist marketing playbooks. Before doing ads, marketing, content or growth work, load the relevant skill(s) with the `load_skill` tool and follow them. Use `list_skills` to discover what is available.',
    'Skills are methodology, not magic: they end with an execution contract. Execute real actions only through connected accounts — check `composio_status` first. If a platform is not connected, give the user the connect link via `composio_connect`; never claim an action ran when it did not.',
    'Available skills:',
    ...skills.map((s) => `- ${s.name}: ${truncate(s.description, 180)}`),
  ];
  return '\n' + lines.join('\n');
}

export function getSkill(name) {
  const skills = loadSkills();
  const exact = skills.find((s) => s.name === name || s.name === `mkt-${name}` || s.name.replace(/^mkt-/, '') === name);
  if (exact) return exact;
  const q = String(name || '').toLowerCase();
  return skills.find((s) => s.name.includes(q) || s.description.toLowerCase().includes(q)) || null;
}
