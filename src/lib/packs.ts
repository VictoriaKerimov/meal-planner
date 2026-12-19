import type { Unit } from '../store';
import { formatQty } from './recipes';

/**
 * How things are sold at the store, so the shopping list says what to buy
 * ("Tomatoes, 2") and not just what the meals use ("1½ tomatoes").
 * Sizes say how much of each unit family one pack holds.
 */
interface Pack {
  /** Text for n packs, like "1 dozen" or "2 heads". Leave out for loose items ("Tomatoes, 2"). */
  label?: (n: number) => string;
  /** Fresh produce bought by eye: just say how much the meals use. */
  produce?: boolean;
  each?: number;
  cup?: number;
  oz?: number;
}

const p = (one: string, many: string) => (n: number) => `${n} ${n === 1 ? one : many}`;
const sized = (size: string, what: string) => (n: number) => (n === 1 ? `${size} ${what}` : `${n} × ${size} ${what}s`);
const ONE_JAR: Pack = { label: () => '1 jar' };
const ONE_BOTTLE: Pack = { label: () => '1 bottle' };

const PACKS: [RegExp, Pack][] = [
  [/^eggs?$/i, { label: p('dozen', 'dozen'), each: 12 }],
  // Loose produce: buy whole ones. Cups say about how much one gives you.
  [/^(roma )?tomato(es)?$/i, { each: 1, cup: 1 }],
  [/^cherry tomatoes$/i, { produce: true }],
  [/^cucumbers?$/i, { each: 1, cup: 1.5 }],
  [/^(red |yellow |white )?onions?$/i, { each: 1, cup: 1 }],
  [/^green onions?$/i, { produce: true }],
  [/^carrots?$/i, { each: 1, cup: 0.5 }],
  [/^baby carrots$/i, { produce: true }],
  [/^celery$/i, { produce: true }],
  [/^apples?$/i, { each: 1, cup: 1.25 }],
  [/^bananas?$/i, { each: 1, cup: 1 }],
  [/^avocados?$/i, { each: 1, cup: 0.75 }],
  [/^kiwis?$/i, { each: 1, cup: 0.5 }],
  [/^lemons?$/i, { each: 1 }],
  [/^romaine$/i, { label: p('head', 'heads'), cup: 6, each: 1 }],
  [/^(iceberg |butter )?lettuce$/i, { label: p('head', 'heads'), cup: 6, each: 1 }],
  [/^strawberries$/i, { produce: true }],
  [/^(raspberries|blackberries|blueberries|mixed berries)$/i, { produce: true }],
  [/^(red |green )?grapes$/i, { produce: true }],
  [/^frozen .*$/i, { label: sized('16 oz', 'bag'), cup: 3.5, oz: 16 }],
  [/^pineapple chunks$/i, { produce: true }],
  // Dairy
  [/milk$/i, { label: (n) => (n === 1 ? 'half gallon' : `${n} half gallons`), cup: 8 }],
  [/greek yogurt$/i, { label: sized('32 oz', 'tub'), cup: 4, oz: 32 }],
  [/cottage cheese$/i, { label: sized('16 oz', 'tub'), cup: 2, oz: 16 }],
  [/^butter$/i, { label: (n) => `${n * 4} sticks`, cup: 2, oz: 16 }],
  [/^feta$/i, { label: sized('6 oz', 'container'), cup: 1.5, oz: 6 }],
  [/parmesan$/i, { label: sized('8 oz', 'bag'), cup: 2, oz: 8 }],
  [/^shredded /i, { label: sized('8 oz', 'bag'), cup: 2, oz: 8 }],
  [/^(cheddar|cheddar cubes|mozzarella)$/i, { label: sized('8 oz', 'block'), cup: 2, oz: 8 }],
  [/(cheese|provolone|cheddar|american).*slices?$|^cheese slice$/i, { label: sized('12-slice', 'pack'), each: 12 }],
  [/^string cheese/i, { label: sized('12-stick', 'pack'), each: 12 }],
  [/cream cheese$/i, { label: sized('8 oz', 'block'), cup: 1, oz: 8 }],
  [/^sour cream$/i, { label: sized('16 oz', 'tub'), cup: 2, oz: 16 }],
  [/^(whipped cream|whipped topping)$/i, { label: p('tub', 'tubs'), cup: 3 }],
  // Meat and fish
  [/ground beef/i, { label: sized('1 lb', 'pack'), oz: 16 }],
  [/shrimp$/i, { label: sized('1 lb', 'bag'), oz: 16, each: 30 }],
  [/^bacon$/i, { label: sized('12 oz', 'pack'), each: 14, oz: 12 }],
  [/sausage links$/i, { label: sized('10-link', 'pack'), each: 10 }],
  // Grains and bread
  [/^(white |brown )?rice$/i, { label: sized('2 lb', 'bag'), cup: 4.5, oz: 32 }],
  [/^buckwheat groats$/i, { label: sized('1 lb', 'bag'), cup: 2.7, oz: 16 }],
  [/^rolled oats$/i, { label: sized('18 oz', 'canister'), cup: 6, oz: 18 }],
  [/^cheerios$/i, { label: sized('12 oz', 'box'), cup: 12, oz: 12 }],
  [/^rice cereal$/i, { label: sized('12 oz', 'box'), cup: 12, oz: 12 }],
  [/^granola$/i, { label: sized('12 oz', 'bag'), cup: 3, oz: 12 }],
  [/^(pasta|spaghetti|elbow macaroni|egg noodles|penne)$/i, { label: sized('1 lb', 'box'), cup: 4, oz: 16 }],
  [/^bread$/i, { label: p('loaf', 'loaves'), each: 20 }],
  [/tortillas?$/i, { label: sized('8-count', 'pack'), each: 8 }],
  [/^rice cakes?$/i, { label: sized('14-count', 'pack'), each: 14 }],
  [/^hamburger buns?$/i, { label: sized('8-count', 'pack'), each: 8 }],
  [/^refrigerated biscuits$/i, { label: p('can', 'cans'), each: 8 }],
  [/^(crackers|tortilla chips)$/i, { label: p('box', 'boxes'), cup: 8, oz: 9 }],
  [/^graham crackers$/i, { label: p('box', 'boxes'), each: 27 }],
  [/breadcrumbs$/i, ONE_JAR],
  // Sauces, nuts, sweets
  [/(vinaigrette|dressing)$/i, { label: sized('16 oz', 'bottle'), cup: 2 }],
  [/^(marinara|marinara sauce|pizza sauce)$/i, { label: sized('24 oz', 'jar'), cup: 3, oz: 24 }],
  [/^salsa$/i, { label: sized('16 oz', 'jar'), cup: 2, oz: 16 }],
  [/^honey$/i, { label: sized('12 oz', 'bottle'), cup: 1, oz: 12 }],
  [/^(almonds|walnuts|pecans|peanuts|candied pecans)$/i, { label: sized('8 oz', 'bag'), cup: 2, oz: 8 }],
  [/chocolate chips$/i, { label: sized('12 oz', 'bag'), cup: 2, oz: 12 }],
  [/^(chia seeds|ground flaxseed)$/i, { label: p('bag', 'bags'), cup: 2 }],
  [/protein powder$/i, { label: p('tub', 'tubs'), cup: 10 }],
  [/^(mini )?marshmallows$|^large marshmallow$/i, { label: p('bag', 'bags'), cup: 5, each: 30 }],
  // Pantry staples you buy one of and keep
  [/^(salt|pepper|black pepper|cinnamon|garlic powder|onion powder|italian seasoning|chili powder|cumin|dried .*|red pepper flakes|everything seasoning|taco seasoning|baking powder|baking soda|cocoa powder|vanilla extract)$/i, ONE_JAR],
  [/(oil|vinegar|glaze|soy sauce|lemon juice|maple syrup|buffalo sauce|teriyaki sauce)$/i, ONE_BOTTLE],
  [/^(sugar|brown sugar|powdered sugar|flour|cornstarch)$/i, { label: () => '1 bag' }]
];

