import type { Ingredient, Recipe, Unit } from '../store';
import { uid } from '../store';
import { MEAL_TYPES, type MealType, type Method } from '../theme';

export type Draft = Omit<Recipe, 'id'>;

// ---------- ingredient lines ----------

const UNICODE_FRAC: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };

const UNIT_WORDS: [RegExp, Unit, number][] = [
  [/^(cups?|c)$/i, 'cup', 1],
  [/^(tablespoons?|tbsps?|tbs|tbl|T)$/, 'tbsp', 1],
  [/^(tablespoons?|tbsps?|tbs|tbl)$/i, 'tbsp', 1],
  [/^(teaspoons?|tsps?|t)$/, 'tsp', 1],
  [/^(teaspoons?|tsps?)$/i, 'tsp', 1],
  [/^(ounces?|oz)$/i, 'oz', 1],
  [/^(pounds?|lbs?)$/i, 'oz', 16],
  [/^(grams?|g|gr)$/i, 'g', 1],
  [/^(kilograms?|kg)$/i, 'g', 1000],
  [/^(milliliters?|millilitres?|ml)$/i, 'ml', 1],
  [/^(liters?|litres?|l)$/i, 'ml', 1000],
  [/^(servings?)$/i, 'serving', 1]
];

const GRAMS: Partial<Record<Unit, number>> = { g: 1, oz: 28.35, ml: 1, cup: 240, tbsp: 15, tsp: 5 };

function parseNumber(tok: string): number | null {
  const t = tok.trim();
  if (UNICODE_FRAC[t] !== undefined) return UNICODE_FRAC[t];
  const mixedUni = t.match(/^(\d+)([¼½¾⅓⅔⅛⅜⅝⅞])$/);
  if (mixedUni) return Number(mixedUni[1]) + UNICODE_FRAC[mixedUni[2]];
  const frac = t.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[2]) ? Number(frac[1]) / Number(frac[2]) : null;
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  return null;
}

/** "1 1/2 cups rolled oats, divided" -> { qty: 1.5, unit: 'cup', name: 'Rolled oats' } */
export function parseIngredient(line: string): Omit<Ingredient, 'id'> | null {
  let s = line
    .replace(/^[\s•*·\-–—▢□☐]+/, '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/(\d)([¼½¾⅓⅔⅛⅜⅝⅞])/g, '$1 $2')
    .replace(/(\d)\s*-\s*\d+(\.\d+)?/, '$1') // "2-3" -> 2
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) return null;
  // Split unicode fractions glued to the unit, e.g. "½cup".
  s = s.replace(/([¼½¾⅓⅔⅛⅜⅝⅞])(?=[a-z])/gi, '$1 ');
  const toks = s.split(' ');
  let qty = 0;
  let i = 0;
  while (i < toks.length) {
    const n = parseNumber(toks[i]);
    if (n === null) break;
    qty += n;
    i++;
  }
  let unit: Unit = 'each';
  let mult = 1;
  if (i < toks.length) {
    const word = toks[i].replace(/[.,]$/, '');
    const hit = UNIT_WORDS.find(([re]) => re.test(word));
    if (hit && qty > 0) {
      unit = hit[1];
      mult = hit[2];
      i++;
      if (toks[i]?.toLowerCase() === 'of') i++;
    }
  }
  let name = toks.slice(i).join(' ');
  name = name.split(/,| - /)[0].trim(); // drop prep notes like ", chopped"
  name = name.replace(/^(of|a|an)\s+/i, '');
  if (!name) return null;
  name = name.charAt(0).toUpperCase() + name.slice(1);
  const q = qty > 0 ? +(qty * mult).toFixed(3) : 1;
  const grams = GRAMS[unit] ? Math.round(q * GRAMS[unit]!) : undefined;
  return { name, qty: q, unit, grams };
}

// ---------- guesses ----------

export function guessMethod(text: string): Method {
  const t = text.toLowerCase();
  if (/air[\s-]?fr(y|ie)/.test(t)) return 'Air fryer';
  if (/microwave/.test(t)) return 'Microwave';
  if (/\b(skillet|saucepan|pan|pot|boil|simmer|saut[eé]|fry|stove|stovetop|bake|oven|roast|broil)\b/.test(t)) return 'Stove';
  if (/\b(chop|dice|slice|mince|salad|toss)\w*/.test(t)) return 'Chopping';
  return 'No cook';
}

export function guessTypes(text: string): MealType[] {
  const t = text.toLowerCase();
  const out: MealType[] = [];
  if (/\b(breakfast|brunch|oats|oatmeal|pancake|waffle|smoothie|granola|eggs? benedict)\b/.test(t)) out.push('Breakfast');
  if (/\b(lunch|sandwich|wrap)\b/.test(t)) out.push('Lunch');
  if (/\b(dinner|supper|main course|entree)\b/.test(t)) out.push('Dinner');
  if (/\b(snack|appetizer|dip|bites)\b/.test(t)) out.push('Snack');
  return MEAL_TYPES.filter((x) => out.includes(x));
}

/** ISO 8601 duration "PT1H15M" -> 75 */
export function isoMinutes(d: unknown): number {
  if (typeof d !== 'string') return 0;
  const m = d.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i);
  if (!m) return 0;
  return Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

