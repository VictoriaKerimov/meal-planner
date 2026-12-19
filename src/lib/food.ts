// Rough food knowledge used to guess where something lives, how long it lasts,
// and what spending category it is. Everything guessed here can be edited in the app.

export type Location = 'Fridge' | 'Freezer' | 'Shelf';
export type Category = 'Produce' | 'Protein' | 'Rice, grains & cans' | 'Dairy' | 'Snacks' | 'Drinks' | 'Household' | 'Other';

interface Rule {
  words: string[];
  days: number; // typical days it stays good after buying
  where: Location;
  cat: Category;
}

// Order matters: first match wins, so more specific words go first.
const RULES: Rule[] = [
  { words: ['frozen', 'ice cream'], days: 180, where: 'Freezer', cat: 'Other' },
  { words: ['paper towel', 'toilet', 'tissue', 'soap', 'detergent', 'sponge', 'trash bag', 'foil', 'plastic wrap', 'napkin', 'shampoo', 'toothpaste', 'bleach', 'cleaner'], days: 9999, where: 'Shelf', cat: 'Household' },
  { words: ['rotisserie'], days: 4, where: 'Fridge', cat: 'Protein' },
  { words: ['chicken', 'turkey', 'beef', 'pork', 'steak', 'ground', 'sausage', 'bacon'], days: 2, where: 'Fridge', cat: 'Protein' },
  { words: ['salmon', 'tuna steak', 'shrimp', 'fish', 'tilapia', 'cod'], days: 2, where: 'Fridge', cat: 'Protein' },
  { words: ['tofu', 'tempeh'], days: 7, where: 'Fridge', cat: 'Protein' },
  { words: ['egg'], days: 28, where: 'Fridge', cat: 'Protein' },
  { words: ['deli', 'ham', 'salami', 'turkey slices'], days: 5, where: 'Fridge', cat: 'Protein' },
  { words: ['milk', 'oat milk', 'almond milk'], days: 7, where: 'Fridge', cat: 'Dairy' },
  { words: ['yogurt', 'yoghurt'], days: 14, where: 'Fridge', cat: 'Dairy' },
  { words: ['feta', 'mozzarella', 'ricotta', 'cottage', 'cream cheese'], days: 10, where: 'Fridge', cat: 'Dairy' },
  { words: ['cheese', 'cheddar', 'parmesan'], days: 21, where: 'Fridge', cat: 'Dairy' },
  { words: ['butter'], days: 30, where: 'Fridge', cat: 'Dairy' },
  { words: ['cream', 'sour cream'], days: 10, where: 'Fridge', cat: 'Dairy' },
  { words: ['berries', 'berry', 'strawberr', 'raspberr', 'blueberr', 'blackberr'], days: 4, where: 'Fridge', cat: 'Produce' },
  { words: ['spinach', 'lettuce', 'romaine', 'arugula', 'greens', 'kale', 'salad mix', 'spring mix'], days: 5, where: 'Fridge', cat: 'Produce' },
  { words: ['cilantro', 'parsley', 'basil', 'mint', 'herb', 'dill'], days: 5, where: 'Fridge', cat: 'Produce' },
  { words: ['avocado'], days: 4, where: 'Shelf', cat: 'Produce' },
  { words: ['banana'], days: 5, where: 'Shelf', cat: 'Produce' },
  { words: ['mushroom'], days: 5, where: 'Fridge', cat: 'Produce' },
  { words: ['cucumber', 'zucchini', 'pepper', 'broccoli', 'cauliflower', 'green bean', 'asparagus', 'celery'], days: 6, where: 'Fridge', cat: 'Produce' },
  { words: ['tomato'], days: 5, where: 'Shelf', cat: 'Produce' },
  { words: ['carrot', 'cabbage', 'beet'], days: 21, where: 'Fridge', cat: 'Produce' },
  { words: ['apple', 'orange', 'lemon', 'lime', 'grapefruit', 'clementine'], days: 14, where: 'Fridge', cat: 'Produce' },
  { words: ['grape', 'peach', 'pear', 'plum', 'mango', 'pineapple', 'melon', 'kiwi'], days: 5, where: 'Fridge', cat: 'Produce' },
  { words: ['potato', 'sweet potato', 'onion', 'garlic', 'squash'], days: 30, where: 'Shelf', cat: 'Produce' },
  { words: ['hummus', 'salsa', 'guacamole', 'pesto'], days: 7, where: 'Fridge', cat: 'Other' },
  { words: ['bread', 'bagel', 'bun', 'roll', 'pita', 'naan'], days: 6, where: 'Shelf', cat: 'Rice, grains & cans' },
  { words: ['tortilla', 'wrap'], days: 14, where: 'Fridge', cat: 'Rice, grains & cans' },
  { words: ['rice', 'pasta', 'spaghetti', 'penne', 'rotini', 'macaroni', 'elbows', 'linguine', 'fettuccine', 'farfalle', 'rigatoni', 'ziti', 'lasagna', 'orzo', 'shells', 'buckwheat', 'quinoa', 'oats', 'oatmeal', 'flour', 'noodle', 'couscous', 'cereal', 'cheerios', 'granola'], days: 180, where: 'Shelf', cat: 'Rice, grains & cans' },
  { words: ['canned', 'beans', 'chickpea', 'lentil', 'soup', 'tuna', 'broth', 'sauce', 'marinara', 'tomato paste'], days: 365, where: 'Shelf', cat: 'Rice, grains & cans' },
  { words: ['chips', 'cracker', 'cookie', 'pretzel', 'popcorn', 'chocolate', 'candy', 'bar', 'nuts', 'almond', 'peanut', 'trail mix'], days: 90, where: 'Shelf', cat: 'Snacks' },
  { words: ['juice', 'soda', 'water', 'seltzer', 'coffee', 'tea', 'kombucha'], days: 120, where: 'Shelf', cat: 'Drinks' },
  { words: ['oil', 'vinegar', 'honey', 'syrup', 'salt', 'spice', 'ketchup', 'mustard', 'mayo', 'dressing', 'hot sauce', 'soy sauce', 'peanut butter', 'jam', 'sugar', 'vinaigrette', 'cinnamon', 'vanilla', 'baking', 'seasoning', 'powder', 'glaze'], days: 365, where: 'Shelf', cat: 'Other' }
];

