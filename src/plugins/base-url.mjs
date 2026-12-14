// Sätteri (Astro's Markdown processor) hast plugin: prefixes the site base path onto root-relative
// links in markdown/MDX content, so `[IP1](/assignments/ip1/)` and `![](/Assignments/ip1/ActionsTab.png)`
// work under any BASE_PATH (the job `{{ site.baseurl }}` did in the Jekyll site).
import { withBase } from '../lib/files.mjs';

const ATTRS = ['href', 'src', 'poster'];

export function baseUrlPlugin(base = '/') {
  const rewrite = (node, ctx) => {
    if (base === '/') return;
    for (const attr of ATTRS) {
      const value = node.properties?.[attr];
      if (typeof value === 'string') {
        const next = withBase(value, base);
        if (next !== value) ctx.setProperty(node, attr, next);
      }
    }
  };
  return {
    name: 'course-base-url',
    element: { filter: ['a', 'img', 'source', 'video', 'audio', 'iframe'], visit: rewrite },
  };
}
