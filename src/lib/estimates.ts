import type { Ingredient, Nutrients } from '../store';
import { GRAMS_PER } from './recipes';

// Rough nutrition per 100 g for common foods (typical USDA values), used to fill in
// an estimate when an ingredient has no looked-up nutrition yet.
// [calories, protein g, carbs g, fat g, fiber g, sodium mg, grams per "each"]
type Row = [RegExp, number, number, number, number, number, number, number?];

const ROWS: Row[] = [
  // ---- specific names first (they contain words like "rice", "egg" or "beef")
  [/balsamic vinaigrette/, 300, 0.2, 13, 27, 0, 500],
  [/cauliflower rice/, 25, 1.9, 5, 0.3, 2, 30],
  [/rice cake/, 387, 8, 82, 3, 4, 30, 9],
  [/egg roll wrapper|wonton wrapper/, 290, 10, 58, 1.5, 2, 560, 25],
  [/protein powder/, 400, 78, 10, 6, 2, 300, 30],
  [/cheerios/, 376, 12, 74, 6, 10, 500],
  [/jerky/, 280, 33, 11, 7, 1, 1800],
  [/broth|stock/, 6, 1, 0.4, 0.2, 0, 340],
  [/cooked lean ground beef/, 200, 27, 0, 10, 0, 75],
  [/93\/7|lean ground beef/, 152, 21, 0, 7, 0, 66],
  [/shrimp/, 99, 24, 0.2, 0.3, 0, 111, 12],
  [/low-carb tortilla/, 180, 12, 40, 6, 28, 700, 45],
  [/cocktail sauce/, 100, 1, 23, 0.5, 1, 1200],
  [/pear/, 57, 0.4, 15, 0.1, 3, 1, 180],
  [/ginger/, 335, 9, 72, 4, 14, 27],
  // ---- dressings, sauces, condiments (before plain words like "ranch"/"cheese")
  [/thousand island/, 370, 1, 15, 35, 0.8, 950],
  [/caesar dressing/, 540, 2, 3, 58, 0, 1100],
  [/ranch/, 430, 1, 6, 44, 0, 900],
  [/poppyseed dressing|poppy seed dressing/, 400, 1, 20, 35, 0, 600],
  [/italian dressing/, 240, 0.4, 10, 22, 0, 1400],
  [/buffalo sauce|hot sauce/, 30, 1, 3, 2, 1, 2900],
  [/teriyaki/, 90, 6, 16, 0, 0, 3800],
  [/soy sauce/, 55, 8, 5, 0.6, 0.8, 5500],
  [/worcestershire/, 80, 0, 20, 0, 0, 1000],
  [/marinara|pasta sauce|pizza sauce/, 50, 1.5, 8, 1.5, 2, 430],
  [/salsa/, 36, 1.5, 7, 0.2, 2, 700],
  [/ketchup/, 100, 1, 26, 0.1, 0.3, 900],
  [/mayo|mayonnaise/, 680, 1, 1, 75, 0, 630],
  [/dijon|mustard/, 65, 4, 5, 4, 3, 1100],
  [/relish/, 130, 0.4, 35, 0.5, 1, 800],
  [/balsamic glaze/, 250, 0.5, 60, 0, 0, 30],
  [/vinegar/, 20, 0, 1, 0, 0, 5],
  [/jam|jelly|preserves/, 270, 0.4, 69, 0.1, 1, 30],
  [/pie filling/, 130, 0.3, 32, 0.1, 1, 30],
  [/honey/, 304, 0.3, 82, 0, 0.2, 4],
  [/maple syrup|syrup/, 260, 0, 67, 0.1, 0, 12],
  [/powdered sugar/, 389, 0, 100, 0, 0, 2],
  [/brown sugar/, 380, 0.1, 98, 0, 0, 28],
  [/sugar/, 387, 0, 100, 0, 0, 1],
  [/peanut butter/, 590, 25, 20, 50, 6, 430],
  [/hummus/, 166, 8, 14, 10, 6, 380],
  [/pickled jalape|jalape/, 27, 1, 5, 0.7, 3, 1700],
  [/pickle/, 12, 0.5, 2.4, 0.2, 1, 1200],
  [/pudding/, 115, 2, 20, 3, 0, 150],
  [/whipped (cream|topping)/, 260, 2, 13, 23, 0, 30],
  // ---- dairy and eggs
  [/egg yolk/, 320, 16, 3.6, 27, 0, 48, 17],
  [/hard-boiled egg|boiled egg/, 155, 13, 1.1, 11, 0, 124, 50],
  [/beaten egg|\beggs?\b/, 143, 12.6, 0.7, 9.5, 0, 142, 50],
  [/greek yogurt/, 73, 10, 4, 2, 0, 36],
  [/yogurt/, 80, 4, 11, 2, 0, 50],
  [/cottage cheese/, 98, 11, 3.4, 4.3, 0, 360],
  [/cream cheese/, 342, 6, 4, 34, 0, 320],
  [/sour cream/, 198, 2.4, 4.6, 19, 0, 31],
  [/parmesan/, 420, 29, 13, 28, 0, 1500],
  [/feta/, 265, 14, 4, 21, 0, 1100],
  [/blue cheese/, 353, 21, 2.3, 29, 0, 1400],
  [/string cheese|mozzarella/, 300, 22, 2.2, 22, 0, 620, 28],
  [/provolone/, 350, 26, 2, 27, 0, 880, 21],
  [/swiss/, 380, 27, 1.5, 28, 0, 190, 21],
  [/american/, 330, 18, 7, 26, 0, 1500, 21],
  [/cheddar|cheese/, 400, 23, 2, 33, 0, 650, 21],
  [/butter/, 717, 0.9, 0.1, 81, 0, 640],
  [/milk/, 50, 3.4, 4.8, 2, 0, 44],
  // ---- meat and fish
  [/bacon bits/, 470, 33, 2, 37, 0, 2000],
  // raw slices, counted as cooked-and-drained (most fat renders out)
  [/bacon/, 155, 11, 0.5, 12, 0, 600, 28],
  [/sausage/, 300, 13, 2, 27, 0, 800, 25],
  [/ham/, 120, 17, 3, 4, 0, 1200],
  [/deli turkey|turkey slices|sliced turkey/, 105, 17, 3, 2, 0, 1000],
  [/ground turkey/, 150, 20, 0, 8, 0, 70],
  [/ground beef|hamburger patty|beef/, 250, 17, 0, 20, 0, 70],
  [/pork/, 200, 26, 0, 10, 0, 60, 170],
  [/salmon/, 208, 20, 0, 13, 0, 59, 140],
  [/tuna/, 116, 26, 0, 1, 0, 340, 142],
  [/chicken broth|broth|stock/, 6, 1, 0.4, 0.2, 0, 340],
  [/chicken wing/, 200, 18, 0, 14, 0, 80],
  [/chicken/, 165, 31, 0, 3.6, 0, 74, 170],
  // ---- grains, bread, snacks
  [/tortilla chip/, 500, 7, 63, 24, 5, 400],
  [/tortilla/, 310, 8, 50, 8, 3, 600, 70],
  [/hamburger bun|bun\b/, 280, 9, 50, 4, 2, 480, 50],
  [/biscuit/, 330, 6, 45, 14, 1, 1000, 40],
  [/pound cake/, 390, 5, 50, 19, 0.5, 320, 60],
  [/graham/, 430, 7, 77, 10, 3, 470, 14],
  [/vanilla wafer|wafer/, 470, 4, 72, 19, 1, 300, 4],
  [/cracker/, 480, 8, 63, 22, 2, 900, 3.5],
  [/crouton/, 410, 12, 74, 7, 5, 700],
  [/panko|breadcrumb/, 395, 13, 72, 5, 4, 730],
  [/bread|toast/, 265, 9, 49, 3.2, 2.7, 490, 28],
  [/granola/, 470, 10, 64, 20, 6, 30],
  [/rolled oats|oats|oatmeal/, 380, 13, 68, 6.5, 10, 6],
  [/rice cereal/, 380, 7, 87, 1, 1, 600],
  [/microwave rice|cooked rice/, 130, 2.7, 28, 0.3, 0.4, 1],
  [/white rice|rice/, 365, 7, 80, 0.7, 1.3, 5],
  [/cooked buckwheat/, 92, 3.4, 20, 0.6, 2.7, 4],
  [/buckwheat groats/, 343, 13, 72, 3.4, 10, 1],
  [/spaghetti|macaroni|pasta|noodle/, 370, 13, 75, 1.5, 3, 6],
  [/flour/, 364, 10, 76, 1, 2.7, 2],
  [/cornstarch/, 381, 0.3, 91, 0.1, 0.9, 9],
  [/popcorn/, 387, 13, 78, 4.5, 15, 8],
  [/marshmallow/, 318, 1.8, 81, 0.2, 0.1, 80, 7],
  [/chocolate chip|chocolate bar|chocolate/, 500, 5, 63, 28, 6, 15],
  [/cocoa/, 228, 20, 58, 14, 33, 21],
  [/baking powder/, 53, 0, 28, 0, 0.2, 10600],
  // ---- nuts and seeds
  [/candied pecan/, 600, 6, 40, 48, 6, 100],
  [/pecan/, 690, 9, 14, 72, 10, 0],
  [/walnut/, 654, 15, 14, 65, 7, 2],
  [/almond/, 580, 21, 22, 50, 12, 1],
  [/peanut/, 570, 26, 16, 49, 9, 18],
  [/chia/, 486, 17, 42, 31, 34, 16],
  [/flax/, 534, 18, 29, 42, 27, 30],
  [/raisin/, 300, 3, 79, 0.5, 4, 11],
  [/trail mix/, 460, 14, 45, 29, 5, 230],
  // ---- beans
  [/chickpea|garbanzo/, 139, 7, 23, 2, 6, 240],
  [/black-eyed pea/, 116, 8, 21, 0.5, 6, 240],
  [/black bean|kidney bean|bean(s)?\b/, 120, 8, 21, 0.5, 7, 240],
  // ---- fruit
  [/applesauce/, 42, 0.2, 11, 0.1, 1.2, 2],
  [/apple/, 52, 0.3, 14, 0.2, 2.4, 1, 180],
  [/banana/, 89, 1.1, 23, 0.3, 2.6, 1, 118],
  [/strawberr/, 32, 0.7, 7.7, 0.3, 2, 1, 12],
  [/blueberr/, 57, 0.7, 14, 0.3, 2.4, 1],
  [/berries|berry/, 50, 0.8, 12, 0.3, 3, 1],
  [/grape/, 69, 0.7, 18, 0.2, 0.9, 2, 5],
  [/pineapple/, 50, 0.5, 13, 0.1, 1.4, 1],
  [/kiwi/, 61, 1.1, 15, 0.5, 3, 3, 75],
  [/lemon|lime/, 22, 0.4, 7, 0.2, 0.3, 1],
  [/avocado/, 160, 2, 9, 15, 7, 7, 150],
  // ---- vegetables
  [/sweet potato/, 86, 1.6, 20, 0.1, 3, 55, 200],
  [/potato/, 77, 2, 17, 0.1, 2.2, 6, 300],
  [/corn/, 86, 3.3, 19, 1.4, 2, 15, 150],
  [/broccoli/, 34, 2.8, 7, 0.4, 2.6, 33],
  [/cauliflower/, 25, 1.9, 5, 0.3, 2, 30],
  [/brussels/, 43, 3.4, 9, 0.3, 3.8, 25],
  [/green bean/, 31, 1.8, 7, 0.2, 2.7, 6],
  [/spinach/, 23, 2.9, 3.6, 0.4, 2.2, 79],
  [/lettuce|romaine|iceberg|greens/, 15, 1.2, 3, 0.2, 1.5, 10, 10],
  [/cabbage|slaw/, 25, 1.3, 6, 0.1, 2.5, 18],
  [/carrot/, 41, 0.9, 10, 0.2, 2.8, 69, 10],
  [/celery/, 16, 0.7, 3, 0.2, 1.6, 80],
  [/cucumber/, 15, 0.7, 3.6, 0.1, 0.5, 2, 300],
  [/tomato/, 18, 0.9, 3.9, 0.2, 1.2, 5, 120],
  [/bell pepper|pepper\b/, 26, 1, 6, 0.3, 2, 4, 120],
  [/onion/, 40, 1.1, 9, 0.1, 1.7, 4, 110],
  [/zucchini/, 17, 1.2, 3.1, 0.3, 1, 8],
  // ---- fats, herbs, spices, misc
  [/olive oil|vegetable oil|coconut oil|oil/, 884, 0, 0, 100, 0, 2],
  [/salt/, 0, 0, 0, 0, 0, 38758],
  [/basil|cilantro|parsley|chive|dill|herb/, 30, 3, 4, 0.6, 2, 20],
  [/cinnamon|paprika|garlic powder|cumin|chili powder|seasoning|rosemary|thyme|pepper flakes|spice/, 300, 12, 60, 8, 30, 60],
  [/vanilla extract/, 288, 0, 13, 0, 0, 9],
  [/water|ice/, 0, 0, 0, 0, 0, 0]
];

/** The estimate row for a food name, if any. */
function rowFor(name: string): Row | undefined {
  const n = name.toLowerCase();
  return ROWS.find((r) => r[0].test(n));
}

/** Estimated grams for an ingredient when it has none saved. */
export function estimateGrams(i: Pick<Ingredient, 'qty' | 'unit' | 'name' | 'grams'>): number | null {
  if (i.grams) return i.grams;
  const per = GRAMS_PER[i.unit];
  if (per) return i.qty * per;
  if (i.unit === 'each' || i.unit === 'serving') {
    const each = rowFor(i.name)?.[7];
    return each ? i.qty * each : null;
  }
  return null;
}

/** Estimated nutrition per 100 g for a food name, or null if it isn't in the table. */
export function estimatePer100g(name: string): Nutrients | null {
  const r = rowFor(name);
  if (!r) return null;
  return { calories: r[1], protein: r[2], carbs: r[3], fat: r[4], fiber: r[5], sodium: r[6] };
}