const DEFAULT: Rule = { words: [], days: 10, where: 'Fridge', cat: 'Other' };

export function normalize(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z\s&]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function ruleFor(name: string): Rule {
  const n = normalize(name);
  for (const r of RULES) {
    if (r.words.some((w) => new RegExp('\\b' + w).test(n))) return r;
  }
  return DEFAULT;
}

/** Cooked food and leftovers keep 3 to 4 days in the fridge (USDA). */
export const PREPARED_DAYS = 4;

/** Names that sound already cooked or made, like "Cooked rice" or "Leftover pasta". */
export function looksPrepared(name: string): boolean {
  return /\b(cooked|leftovers?|prepared|homemade|meal prep|rotisserie|hard[- ]?boiled|boiled|baked|roasted|grilled|fried|scrambled)\b/i.test(name);
}

export function guessShelfDays(name: string): number {
  return ruleFor(name).days;
}

export function guessLocation(name: string): Location {
  return ruleFor(name).where;
}

export function guessCategory(name: string): Category {
  return ruleFor(name).cat;
}

/** Store sections, in the order you'd walk a typical grocery store. */
export const AISLES = ['Produce', 'Meat & fish', 'Dairy & eggs', 'Bread', 'Grains, pasta & cereal', 'Canned & jarred', 'Snacks', 'Sauces, spices & baking', 'Frozen', 'Drinks', 'Household', 'Other'] as const;
export type Aisle = (typeof AISLES)[number];

