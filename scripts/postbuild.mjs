// Runs after `astro build` (npm run build) and prepares dist/ for hosting: GitHub Pages in production
// (serves dist/ at the base path) and Netlify for test deployments (base path '/'; see netlify.toml).
//
// Files over LARGE_FILE_LIMIT (25 MiB; some hosts refuse larger files) are removed from dist/ and redirected
// to their copy on GitHub. Links rendered by <Lessons /> and pushed to Canvas already point at GitHub for
// these files; the redirect keeps <base>/Slides/<file> working on Netlify. Redirects go to dist/_redirects
// (from public/_redirects), which Netlify reads and GitHub Pages ignores.
import fs from 'node:fs';
import path from 'node:path';
import { LARGE_FILE_LIMIT } from '../site.config.mjs';
import { githubRawUrl, withBase } from '../src/lib/files.mjs';

const DIST = path.join(process.cwd(), 'dist');
const REDIRECTS = path.join(DIST, '_redirects');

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

fs.writeFileSync(REDIRECTS, rules.join('\n').trimEnd() + '\n');
console.log(`postbuild: done (${large.length} large file(s) redirected)`);
