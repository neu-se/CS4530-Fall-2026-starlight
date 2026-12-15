// Pushes site content into Canvas (port of the Jekyll site's _plugins/canvas-lms.rb).
// Run after `npm run build`:  npm run canvas-sync
//
//   * the page named by CANVAS_HOME_PAGE in site.config.mjs (overview.mdx) -> the course front page
//   * pages with `page_layout: assignment` and a `due_date` -> Canvas assignments (matched by title)
//   * pages with `page_layout: module` and `lessons`         -> Canvas modules with slide links (matched by title)
//
// Needs CANVAS_BASE_URL, CANVAS_COURSE_ID and CANVAS_TOKEN; without them it does nothing.
// Links point at SITE_URL + BASE_PATH (site.config.mjs).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseHtml } from 'node-html-parser';
import YAML from 'yaml';
import { BASE_PATH, CANVAS_HOME_PAGE, SITE_URL } from '../site.config.mjs';
import { formatLastModified, parseDueDate } from '../src/lib/dates.mjs';
import { slideUrl } from '../src/lib/files.mjs';

const { CANVAS_BASE_URL, CANVAS_COURSE_ID, CANVAS_TOKEN } = process.env;
if (!CANVAS_BASE_URL || !CANVAS_COURSE_ID || !CANVAS_TOKEN) {
  console.log(
    'NOT syncing to Canvas. If you would like to sync to Canvas, set the environmental variables: CANVAS_COURSE_ID, CANVAS_TOKEN, CANVAS_BASE_URL',
  );
  process.exit(0);
}

const ROOT = process.cwd();
const DOCS = path.join(ROOT, 'src/content/docs');
const DIST = path.join(ROOT, 'dist');
const SITE_ORIGIN = SITE_URL; // the hosted site's address, from site.config.mjs
const SITE_BASE = SITE_URL + BASE_PATH.replace(/\/$/, ''); // site URL including the base path

// ---------------------------------------------------------------- Canvas API
const API = `${CANVAS_BASE_URL.replace(/\/$/, '')}/api/v1/courses/${CANVAS_COURSE_ID}`;

async function canvas(method, url, body) {
  const res = await fetch(url.startsWith('http') ? url : API + url, {
    method,
    headers: { Authorization: `Bearer ${CANVAS_TOKEN}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Canvas ${method} ${url} failed: ${res.status} ${await res.text()}`);
  return res;
}
const get = async (url) => (await canvas('GET', url)).json();
const post = async (url, body) => (await canvas('POST', url, body)).json();
const put = async (url, body) => (await canvas('PUT', url, body)).json();

/** GET every page of a paginated Canvas list. */
async function getAll(url) {
  const out = [];
  let next = `${API}${url}${url.includes('?') ? '&' : '?'}per_page=100`;
  while (next) {
    const res = await canvas('GET', next);
    out.push(...(await res.json()));
    next = res.headers.get('link')?.match(/<([^>]+)>;\s*rel="next"/)?.[1];
  }
  return out;
}

// ---------------------------------------------------------------- Site pages
function* walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) yield* walk(p);
    else if (/\.mdx?$/.test(ent.name)) yield p;
  }
}

function lastModified(file) {
  try {
    const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], { encoding: 'utf8' }).trim();
    if (iso) return new Date(iso);
  } catch {}
  return fs.statSync(file).mtime;
}

const pages = [...walk(DOCS)].map((file) => {
  const raw = fs.readFileSync(file, 'utf8');
  const data = YAML.parse(raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '') ?? {};
  const id = path.relative(DOCS, file).replace(/\.mdx?$/, '').split(path.sep).join('/').replace(/(^|\/)index$/, '');
  const urlPath = id ? `/${id}/` : '/';
  return { file, data, id, urlPath, permalink: SITE_BASE + urlPath };
});

/** Rendered page body (what Jekyll called page.content), taken from the built HTML. */
function renderedContent(page) {
  const htmlFile = path.join(DIST, ...BASE_PATH.split('/').filter(Boolean), page.urlPath, 'index.html');
  const root = parseHtml(fs.readFileSync(htmlFile, 'utf8'));
  const content = root.querySelector('.sl-markdown-content');
  if (!content) throw new Error(`No content found in ${htmlFile}`);
  // Drop Starlight UI that means nothing inside Canvas.
  content.querySelectorAll('script, style, button, .sl-anchor-link, .copy').forEach((n) => n.remove());
  // Site-relative links and images must point at the website.
  content.querySelectorAll('[src^="/"]').forEach((n) => n.setAttribute('src', SITE_ORIGIN + n.getAttribute('src')));
  return content.innerHTML.trim();
}