/** Turn an amount into cups or ounces so it can be compared with a pack. */
function toFamily(units: Partial<Record<Unit, number>>) {
  let cup = 0;
  let oz = 0;
  let each = 0;
  let other = false;
  for (const [u, q] of Object.entries(units) as [Unit, number][]) {
    if (u === 'cup') cup += q;
    else if (u === 'tbsp') cup += q / 16;
    else if (u === 'tsp') cup += q / 48;
    else if (u === 'ml') cup += q / 240;
    else if (u === 'oz') oz += q;
    else if (u === 'g') oz += q / 28.35;
    else if (u === 'each') each += q;
    else other = true;
  }
  return { cup, oz, each, other };
}

/** What the meals use, in recipe terms: "1½", "4 cups", "2 tbsp". */
function useText(units: Partial<Record<Unit, number>>, meals: number): string {
  const parts = (Object.entries(units) as [Unit, number][]).map(([u, q]) => {
    if (u === 'each') return formatQty(q);
    if (u === 'serving') return `${formatQty(q)} serving${q === 1 ? '' : 's'}`;
    const plural = q > 1 && u === 'cup' ? 'cups' : u;
    return `${formatQty(q)} ${plural}`;
  });
  return parts.length ? parts.join(' + ') : `${meals} meal${meals === 1 ? '' : 's'}`;
}

