// Purpose  Course data read from existing content, shared by the home page, overview and list components,
//          so nothing is typed twice and a new semester only edits the content:
//            getDeadlines()  calendar/index.md `calendar.deadlines` + `calendar.items`
//            getTerm()       calendar/index.md `calendar.dates` (firstMonday, numWeeks)
//            getSections()   calendar/s1.md, s2.md, ... (instructor, location, dates)
//            getModules()    modules/*.mdx titles, in sidebar order
//            formatDate()    a Date in the course time zone
// Notes    Server-side only (astro:content). Dates are parsed as Eastern time (src/lib/dates.mjs).
import { getCollection, getEntry } from 'astro:content';
import { parseCalendarDate, TIME_ZONE, zonedDate } from './dates.mjs';

export interface Deadline {
  due: Date;
  name: string;
  page?: string | null;
}

/** Every deadline in `calendar.deadlines` (calendar/index.md), soonest first. */
export async function getDeadlines(): Promise<Deadline[]> {
  const calendar = (await getEntry('docs', 'calendar'))?.data.calendar ?? {};
  const items = calendar.items ?? {};
  return Object.values(calendar.deadlines ?? {})
    .flatMap((days) => Object.values(days))
    .map((d) => {
      const parts = parseCalendarDate(d.date);
      const item = items[d.content] ?? { name: d.content };
      return { due: parts ? zonedDate(parts) : null, name: item.name, page: item.page };
    })
    .filter((d): d is Deadline => d.due !== null)
    .sort((a, b) => a.due.getTime() - b.due.getTime());
}

/** First Monday and length of the term (`calendar.dates` in calendar/index.md). */
export async function getTerm() {
  const dates = (await getEntry('docs', 'calendar'))?.data.calendar?.dates;
  const parts = dates?.firstMonday ? parseCalendarDate(dates.firstMonday) : null;
  return { start: parts ? zonedDate(parts) : null, weeks: dates?.numWeeks ?? null };
}

/** The section calendars (calendar/s1.md, s2.md, ...) with their instructor, room and meeting times. */
export async function getSections() {
  const pages = await getCollection('docs', (e) => /^calendar\/s\d+$/.test(e.id));
  return pages
    .map((p) => ({
      number: Number(p.id.replace('calendar/s', '')),
      href: `/${p.id}/`,
      instructor: p.data.instructor ?? '',
      location: p.data.location ?? '',
      times: p.data.dates ?? '',
    }))
    .sort((a, b) => a.number - b.number);
}

/** The module pages (modules/*.mdx) in sidebar order: "3 - Test Adequacy" gives num "3", title "Test Adequacy". */
export async function getModules() {
  const pages = await getCollection('docs', (e) => e.id.startsWith('modules/') && e.id !== 'modules');
  const num = (id: string) => parseFloat(id.replace('modules/', '')) || 0;
  return pages
    .sort((a, b) => (a.data.sidebar?.order ?? num(a.id)) - (b.data.sidebar?.order ?? num(b.id)) || num(a.id) - num(b.id))
    .map((p) => {
      const m = p.data.title.match(/^\s*([\dA-Za-z.]+)\s+-\s+(.*)$/);
      return { href: `/${p.id}/`, num: m ? m[1] : null, title: m ? m[2] : p.data.title };
    });
}

/** Format a date in the course time zone (Eastern), e.g. formatDate(d, { month: 'short', day: 'numeric' }) -> "Sep 23". */
export const formatDate = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, ...opts }).format(d);