/** Which store section a shopping list line belongs to ("Eggs, 1 dozen (you'll use 2)" -> Dairy & eggs). */
export function aisleFor(line: string): Aisle {
  const name = line.split(/[,(]/)[0];
  const n = normalize(name);
  const has = (...w: string[]) => w.some((x) => new RegExp('\\b' + x).test(n));
  if (has('frozen', 'ice cream')) return 'Frozen';
  const r = ruleFor(name);
  if (r === DEFAULT) return 'Other';
  switch (r.cat) {
    case 'Produce':
      return 'Produce';
    case 'Protein':
      return has('egg') ? 'Dairy & eggs' : 'Meat & fish';
    case 'Dairy':
      return 'Dairy & eggs';
    case 'Rice, grains & cans':
      if (has('bread', 'bagel', 'bun', 'roll', 'pita', 'naan', 'tortilla', 'wrap')) return 'Bread';
      if (has('canned', 'beans', 'chickpea', 'lentil', 'soup', 'tuna', 'broth', 'sauce', 'tomato paste')) return 'Canned & jarred';
      return 'Grains, pasta & cereal';
    case 'Snacks':
      return 'Snacks';
    case 'Drinks':
      return 'Drinks';
    case 'Household':
      return 'Household';
    default:
      return has('hummus', 'salsa', 'guacamole', 'pesto') ? 'Produce' : 'Sauces, spices & baking';
  }
}

export function isHousehold(name: string): boolean {
  return ruleFor(name).cat === 'Household';
}

/** Never-really-expires items (oil, rice, cans, household) don't need a best-by date. */
export function isLongLasting(name: string): boolean {
  return guessShelfDays(name) >= 120;
}

const singular = (w: string) => (w.length > 3 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('es') && /(o|s|x|ch|sh)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

const STOP = new Set(['the', 'and', 'of', 'a', 'fresh', 'organic', 'large', 'small', 'plain', 'nonfat', 'lowfat', 'low', 'fat', 'whole', 'baby', 'lb', 'oz', 'pk', 'ct', 'bag', 'box', 'tub', 'pint', '&']);

function keyWords(name: string): string[] {
  return normalize(name)
    .split(' ')
    .filter((w) => w && !STOP.has(w))
    .map(singular);
}

/**
 * Loose match between two food names, e.g. "Baby spinach 5oz" ~ "Spinach",
 * "Rotisserie chicken" ~ "Chicken". True when every key word of the shorter
 * name appears in the longer one.
 */
export function sameFood(a: string, b: string): boolean {
  const ka = keyWords(a);
  const kb = keyWords(b);
  if (!ka.length || !kb.length) return false;
  const [short, long] = ka.length <= kb.length ? [ka, kb] : [kb, ka];
  return short.every((w) => long.includes(w));
}

/** Title-case a messy receipt line: "BABY SPINACH 5OZ" -> "Baby spinach 5oz" */
export function tidyName(raw: string): string {
  const s = raw.replace(/\s+/g, ' ').trim().toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ---- Shopping list names ----------------------------------------------------

/** Things that never go on a shopping list. */
const NOT_BOUGHT = /^(water|hot water|cold water|warm water|boiling water|ice|ice cubes|crushed ice)$/i;

/** Prepared forms that become a different store item: [pattern, store name, amount factor]. */
const BASIC_FORMS: [RegExp, string, number?][] = [
  [/^(hard[- ]boiled|soft[- ]boiled|boiled|poached|scrambled|fried|beaten) eggs?$|^eggs?$|^egg (yolks?|whites?)$/i, 'Eggs'],
  [/^cooked (lean )?ground beef/i, 'Lean ground beef (93/7)', 1.3],
  [/^(cooked|steamed) (white )?rice$/i, 'White rice', 1 / 3],
  [/^cooked buckwheat$/i, 'Buckwheat groats', 0.4],
  [/^cooked bacon/i, 'Bacon'],
  [/^bacon slices?$/i, 'Bacon'],
  [/^cooked sausage links?$/i, 'Sausage links'],
  [/^cooked (pasta|spaghetti|noodles)$/i, 'Pasta', 0.5],
  [/^(chopped|shredded) romaine$|^romaine (leaves|leaf|hearts?)$/i, 'Romaine'],
  [/^lettuce (leaf|leaves)$/i, 'Lettuce'],
  [/^butter lettuce leaves$/i, 'Butter lettuce'],
  [/^cooked shrimp$/i, 'Cooked shrimp'],
  [/^(chopped |diced )?tomato(es)?$|^tomato slices$|^diced tomatoes$/i, 'Tomatoes'],
  [/^(thick |toasted )?bread slices?(, cubed)?$/i, 'Bread'],
  [/^graham cracker sheets?(, crushed)?$/i, 'Graham crackers'],
  [/^pre-sliced apples$/i, 'Apples'],
  [/^frozen banana$/i, 'Banana']
];

/** Words describing how food was prepped, dropped from the shopping name. */
const PREP_WORDS = /^(chopped|diced|sliced|halved|cubed|crushed|melted|softened|beaten|toasted|minced|mashed|cooked|peeled|grated|quartered)\s+/i;
const PREP_TAIL = /,\s*(sliced|diced|chopped|halved|cubed|crushed|melted|softened|drained|rinsed|mashed|peeled|cooked|in the husk|at room temperature)$/i;

/**
 * The plain store name for a recipe ingredient ("Hard-boiled eggs" -> "Eggs"),
 * or null for things you don't buy, like water. `factor` turns a cooked amount
 * into a raw one (1 cup cooked rice is about 1/3 cup dry).
 */
export function shoppingName(name: string): { name: string; factor: number } | null {
  const n = name.trim();
  if (NOT_BOUGHT.test(n)) return null;
  for (const [re, store, factor] of BASIC_FORMS) if (re.test(n)) return { name: store, factor: factor ?? 1 };
  let s = n.replace(PREP_TAIL, '');
  while (PREP_WORDS.test(s)) s = s.replace(PREP_WORDS, '');
  s = s.trim();
  return { name: s.charAt(0).toUpperCase() + s.slice(1), factor: 1 };
}
