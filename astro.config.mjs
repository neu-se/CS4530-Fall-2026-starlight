// @ts-check
// Purpose  Astro + Starlight configuration: the sidebar, the three component overrides
//          (src/components/overrides/), the route middleware (src/routeData.ts), custom.css and the
//          base-path Markdown plugin. Course values (title, URL, base path, repo) live in site.config.mjs.
// Docs     https://starlight.astro.build/reference/configuration/
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { BASE_PATH, GITHUB_REPO, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from './site.config.mjs';
import { satteri } from '@astrojs/markdown-satteri';
import { baseUrlPlugin } from './src/plugins/base-url.mjs';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  markdown: {
    // Root-relative links in content (`/assignments/ip1/`) get the base path prepended.
    processor: satteri({ hastPlugins: [baseUrlPlugin(BASE_PATH)] }),
  },
  integrations: [
    starlight({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      // "Last updated" on every page, taken from git history (CI checks out with fetch-depth: 0).
      lastUpdated: true,
      social: [{ icon: 'github', label: 'GitHub', href: `https://github.com/${GITHUB_REPO}` }],
      customCss: ['./src/styles/custom.css'],
      // Hides one-item "On this page" lists and previous/next links on section overview pages.
      routeMiddleware: './src/routeData.ts',
      components: {
        // Both wrap Starlight's own component; Starlight itself is not modified.
        MarkdownContent: './src/components/overrides/MarkdownContent.astro',
        Footer: './src/components/overrides/Footer.astro',
        // Home page hero (pages with `hero:` front matter): text and buttons from index.mdx.
        Hero: './src/components/overrides/Hero.astro',
      },
      // Sidebar order within each group comes from `sidebar.order` in each page's front matter
      // (the old Jekyll `nav_order`). Add a page to a folder and it shows up automatically.
      sidebar: [
        'overview',
        { label: 'Calendar', collapsed: true, items: [{ autogenerate: { directory: 'calendar' } }] },
        { label: 'Modules', collapsed: true, items: [{ autogenerate: { directory: 'modules' } }] },
        { label: 'Assignments', collapsed: true, items: [{ autogenerate: { directory: 'assignments' } }] },
        { label: 'Tutorials', collapsed: true, items: [{ autogenerate: { directory: 'tutorials' } }] },
        'textbooks',
        'staff',
        { label: 'Policies', collapsed: true, items: [{ autogenerate: { directory: 'policies' } }] },
        'resources',
      ],
    }),
  ],
});
