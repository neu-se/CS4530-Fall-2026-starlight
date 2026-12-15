// Runs after `astro build` and prepares dist/ for any static host (Netlify, Cloudflare Pages, ...).
// Redirects are written to dist/_redirects, the format Netlify and Cloudflare Pages both read.
//
// 1. Files over LARGE_FILE_LIMIT (25 MiB; some hosts refuse larger files) are removed from dist/
//    and redirected to their copy on GitHub, so <base>/Slides/<file> keeps working
//    (links rendered by <Lessons /> and pushed to Canvas already point at GitHub for these files).
// 2. When BASE_PATH is not '/', Astro still writes pages at the root of dist/. They are moved under
//    dist/<base>/ so every URL is served under the base path, and '/' redirects to it.
import fs from 'node:fs';
import path from 'node:path';
import { BASE_PATH, LARGE_FILE_LIMIT } from '../site.config.mjs';
import { githubRawUrl, withBase } from '../src/lib/files.mjs';

const DIST = path.join(process.cwd(), 'dist');
const REDIRECTS = path.join(DIST, '_redirects');
// Host configuration files that must stay at the root of the deploy.
const ROOT_FILES = new Set(['_redirects', '_headers', '_routes.json']);

function* walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) yield* walk(p);
    else yield p;
  }
}

// Redirect rules from public/_redirects, with their source paths moved under the base path.
let rules = fs.existsSync(REDIRECTS) ? fs.readFileSync(REDIRECTS, 'utf8').split('\n') : [];
rules = rules.map((line) => {
  if (!line.trim() || line.trim().startsWith('#')) return line;
  const [from, to, ...rest] = line.trim().split(/\s+/);
  return [withBase(from), withBase(to), ...rest].join(' ');
});

// 1. Large files.
const large = [];
for (const file of walk(DIST)) {
  const { size } = fs.statSync(file);
  if (size <= LARGE_FILE_LIMIT) continue;
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  large.push(`${withBase('/' + rel.split('/').map(encodeURIComponent).join('/'))} ${githubRawUrl(rel)} 302`);
  fs.rmSync(file);
  console.log(`postbuild: ${rel} is ${(size / 2 ** 20).toFixed(1)} MiB (over LARGE_FILE_LIMIT), redirecting to GitHub`);
}
if (large.length) rules.push('', '# Files over LARGE_FILE_LIMIT, served from GitHub', ...large);

// 2. Base path.
if (BASE_PATH !== '/') {
  const target = path.join(DIST, ...BASE_PATH.split('/').filter(Boolean));
  const staging = path.join(process.cwd(), '.dist-staging');
  fs.rmSync(staging, { recursive: true, force: true });
  fs.renameSync(DIST, staging);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.renameSync(staging, target);
  for (const name of ROOT_FILES) {
    if (fs.existsSync(path.join(target, name))) fs.renameSync(path.join(target, name), path.join(DIST, name));
  }
  rules.push('', '# The site lives under the base path', `/ ${BASE_PATH} 302`);
  console.log(`postbuild: moved the site under ${BASE_PATH}`);
}

fs.writeFileSync(REDIRECTS, rules.join('\n').trimEnd() + '\n');
console.log(`postbuild: done (${large.length} large file(s) redirected)`);