function build(name: string, ingredientLines: string[], steps: string[], mins: number, hint = ''): Draft {
  const ingredients = ingredientLines
    .map(parseIngredient)
    .filter((x): x is Omit<Ingredient, 'id'> => !!x)
    .map((x) => ({ ...x, id: uid() }));
  const all = [name, hint, ...steps].join(' ');
  return {
    name: name.trim(),
    types: guessTypes(`${name} ${hint}`),
    method: guessMethod(all),
    mins: Math.min(60, Math.max(0, Math.round(mins || 0))),
    ingredients,
    steps: steps.map((s) => s.trim()).filter(Boolean)
  };
}

// ---------- pasted text ----------

const ING_HEAD = /^(ingredients?|you('ll)? need|what you need)\s*:?\s*$/i;
const STEP_HEAD = /^(instructions?|directions?|method|steps?|preparation|how to make( it)?)\s*:?\s*$/i;
const NOTE_HEAD = /^(notes?|nutrition|tips?)\s*:?\s*$/i;
const LOOKS_LIKE_ING = /^[\s•*·\-–—▢□☐]*([\d¼½¾⅓⅔⅛⅜⅝⅞]|a |an |pinch|dash|handful)/i;

/** Turn a pasted recipe (any rough format) into a recipe draft. */
export function parseRecipeText(text: string): Draft {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return build('', [], [], 0);
  const name = lines[0].replace(/^#+\s*/, '');
  const rest = lines.slice(1);
  const ing: string[] = [];
  const steps: string[] = [];
  let section: 'ing' | 'steps' | 'notes' | null = null;
  let mins = 0;
  for (const l of rest) {
    if (ING_HEAD.test(l)) { section = 'ing'; continue; }
    if (STEP_HEAD.test(l)) { section = 'steps'; continue; }
    if (NOTE_HEAD.test(l)) { section = 'notes'; continue; }
    const time = l.match(/(?:total|prep|cook)?\s*time:?\s*(\d+)\s*(min|minutes|hr|hours?)/i);
    if (time && l.length < 40) {
      mins += Number(time[1]) * (/h/i.test(time[2]) ? 60 : 1);
      continue;
    }
    if (section === 'notes') continue;
    if (section === 'ing') ing.push(l);
    else if (section === 'steps') steps.push(l.replace(/^(step\s*)?\d+[.)]\s*/i, ''));
    else if (LOOKS_LIKE_ING.test(l) && l.length < 80) ing.push(l);
    else steps.push(l.replace(/^(step\s*)?\d+[.)]\s*/i, ''));
  }
  return build(name, ing, steps, mins);
}

// ---------- recipe web pages ----------

interface LdRecipe {
  '@type'?: string | string[];
  name?: string;
  recipeIngredient?: string[];
  recipeInstructions?: unknown;
  totalTime?: string;
  prepTime?: string;
  cookTime?: string;
  recipeCategory?: string | string[];
  keywords?: string | string[];
}

function findRecipe(node: unknown): LdRecipe | null {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const n of node) {
      const r = findRecipe(n);
      if (r) return r;
    }
    return null;
  }
  const o = node as Record<string, unknown>;
  const type = o['@type'];
  if (type === 'Recipe' || (Array.isArray(type) && type.includes('Recipe'))) return o as LdRecipe;
  if (o['@graph']) return findRecipe(o['@graph']);
  return null;
}

function stepsFrom(ins: unknown): string[] {
  if (!ins) return [];
  if (typeof ins === 'string') return ins.split(/\n+|(?<=\.)\s+(?=[A-Z])/).map((s) => s.trim()).filter(Boolean);
  if (Array.isArray(ins)) return ins.flatMap(stepsFrom);
  if (typeof ins === 'object') {
    const o = ins as Record<string, unknown>;
    if (o.itemListElement) return stepsFrom(o.itemListElement);
    if (typeof o.text === 'string') return [o.text.trim()];
  }
  return [];
}

const decode = (s: string) => {
  const el = document.createElement('textarea');
  el.innerHTML = s;
  return el.value;
};

/** Read the recipe out of a web page's HTML (most recipe sites publish schema.org Recipe data). */
export function parseRecipeHtml(html: string, decodeEntities: (s: string) => string = decode): Draft | null {
  const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  for (const b of blocks) {
    let data: unknown;
    try {
      data = JSON.parse(b.trim());
    } catch {
      continue;
    }
    const r = findRecipe(data);
    if (!r) continue;
    const mins = isoMinutes(r.totalTime) || isoMinutes(r.prepTime) + isoMinutes(r.cookTime);
    const hint = [r.recipeCategory, r.keywords].flat().filter(Boolean).join(' ');
    return build(decodeEntities(r.name ?? ''), (r.recipeIngredient ?? []).map(decodeEntities), stepsFrom(r.recipeInstructions).map(decodeEntities), mins, hint);
  }
  return null;
}

// Recipe sites don't let other websites read their pages directly, so the page is
// fetched through a public pass-through service. Try a couple in case one is down.
const PROXIES = [(u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`, (u: string) => `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(u)}`];

export async function importFromUrl(url: string): Promise<Draft> {
  let lastErr = 'Could not open that page.';
  for (const p of PROXIES) {
    try {
      const res = await fetch(p(url));
      if (!res.ok) continue;
      const html = await res.text();
      const r = parseRecipeHtml(html);
      if (r && (r.ingredients.length || r.steps?.length)) return r;
      lastErr = "Couldn't find a recipe on that page.";
    } catch {
      /* try the next one */
    }
  }
  throw new Error(`${lastErr} Try copying the recipe text and using Paste text instead.`);
}
