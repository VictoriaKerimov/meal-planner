import type { DayMeals, Receipt, WasteEntry } from '../store';
import { daysBetween, monthKey, today } from './dates';

export const spentIn = (receipts: Receipt[], key: string) => receipts.filter((r) => monthKey(r.date) === key).reduce((s, r) => s + r.total, 0);

export const wasteIn = (waste: WasteEntry[], key: string) => waste.filter((w) => monthKey(w.date) === key).reduce((s, w) => s + w.cost, 0);

/** Spending by week of the month: days 1–7, 8–14, 15–21, 22–28, 29+. */
export function weeklyIn(receipts: Receipt[], key: string): number[] {
  const weeks = [0, 0, 0, 0, 0];
  receipts
    .filter((r) => monthKey(r.date) === key)
    .forEach((r) => {
      const d = Number(r.date.slice(8, 10));
      weeks[Math.min(4, Math.floor((d - 1) / 7))] += r.total;
    });
  return weeks;
}

/** Meals eaten (breakfast, lunch, dinner; not snacks) in a month, up to today. */
export function mealsIn(calendar: Record<string, DayMeals>, key: string, upTo = today()): number {
  let n = 0;
  for (const [date, day] of Object.entries(calendar)) {
    if (monthKey(date) !== key || date > upTo) continue;
    for (const slot of [0, 1, 2]) n += day[slot]?.length ?? 0;
  }
  return n;
}

/** A weekly budget idea from past receipts, rounded down to the nearest $5. */
export function suggestBudget(receipts: Receipt[], now = today()): number | null {
  if (!receipts.length) return null;
  const first = receipts.reduce((m, r) => (r.date < m ? r.date : m), receipts[0].date);
  const weeks = Math.max(1, (daysBetween(first, now) + 1) / 7);
  const total = receipts.reduce((s, r) => s + r.total, 0);
  const perWeek = total / weeks;
  return Math.max(5, Math.floor(perWeek / 5) * 5);
}

export function byCategory(receipts: Receipt[], key: string): { name: string; amount: number }[] {
  const m = new Map<string, number>();
  receipts
    .filter((r) => monthKey(r.date) === key)
    .forEach((r) => r.items.forEach((i) => m.set(i.category, (m.get(i.category) ?? 0) + i.price)));
  return [...m.entries()].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
}

/** Weeks in a month (for a monthly budget from a weekly one). */
export function weeksInMonth(key: string): number {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate() / 7;
}