/**
 * Shopping list line: what to buy, then what the meals use.
 * "Tomatoes, 2 (you'll use 1½)", "Eggs, 1 dozen (you'll use 2)".
 */
export function shopLabel(name: string, units: Partial<Record<Unit, number>>, meals: number): string {
  const pack = PACKS.find(([re]) => re.test(name))?.[1];
  const use = useText(units, meals);
  const paren = Object.keys(units).length ? `(you'll use ${use})` : `(for ${use})`;
  const amt = toFamily(units);
  if (pack?.produce) return `${name} ${paren}`;

  if (!pack) {
    // Unknown item: whole ones for counts, otherwise the recipe amount.
    if (!amt.other && amt.each && !amt.cup && !amt.oz) {
      const buy = Math.ceil(amt.each - 0.01);
      return `${name}, ${buy} ${paren}`;
    }
    return `${name}, ${use}`;
  }

  // How many packs (or whole items) cover each part of the need.
  let n = 0;
  let known = false;
  const need = (q: number, per?: number) => {
    if (!q) return;
    if (per) {
      n += q / per;
      known = true;
    }
  };
  need(amt.each, pack.each);
  need(amt.cup, pack.cup);
  need(amt.oz, pack.oz);
  const count = known ? Math.max(1, Math.ceil(n - 0.01)) : 1;

  if (!pack.label) {
    // Loose items like tomatoes: "Tomatoes, 2 (you'll use 1½)".
    return `${name}, ${count} ${paren}`;
  }
  return `${name}, ${pack.label(count)} ${paren}`;
}

const FRAC: Record<string, number> = { '¼': 0.25, '⅓': 1 / 3, '½': 0.5, '⅔': 2 / 3, '¾': 0.75 };
const parseQty = (q: string) => {
  const m = q.match(/^(\d+(?:\.\d+)?)?([¼⅓½⅔¾])?$/);
  if (!m || (!m[1] && !m[2])) return null;
  return (m[1] ? Number(m[1]) : 0) + (m[2] ? FRAC[m[2]] : 0);
};

/**
 * Rewrite a meal line saved in the old format ("Hard-boiled eggs, 2",
 * "Romaine, 4 cup", "Salsa, for 2 meals") in store terms. Returns null for
 * things that shouldn't be on the list (water), and the line unchanged when
 * it's already new or doesn't look like an old line.
 */
export function relabelOldLine(line: string, toStore: (name: string) => { name: string; factor: number } | null): string | null {
  if (line.includes("(you'll use")) return line;
  const meals = line.match(/^(.*), for (\d+) meals?$/);
  const amt = line.match(/^(.*), (\S+)(?: (g|oz|ml|cup|tbsp|tsp|serving))?$/);
  const raw = meals ? meals[1] : amt ? amt[1] : line;
  const shop = toStore(raw);
  if (!shop) return null;
  if (meals) return shopLabel(shop.name, {}, Number(meals[2]));
  const q = amt ? parseQty(amt[2]) : null;
  if (!amt || q === null) return line;
  const unit = (amt[3] ?? 'each') as Unit;
  return shopLabel(shop.name, { [unit]: q * shop.factor }, 1);
}
