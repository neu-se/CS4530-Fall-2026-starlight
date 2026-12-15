// Purpose  Markdown (Sätteri hast) plugin, registered in astro.config.mjs: prefixes BASE_PATH onto
//          root-relative href/src/poster attributes in content, so `[IP1](/assignments/ip1/)` and
//          `![](/Assignments/ip1/ActionsTab.png)` work under any base path (Jekyll's {{ site.baseurl }}).
//          Does nothing while BASE_PATH is '/'.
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