function canvasHtml(page) {
  const updated = formatLastModified(lastModified(page.file));
  const header = `<div class="fs-1 text-right fw-300">This content was last updated at:${updated}; you may view it with native formatting <a target="_blank" href="${page.permalink}">on the course website</a></div>`;
  return (header + renderedContent(page)).replace(/<a href="\//g, `<a target="_blank" href="${SITE_ORIGIN}/`);
}

/** Canvas adds its own stylesheet/script tags to stored HTML; ignore them when comparing. */
const stripCanvasAssets = (html = '') =>
  html
    .replace(/<link rel="stylesheet" href="https:\/\/instructure-uploads\.s3\.amazonaws\.com\/[^"]+">/g, '')
    .replace(/<script src="https:\/\/instructure-uploads\.s3\.amazonaws\.com\/[^"]+"><\/script>/g, '');

// ---------------------------------------------------------------- Sync
async function syncHomePage(page) {
  const content = canvasHtml(page);
  let existing = '';
  try {
    existing = (await get('/front_page')).body ?? '';
  } catch {}
  if (stripCanvasAssets(existing) !== content) {
    console.log('Canvas importer: updating the course home page');
    await put('/front_page', { wiki_page: { body: content } });
  }
}

let assignments;
async function syncAssignment(page) {
  const { title, due_date } = page.data;
  const due = parseDueDate(due_date);
  if (!due) {
    console.log(`Canvas importer: could not parse due date "${due_date}" for assignment ${title}: skipping`);
    return;
  }
  assignments ??= await getAll('/assignments?all_dates=true');
  const description = canvasHtml(page);
  const assignment = { name: title, description, due_at: due.toISOString(), published: true };
  const existing = assignments.find((a) => a.name === title);
  if (!existing) {
    console.log(`Creating assignment on Canvas: ${title}`);
    await post('/assignments', { assignment });
  } else if (
    stripCanvasAssets(existing.description) !== description ||
    new Date(existing.due_at ?? 0).getTime() !== due.getTime()
  ) {
    console.log(`Canvas importer: change detected, updating assignment ${title}`);
    await put(`/assignments/${existing.id}`, { assignment });
  }
}

let modules;
async function getOrCreateModule(name, position) {
  modules ??= await getAll('/modules');
  const found = modules.find((m) => m.name === name);
  if (found) return found.id;
  console.log(`Canvas importer: Creating canvas module ${name}`);
  const created = await post('/modules', { module: { name, position } });
  await put(`/modules/${created.id}`, { module: { published: true } });
  modules.push(created);
  return created.id;
}

async function createModuleItem(moduleId, item) {
  console.log(`Creating module item '${item.title}'`);
  const created = await post(`/modules/${moduleId}/items`, {
    module_item: { ...item, ...(item.external_url ? { new_tab: true } : {}) },
  });
  await put(`/modules/${moduleId}/items/${created.id}`, { module_item: { published: true } });
}

const SLIDE_LABELS = { pdf: 'Slides (PDF)', ppt: 'Slides (PPT)' };

async function syncModule(page, position) {
  const moduleId = await getOrCreateModule(page.data.title, position);
  const existing = await getAll(`/modules/${moduleId}/items`);
  let ctr = 1;
  for (const lesson of page.data.lessons) {
    if (!existing.some((i) => i.title === lesson.title)) {
      await createModuleItem(moduleId, { title: lesson.title, type: 'SubHeader', position: ctr, indent: 0 });
    }
    ctr++;
    for (const key of ['pdf', 'ppt']) {
      if (!lesson[key]) continue;
      const href = slideUrl(lesson[key]);
      const url = href.startsWith('http') ? href : SITE_ORIGIN + href;
      if (!existing.some((i) => i.external_url === url)) {
        await createModuleItem(moduleId, { title: SLIDE_LABELS[key], type: 'ExternalUrl', position: ctr, indent: 1, external_url: url });
      }
      ctr++;
    }
  }
  // Link back to the module's page on the website.
  if (!existing.some((i) => i.external_url === page.permalink)) {
    await createModuleItem(moduleId, {
      title: 'Additional content on the course webpage',
      type: 'ExternalUrl',
      position: ctr,
      indent: 1,
      external_url: page.permalink,
    });
  }
}

const order = (p) => p.data.sidebar?.order ?? Infinity;

const home = pages.find((p) => p.id === (CANVAS_HOME_PAGE ?? ''));
if (home) await syncHomePage(home);

for (const page of pages.filter((p) => p.data.page_layout === 'assignment')) {
  if (!page.data.due_date) {
    console.log(`Canvas importer: no due date for assignment ${page.data.title}: skipping`);
    continue;
  }
  await syncAssignment(page);
}

const modulePages = pages.filter((p) => p.data.page_layout === 'module').sort((a, b) => order(a) - order(b));
let position = 1;
for (const page of modulePages) {
  if (!page.data.lessons) {
    console.log(`Canvas importer: no lessons for module ${page.data.title}: skipping`);
    continue;
  }
  await syncModule(page, position++);
}
console.log('Canvas sync complete');
