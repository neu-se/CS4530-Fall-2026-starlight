// Purpose  Date parsing and formatting in the course time zone (TIME_ZONE, Eastern), with no dependencies,
//          shared by the components and by scripts/canvas-sync.mjs (plain .mjs so Node can import it).
// Formats  Calendar dates (calendar/*.md):  "2026/09/23" or "2026/09/23 5:00pm".
//          Assignment `due_date`:          "Wednesday Sep 23, 2026 5:00pm (ET)".

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const TIME_ZONE = 'America/New_York';

/** Parse "YYYY/MM/DD[ h:mm(am|pm)]" into its parts (wall-clock time in the course time zone). */
export function parseCalendarDate(s) {
  const m = String(s).match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:\s+(\d{1,2}):(\d{2})\s*([ap]m))?/i);
  if (!m) return null;
  let hour = m[4] ? Number(m[4]) % 12 : 0;
  if (m[6] && m[6].toLowerCase() === 'pm') hour += 12;
  return { year: +m[1], month: +m[2], day: +m[3], hour, minute: m[5] ? +m[5] : 0 };
}

const pad = (n) => String(n).padStart(2, '0');

/** "Wed, Sep 23" (Jekyll's "%a, %b %d"). */
export function formatDay(s) {
  const d = parseCalendarDate(s);
  if (!d) return s;
  const dow = new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay();
  return `${DAYS[dow]}, ${MONTHS[d.month - 1]} ${pad(d.day)}`;
}

/** "05:00 pm" (Jekyll's "%I:%M %P"). */
export function formatTime(s) {
  const d = parseCalendarDate(s);
  if (!d) return '';
  return `${pad(d.hour % 12 || 12)}:${pad(d.minute)} ${d.hour < 12 ? 'am' : 'pm'}`;
}

/** Offset of TIME_ZONE from UTC, in minutes, at the given instant. */
function zoneOffsetMinutes(utcMillis) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, timeZoneName: 'longOffset' })
    .formatToParts(new Date(utcMillis))
    .find((p) => p.type === 'timeZoneName')?.value; // e.g. "GMT-04:00"
  const m = parts?.match(/GMT([+-])(\d{2}):(\d{2})/);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
}

/** Convert a wall-clock time in the course time zone to a Date. */
export function zonedDate({ year, month, day, hour = 0, minute = 0 }) {
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  return new Date(asUtc - zoneOffsetMinutes(asUtc) * 60_000);
}

/** Parse an assignment `due_date` such as "Wednesday Sep 23, 2026 5:00pm (ET)" as Eastern time. */
export function parseDueDate(s) {
  const m = String(s).match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})(?:\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap]m))?/i);
  if (m) {
    const month = MONTHS.findIndex((x) => x.toLowerCase() === m[1].toLowerCase()) + 1;
    if (month > 0) {
      let hour = m[4] ? Number(m[4]) % 12 : 23;
      let minute = m[5] ? Number(m[5]) : m[4] ? 0 : 59;
      if (m[6] && m[6].toLowerCase() === 'pm') hour += 12;
      return zonedDate({ year: +m[3], month, day: +m[2], hour, minute });
    }
  }
  const cal = parseCalendarDate(s);
  if (cal) return zonedDate(cal);
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "Dec 14, 26 16:50 EST" (the format the Jekyll site used for "last updated"). */
export function formatLastModified(date) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE, month: 'short', day: '2-digit', year: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short',
  }).formatToParts(date);
  const p = Object.fromEntries(f.map((x) => [x.type, x.value]));
  return `${p.month} ${p.day}, ${p.year} ${p.hour}:${p.minute} ${p.timeZoneName}`;
}
