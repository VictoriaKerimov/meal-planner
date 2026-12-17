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
  { words: ['rice', 'pasta', 'quinoa', 'oats', 'oatmeal', 'flour', 'noodle', 'couscous', 'cereal', 'granola'], days: 180, where: 'Shelf', cat: 'Rice, grains & cans' },
  { words: ['canned', 'beans', 'chickpea', 'lentil', 'soup', 'tuna', 'broth', 'sauce', 'tomato paste'], days: 365, where: 'Shelf', cat: 'Rice, grains & cans' },
  { words: ['chips', 'cracker', 'cookie', 'pretzel', 'popcorn', 'chocolate', 'candy', 'bar', 'nuts', 'almond', 'peanut', 'trail mix'], days: 90, where: 'Shelf', cat: 'Snacks' },
  { words: ['juice', 'soda', 'water', 'seltzer', 'coffee', 'tea', 'kombucha'], days: 120, where: 'Shelf', cat: 'Drinks' },
  { words: ['oil', 'vinegar', 'honey', 'syrup', 'salt', 'spice', 'ketchup', 'mustard', 'mayo', 'dressing', 'hot sauce', 'soy sauce', 'peanut butter', 'jam', 'sugar'], days: 365, where: 'Shelf', cat: 'Other' }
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

export function guessShelfDays(name: string): number {
  return ruleFor(name).days;
}

export function guessLocation(name: string): Location {
  return ruleFor(name).where;
}

export function guessCategory(name: string): Category {
  return ruleFor(name).cat;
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
