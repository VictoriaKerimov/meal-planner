import type { DraftPlan, PantryItem, Receipt, Recipe, ShopItem, Unit } from '../store';
import { FLAG_COLORS } from '../theme';
import { addDays, daysBetween, shortDay } from './dates';
import { guessShelfDays, isLongLasting, sameFood, shoppingName } from './food';
import { formatQty } from './recipes';

export interface Need {
  name: string;
  units: Partial<Record<Unit, number>>;
  meals: number;
  firstDay: number;
  lastDay: number;
  recipeIds: string[];
}

/** Every ingredient the placed meals use, merged across recipes. */
export function needsFor(draft: DraftPlan, recipes: Recipe[]): Need[] {
  const out: Need[] = [];
  const byId = new Map(recipes.map((r) => [r.id, r]));
  for (const [key, ids] of Object.entries(draft.placed)) {
    const day = Number(key.split('-')[0]);
    for (const rid of ids) {
      const r = byId.get(rid);
      if (!r) continue;
      for (const ing of r.ingredients) {
        const shop = shoppingName(ing.name);
        if (!shop) continue;
        let n = out.find((x) => sameFood(x.name, shop.name));
        if (!n) {
          n = { name: shop.name, units: {}, meals: 0, firstDay: day, lastDay: day, recipeIds: [] };
          out.push(n);
        }
        n.units[ing.unit] = (n.units[ing.unit] ?? 0) + ing.qty * shop.factor;
        n.meals += 1;
        n.firstDay = Math.min(n.firstDay, day);
        n.lastDay = Math.max(n.lastDay, day);
        if (!n.recipeIds.includes(rid)) n.recipeIds.push(rid);
      }
    }
  }
  return out;
}

/** "Spinach, 6 cup" style label; falls back to "for 3 meals". */
export function needLabel(n: Need): string {
  const units = Object.entries(n.units) as [Unit, number][];
  if (units.length === 1) {
    const [unit, qty] = units[0];
    if (unit === 'each') return `${n.name}, ${Math.ceil(qty - 0.01)}`;
    if (unit !== 'serving') return `${n.name}, ${formatQty(qty)} ${unit}`;
  }
  return `${n.name}, for ${n.meals} meal${n.meals === 1 ? '' : 's'}`;
}

export const findPantry = (pantry: PantryItem[], name: string) => pantry.find((p) => sameFood(p.name, name));

export interface Flag {
  name: string;
  day: number;
  when: string;
  color: string;
  tint: string;
  recipeIds: string[];
}

/** Ingredients that will go bad during the trip, and which day. */
export function goingBadFlags(draft: DraftPlan, recipes: Recipe[], pantry: PantryItem[]): Flag[] {
  const flags: Omit<Flag, 'color' | 'tint'>[] = [];
  // Use every meal picked for this trip, placed on the calendar or not, so the
  // flags show as soon as the calendar opens.
  const picked = new Set([...Object.keys(draft.counts).filter((id) => (draft.counts[id] ?? 0) > 0), ...Object.values(draft.placed).flat()]);
  const needs: { name: string; recipeIds: string[] }[] = [];
  for (const r of recipes) {
    if (!picked.has(r.id)) continue;
    for (const ing of r.ingredients) {
      const shop = shoppingName(ing.name);
      if (!shop) continue;
      let n = needs.find((x) => sameFood(x.name, shop.name));
      if (!n) needs.push((n = { name: shop.name, recipeIds: [] }));
      if (!n.recipeIds.includes(r.id)) n.recipeIds.push(r.id);
    }
  }
  for (const n of needs) {
    const have = findPantry(pantry, n.name);
    let expires: string | null = null;
    if (have?.expires) expires = have.expires;
    else if (!isLongLasting(n.name)) expires = addDays(draft.start, guessShelfDays(n.name));
    if (!expires) continue;
    const day = daysBetween(draft.start, expires);
    if (day < 0 || day >= draft.days) continue;
    flags.push({ name: n.name, day, when: shortDay(expires), recipeIds: n.recipeIds });
  }
  flags.sort((a, b) => a.day - b.day);
  return flags.map((f, i) => ({ ...f, ...FLAG_COLORS[i % FLAG_COLORS.length] }));
}

export interface Review {
  goingBad: { need: Need; item: PantryItem; left: number }[];
  onList: { need: Need; shop: ShopItem }[];
  toBuy: Need[];
  alreadyHave: string[];
}

/** Sort what the plan needs into: buy, already have, have-but-going-bad, already on list. */
export function reviewPlan(draft: DraftPlan, recipes: Recipe[], pantry: PantryItem[], shop: ShopItem[], now: string): Review {
  const review: Review = { goingBad: [], onList: [], toBuy: [], alreadyHave: [] };
  for (const need of needsFor(draft, recipes)) {
    const item = findPantry(pantry, need.name);
    if (item) {
      const lastUse = addDays(draft.start, need.lastDay);
      if (item.expires && item.expires < lastUse) {
        review.goingBad.push({ need, item, left: daysBetween(now, item.expires) });
      } else {
        review.alreadyHave.push(item.name.toLowerCase());
      }
      continue;
    }
    const listed = shop.find((s) => !s.forMeals && sameFood(s.name, need.name));
    if (listed) review.onList.push({ need, shop: listed });
    else review.toBuy.push(need);
  }
  return review;
}

/** Last price paid for something, from saved receipts. */
export function lastPrice(receipts: Receipt[], name: string): number | null {
  for (let i = receipts.length - 1; i >= 0; i--) {
    const hit = receipts[i].items.find((x) => sameFood(x.name, name));
    if (hit) return hit.price;
  }
  return null;
}

/** "a, b and c" */
export function joinAnd(list: string[]): string {
  if (list.length <= 1) return list.join('');
  return list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
}
