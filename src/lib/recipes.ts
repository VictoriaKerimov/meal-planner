import type { Ingredient, Nutrients, Recipe, Unit } from '../store';
import { estimateGrams, estimatePer100g } from './estimates';

export const UNITS: Unit[] = ['g', 'oz', 'ml', 'cup', 'tbsp', 'tsp', 'serving', 'each'];

// Rough grams per unit, for nutrition math. Cups/spoons assume water-like density.
export const GRAMS_PER: Partial<Record<Unit, number>> = { g: 1, oz: 28.35, ml: 1, cup: 240, tbsp: 15, tsp: 5 };

const FRACTIONS: [number, string][] = [
  [0.25, '¼'],
  [0.333, '⅓'],
  [0.5, '½'],
  [0.667, '⅔'],
  [0.75, '¾']
];

export function formatQty(q: number): string {
  const whole = Math.floor(q);
  const frac = q - whole;
  if (frac < 0.05) return String(whole);
  const f = FRACTIONS.find(([v]) => Math.abs(v - frac) < 0.05);
  if (f) return (whole ? String(whole) : '') + f[1];
  return String(Math.round(q * 100) / 100);
}

export function formatAmount(i: Pick<Ingredient, 'qty' | 'unit'>): string {
  if (i.unit === 'each') return formatQty(i.qty);
  const unit = i.unit === 'serving' && i.qty !== 1 ? 'servings' : i.unit;
  return `${formatQty(i.qty)} ${unit}`;
}

export const ZERO: Nutrients = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0 };

/**
 * Totals for one serving. Ingredients without looked-up nutrition use an estimate
 * from common-food values (see estimates.ts); their names are listed in `estimated`.
 * `complete` is false only when some ingredient couldn't be counted at all.
 */
export function recipeNutrition(r: Pick<Recipe, 'ingredients'>): {
  totals: Nutrients;
  complete: boolean;
  any: boolean;
  estimated: string[];
} {
  const totals = { ...ZERO };
  let complete = true;
  let any = false;
  const estimated: string[] = [];
  for (const ing of r.ingredients) {
    let per = ing.per100g;
    let grams = ing.grams;
    let guessed = false;
    if (!per) {
      per = estimatePer100g(ing.name) ?? undefined;
      guessed = true;
    }
    if (!grams) {
      grams = estimateGrams(ing) ?? undefined;
      guessed = true;
    }
    if (!per || !grams) {
      complete = false;
      continue;
    }
    if (guessed) estimated.push(ing.name);
    any = true;
    const k = grams / 100;
    (Object.keys(totals) as (keyof Nutrients)[]).forEach((key) => {
      totals[key] += (per![key] ?? 0) * k;
    });
  }
  return { totals, complete, any, estimated };
}

export function costPerServing(r: Pick<Recipe, 'ingredients'>): number | null {
  const withCost = r.ingredients.filter((i) => typeof i.cost === 'number');
  if (!withCost.length) return null;
  return withCost.reduce((s, i) => s + (i.cost ?? 0), 0);
}

export const money = (n: number) => '$' + n.toFixed(2);
export const moneyRound = (n: number) => '$' + Math.round(n);
