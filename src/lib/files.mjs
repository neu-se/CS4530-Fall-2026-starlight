// Purpose  URL helpers shared by the components and the Node scripts in scripts/ (plain .mjs so Node can import it).
//            withBase(url)   prefix BASE_PATH onto a site-root path ("/assignments/ip1/")
//            slideUrl(file)  URL of a deck in public/Slides/, or its GitHub copy when over LARGE_FILE_LIMIT
//            githubRawUrl()  raw.githubusercontent.com URL of a file in public/ (used by postbuild.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { BASE_PATH, GITHUB_BRANCH, GITHUB_REPO, LARGE_FILE_LIMIT } from '../../site.config.mjs';

const PUBLIC_DIR = path.join(process.cwd(), 'public');

const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');

/** Prefix a site-root path ("/assignments/ip1/") with the base path. Other URLs are returned unchanged. */
export function withBase(url, base = BASE_PATH) {
  if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) return url;
  const b = base.replace(/\/$/, '');
  if (!b || url === b || url.startsWith(b + '/')) return url;
  return b + url;
}

/** URL for a file in public/ that is too large for Cloudflare Pages: served from GitHub instead. */
export function githubRawUrl(publicPath) {
  return `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_BRANCH}/public/${encodePath(publicPath.replace(/^\//, ''))}`;
}

export function isTooLarge(publicPath) {
  try {
    return fs.statSync(path.join(PUBLIC_DIR, publicPath)).size > LARGE_FILE_LIMIT;
  } catch {
    return false;
  }
}

/**
 * URL of a slide deck in public/Slides/, e.g. slideUrl('Module 01.pdf') -> '<base>/Slides/Module%2001.pdf'.
 * Decks over the Cloudflare size limit link straight to GitHub.
 */
export function slideUrl(file) {
  const rel = `Slides/${file}`;
  return isTooLarge(rel) ? githubRawUrl(rel) : withBase(`/${encodePath(rel)}`);
}
