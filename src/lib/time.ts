import type { WeddingConfig } from '../config';

/** Asia/Kolkata has no daylight saving, so its offset is a constant +05:30. */
const IST_OFFSET = '+05:30';

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export interface DateParts {
  weekday: string;
  day: string;
  month: string;
  year: string;
}

/** Returns null while the date is empty or malformed – we never invent one. */
export function parseWeddingDate(date: string): { y: number; m: number; d: number } | null {
  const match = DATE_RE.exec(date.trim());
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  return { y, m, d };
}

/** Calendar parts for display. Uses UTC maths so the visitor's timezone can never shift the day. */
export function formatDateParts(date: string): DateParts | null {
  const p = parseWeddingDate(date);
  if (!p) return null;
  const utc = new Date(Date.UTC(p.y, p.m - 1, p.d));
  const fmt = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-IN', { ...opts, timeZone: 'UTC' }).format(utc).toUpperCase();
  return {
    weekday: fmt({ weekday: 'long' }),
    day: String(p.d),
    month: fmt({ month: 'long' }),
    year: String(p.y),
  };
}

/** "09:30" → "9:30 AM" */
export function formatTime12(hhmm: string): string {
  const m = TIME_RE.exec(hhmm);
  if (!m) return hhmm;
  const h = Number(m[1]);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m[2]} ${suffix}`;
}

/**
 * Absolute instant (ms since epoch) of the ceremony start in IST.
 * Because it is an absolute instant, `target - Date.now()` is identical for
 * every visitor regardless of their device's timezone.
 */
export function getTargetMs(cfg: WeddingConfig): number | null {
  if (!parseWeddingDate(cfg.weddingDate) || !TIME_RE.test(cfg.startTime)) return null;
  const ms = Date.parse(`${cfg.weddingDate.trim()}T${cfg.startTime}:00${IST_OFFSET}`);
  return Number.isNaN(ms) ? null : ms;
}

export interface Breakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Never returns negative values. */
export function breakdown(remainingMs: number): Breakdown {
  const total = Math.max(0, Math.floor(remainingMs / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
