// All dates are local calendar days stored as 'YYYY-MM-DD'.

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function today(): string {
  return toISO(new Date());
}

export function addDays(iso: string, n: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = fromISO(fromIso).getTime();
  const b = fromISO(toIso).getTime();
  return Math.round((b - a) / 86400000);
}

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOW_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const dow = (iso: string) => DOW[fromISO(iso).getDay()];
export const dayNum = (iso: string) => fromISO(iso).getDate();
export const monthShort = (iso: string) => MON[fromISO(iso).getMonth()];

/** "Thursday, Dec 17" */
export function longDay(iso: string): string {
  const d = fromISO(iso);
  return `${DOW_LONG[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
}

/** "Thu, Dec 17" */
export function shortDay(iso: string): string {
  const d = fromISO(iso);
  return `${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
}

/** "Dec 17" */
export function monthDay(iso: string): string {
  const d = fromISO(iso);
  return `${MON[d.getMonth()]} ${d.getDate()}`;
}

/** 'YYYY-MM' */
export const monthKey = (iso: string) => iso.slice(0, 7);

export function monthLabel(key: string, long = false): string {
  const [y, m] = key.split('-').map(Number);
  return long ? `${MON_LONG[m - 1]} ${y}` : MON[m - 1];
}

export function prevMonthKey(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

export function monthLongName(key: string): string {
  const [, m] = key.split('-').map(Number);
  return MON_LONG[m - 1];
}

/** Human "time left" for a best-by date: "expired", "1 day", "4 days", "months". */
export function leftLabel(expires: string | null, now = today()): string {
  if (!expires) return '';
  const n = daysBetween(now, expires);
  if (n < 0) return 'expired';
  if (n === 0) return 'today';
  if (n === 1) return '1 day';
  if (n > 60) return 'months';
  if (n > 21) return `${Math.round(n / 7)} weeks`;
  return `${n} days`;
}

export function nextWeekday(dayOfWeek: number, from = today()): string {
  const d = fromISO(from);
  const diff = (dayOfWeek - d.getDay() + 7) % 7 || 7;
  return addDays(from, diff);
}
