import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

const day = z.object({
  date: z.string(),
  content: z.union([z.string(), z.array(z.string())]).optional(),
  note: z.string().optional(),
});

export const collections = {
  // Starlight's interface text, changed where the course wants other wording (src/content/i18n/en.json),
  // e.g. the search box label.
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
  // Every page of the site (src/content/docs). Starlight's schema, plus the course-specific front matter.
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // Picks a layout from src/layouts/ (page is the default). Named `page_layout` because Astro
        // reserves `layout` in MDX front matter. `assignment` pages are pushed to
        // Canvas as assignments, `module` pages as Canvas modules (scripts/canvas-sync.mjs).
        page_layout: z.enum(['page', 'assignment', 'module', 'schedule']).optional(),
        // Title of the page this one is listed under; a page with `has_children: true` lists its children.
        parent: z.string().optional(),
        has_children: z.boolean().optional(),
        has_toc: z.boolean().optional(),
        due_date: z.string().optional(),
        submission_notes: z.string().optional(),
        // Module pages: slide decks in public/Slides/.
        lessons: z
          .array(z.object({ title: z.string(), pdf: z.string().optional(), ppt: z.string().optional() }))
          .optional(),
        // Calendar pages.
        instructor: z.string().optional(),
        location: z.string().optional(),
        dates: z.string().optional(),
        weeks: z.record(z.string(), z.record(z.string(), day)).optional(),
        // Shared calendar data (calendar/index.md only).
        calendar: z
          .object({
            deadlines: z.record(z.string(), z.record(z.string(), z.object({ date: z.string(), content: z.string() }))).optional(),
            dates: z.object({ firstMonday: z.string().optional(), numWeeks: z.number() }).optional(),
            types: z.record(z.string(), z.object({ className: z.string() })).optional(),
            items: z
              .record(z.string(), z.object({ name: z.string(), page: z.string().nullish(), type: z.string().nullish() }))
              .optional(),
          })
          .optional(),
      }),
    }),
  }),

  // Course staff (was _staffers/).
  staff: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/staff' }),
    schema: z.object({
      name: z.string(),
      role: z.string(),
      email: z.string().optional(),
      website: z.string().optional(),
      photo: z.string().optional(),
      pronouns: z.string().optional(),
      section: z.string().optional(),
      'office-hours': z.string().optional(),
    }),
  }),

  // Announcements (was _announcements/).
  announcements: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/announcements' }),
    schema: z.object({
      title: z.string(),
      week: z.number().optional(),
      date: z.coerce.date().optional(),
    }),
  }),

};
