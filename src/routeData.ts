// Purpose  Starlight route middleware (astro.config.mjs > routeMiddleware): small, data-driven changes to
//          what Starlight shows around a page. Page content is never changed here.
//            - hides "On this page" when it would only list the page title
//            - hides previous/next links on section overview pages (`has_children`), which list their pages
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;

  // "On this page" that would list nothing but the page title ("Overview"): leave it out.
  if (route.toc && route.toc.items.length <= 1 && !route.toc.items[0]?.children.length) {
    route.toc = undefined;
  }

  // Section overview pages (`has_children`, e.g. Assignments, Modules) list their own pages, so the
  // previous/next links across sections add little there.
  if (route.entry.data.has_children) {
    route.pagination = { prev: undefined, next: undefined };
  }
});
