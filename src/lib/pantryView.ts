import type { PantryItem } from '../store';
import { FOOD_COLORS } from '../theme';
import { daysBetween, leftLabel, today } from './dates';

/** Pantry sorted soonest-to-go-bad first; items that keep for ages go last. */
export function sortPantry(items: PantryItem[]): PantryItem[] {
  return [...items].sort((a, b) => {
    if (a.expires && b.expires) return a.expires.localeCompare(b.expires) || a.name.localeCompare(b.name);
    if (a.expires) return -1;
    if (b.expires) return 1;
    return a.name.localeCompare(b.name);
  });
}

/** Colors cycle through the 6 food colors so neighbors never match. */
export function colorMap(sorted: PantryItem[]): Map<string, (typeof FOOD_COLORS)[number]> {
  const m = new Map<string, (typeof FOOD_COLORS)[number]>();
  sorted.forEach((p, i) => m.set(p.id, FOOD_COLORS[i % FOOD_COLORS.length]));
  return m;
}

export function daysLeft(p: PantryItem, now = today()): number | null {
  return p.expires ? daysBetween(now, p.expires) : null;
}

/** Use it or lose it: expired or going bad within 2 days. */
export const isUrgent = (p: PantryItem, now = today()) => {
  const n = daysLeft(p, now);
  return n !== null && n <= 2;
};

export function tileDetail(p: PantryItem, now = today()): string {
  const parts: string[] = [];
  if (p.qty) parts.push(p.qty);
  if (p.expires) parts.push(leftLabel(p.expires, now));
  else parts.push(p.location === 'Shelf' ? 'Shelf · months' : p.location === 'Freezer' ? 'Freezer · months' : 'keeps a while');
  return parts.join(' · ');
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Chip colors for Home "Use soon". Red shades only for things about to go bad. */
export function soonChip(p: PantryItem, color: (typeof FOOD_COLORS)[number], now = today(), count = 1): { bg: string; ink: string; text: string } {
  const n = daysLeft(p, now) ?? 999;
  const text = `${p.name}${count > 1 ? ` ×${count}` : ''} · ${leftLabel(p.expires, now)}`;
  if (n < 0) return { bg: '#1A1426', ink: '#FFFFFF', text };
  if (n <= 1) return { bg: '#D63845', ink: '#FFFFFF', text };
  if (n === 2) return { bg: '#FFC9C9', ink: '#9E1C28', text };
  if (color.key === 'pink') {
    const others = FOOD_COLORS.filter((c) => c.key !== 'pink');
    const c = others[hash(p.id) % others.length];
    return { bg: c.bg, ink: c.ink, text };
  }
  return { bg: color.bg, ink: color.ink, text };
}

/** Same food in the same spot: shown as one tile with a count ("Pasta ×2"). */
export function stackPantry(sorted: PantryItem[]): { item: PantryItem; count: number }[] {
  const out: { item: PantryItem; count: number }[] = [];
  const at = new Map<string, number>();
  for (const p of sorted) {
    const k = `${p.location}|${p.name.trim().toLowerCase()}`;
    const i = at.get(k);
    if (i === undefined) {
      at.set(k, out.length);
      out.push({ item: p, count: 1 });
    } else out[i].count += 1;
  }
  return out;
}
