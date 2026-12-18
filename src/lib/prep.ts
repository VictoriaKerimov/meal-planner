import type { DayMeals } from '../store';
import { addDays, daysBetween, today } from './dates';

/** The next prep day from today on (today counts), or null. */
export function nextPrepDay(prepDates: string[], now = today()): string | null {
  return [...prepDates].filter((d) => d >= now).sort()[0] ?? null;
}

/** "Today", "Tomorrow", "In 3 days", "2 days ago". */
export function whenLabel(date: string, now = today()): string {
  const n = daysBetween(now, date);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n > 1) return `In ${n} days`;
  return n === -1 ? 'Yesterday' : `${-n} days ago`;
}

/** Bold reminder style kicks in 2 days out (and stays once the day has passed). */
export const isClose = (date: string, now = today()) => daysBetween(now, date) <= 2;

/**
 * The days a prep day covers: from the prep day up to the day before the next
 * prep day, or to the last planned day (at most 14 days).
 */
export function prepRange(prepDate: string, prepDates: string[], calendar: Record<string, DayMeals>): string[] {
  const later = [...prepDates].filter((d) => d > prepDate).sort()[0];
  const planned = Object.keys(calendar).filter((d) => d >= prepDate && Object.values(calendar[d]).some((ids) => ids?.length)).sort();
  let last = later ? addDays(later, -1) : planned[planned.length - 1] ?? prepDate;
  if (planned.length && later && planned[planned.length - 1] < last) last = planned[planned.length - 1];
  const n = Math.min(14, Math.max(1, daysBetween(prepDate, last) + 1));
  return Array.from({ length: n }, (_, i) => addDays(prepDate, i));
}

export const mealKey = (date: string, slot: number, idx: number) => `${date}|${slot}|${idx}`;

/** All meal keys planned on the given days, with their recipe ids. */
export function mealsIn(days: string[], calendar: Record<string, DayMeals>): { key: string; recipeId: string }[] {
  const out: { key: string; recipeId: string }[] = [];
  for (const d of days) {
    const day = calendar[d] ?? {};
    for (const [slot, ids] of Object.entries(day)) ((ids as string[] | undefined) ?? []).forEach((rid: string, i: number) => out.push({ key: mealKey(d, Number(slot), i), recipeId: rid }));
  }
  return out;
}

/** Recipe id -> number of servings to make, from the picked meal keys. */
export function servingsFrom(picks: string[], days: string[], calendar: Record<string, DayMeals>): Map<string, number> {
  const valid = new Map(mealsIn(days, calendar).map((m) => [m.key, m.recipeId]));
  const out = new Map<string, number>();
  for (const k of picks) {
    const rid = valid.get(k);
    if (rid) out.set(rid, (out.get(rid) ?? 0) + 1);
  }
  return out;
}
