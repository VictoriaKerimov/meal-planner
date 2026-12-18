import type { Recipe, Unit } from '../store';
import type { MealType, Method } from '../theme';

/** A built-in recipe, always 1 serving. */
export interface LibRecipe {
  key: string;
  name: string;
  types: MealType[];
  dessert: boolean;
  method: Method;
  mins: number;
  ing: { qty: number; unit: Unit; name: string; grams: number }[];
  steps: string[];
}

const TYPE: Record<string, MealType> = { B: 'Breakfast', L: 'Lunch', D: 'Dinner', S: 'Snack' };

/**
 * Compact builder. types: letters from B/L/D/S, or "X" for a dessert (saved as a Snack).
 * ing: "qty|unit|name|grams" joined with ";".
 */
function r(name: string, types: string, method: Method, mins: number, ing: string, steps: string[]): LibRecipe {
  const dessert = types.includes('X');
  const t = dessert ? (['Snack'] as MealType[]) : [...types].map((c) => TYPE[c]);
  return {
    key: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name,
    types: t,
    dessert,
    method,
    mins,
    ing: ing.split(';').map((s) => {
      const [qty, unit, n, g] = s.split('|');
      return { qty: Number(qty), unit: unit as Unit, name: n.trim(), grams: Number(g) };
    }),
    steps
  };
}

const NC: Method = 'No cook';
const CH: Method = 'Chopping';
const MW: Method = 'Microwave';
const AF: Method = 'Air fryer';
const ST: Method = 'Stove';

// 100 American classics Victoria approved (2026-12-18). Ingredients follow the
// standard versions of each dish, scaled to one serving.
export const LIBRARY: LibRecipe[] = [
  // ---------------- No cook (no heat; pre-cut fruit is fine)
  r('PB strawberry overnight oats', 'B', NC, 5, '0.5|cup|Rolled oats|40;0.5|cup|Milk|120;0.25|cup|Greek yogurt|60;1|tbsp|Peanut butter|16;1|tsp|Chia seeds|4;0.5|cup|Sliced strawberries|80;1|tsp|Maple syrup|7', ['Stir oats, milk, yogurt, peanut butter, chia seeds and maple syrup in a jar.', 'Cover and refrigerate overnight (at least 6 hours).', 'Top with strawberries before eating.']),
  r('Banana cream pie overnight oats', 'B', NC, 5, '0.5|cup|Rolled oats|40;0.5|cup|Milk|120;0.25|cup|Vanilla Greek yogurt|60;0.5|each|Banana, sliced|59;0.25|tsp|Vanilla extract|1;1|each|Graham cracker sheet, crushed|14', ['Mash half the banana slices in a jar.', 'Stir in oats, milk, yogurt and vanilla.', 'Refrigerate overnight.', 'Top with the rest of the banana and crushed graham cracker.']),
  r('Blueberry overnight oats', 'B', NC, 5, '0.5|cup|Rolled oats|40;0.5|cup|Milk|120;0.25|cup|Greek yogurt|60;1|tsp|Chia seeds|4;0.5|cup|Blueberries|74;1|tsp|Honey|7', ['Stir oats, milk, yogurt, chia seeds and honey in a jar.', 'Fold in half the blueberries.', 'Refrigerate overnight and top with the rest of the blueberries.']),
  r('Apple pie overnight oats', 'B', NC, 5, '0.5|cup|Rolled oats|40;0.5|cup|Milk|120;0.25|cup|Unsweetened applesauce|61;0.5|tsp|Cinnamon|1;1|tsp|Maple syrup|7;1|tbsp|Chopped pecans|7', ['Stir oats, milk, applesauce, cinnamon and maple syrup in a jar.', 'Refrigerate overnight.', 'Top with pecans and a pinch more cinnamon.']),
  r('Yogurt parfait', 'BS', NC, 5, '1|cup|Greek yogurt|225;0.5|cup|Mixed berries|75;0.25|cup|Granola|30;1|tsp|Honey|7', ['Spoon half the yogurt into a glass.', 'Add half the berries and granola.', 'Repeat the layers and drizzle with honey.']),
  r('PB banana smoothie', 'B', NC, 5, '1|each|Frozen banana|118;1|cup|Milk|240;2|tbsp|Peanut butter|32;0.25|cup|Greek yogurt|60;0.5|cup|Ice|120', ['Add everything to a blender.', 'Blend until smooth, adding a splash more milk if it is too thick.']),
  r('Strawberry banana smoothie', 'BS', NC, 5, '1|cup|Frozen strawberries|150;0.5|each|Banana|59;0.5|cup|Greek yogurt|120;0.5|cup|Milk|120;1|tsp|Honey|7', ['Add everything to a blender.', 'Blend until smooth.']),
  r('Cottage cheese & fruit', 'BS', NC, 3, '1|cup|Cottage cheese|226;0.5|cup|Pineapple chunks|80;0.25|cup|Blueberries|37;1|tsp|Honey|7', ['Spoon cottage cheese into a bowl.', 'Top with pineapple and blueberries.', 'Drizzle with honey.']),
  r('PB&J', 'LS', NC, 3, '2|each|Bread slices|56;2|tbsp|Peanut butter|32;1|tbsp|Strawberry jam|20', ['Spread peanut butter on one slice of bread.', 'Spread jam on the other slice.', 'Press together and cut in half.']),
  r('Turkey & cheese sandwich', 'L', NC, 5, '2|each|Bread slices|56;3|oz|Sliced deli turkey|85;1|each|Swiss cheese slice|21;2|each|Lettuce leaves|20;1|tbsp|Mayo|14;1|tsp|Mustard|5', ['Spread mayo and mustard on the bread.', 'Layer turkey, cheese and lettuce.', 'Top with the second slice and cut in half.']),
  r('Ham & Swiss roll-ups', 'LS', NC, 5, '4|oz|Sliced deli ham|113;2|each|Swiss cheese slices|42;1|tbsp|Cream cheese|15;1|tsp|Dijon mustard|5', ['Spread a thin layer of cream cheese and mustard on each ham slice.', 'Lay a half slice of Swiss on each.', 'Roll up tightly. Add a toothpick if they unroll.']),
  r('Cheese, crackers & grapes box', 'S', NC, 3, '1|oz|Cheddar cubes|28;8|each|Crackers|30;0.75|cup|Grapes|113;6|each|Almonds|8', ['Put cheese, crackers, grapes and almonds in a lunch box or on a plate.']),
  r('Apple slices & peanut butter', 'S', NC, 3, '1|cup|Pre-sliced apples|110;2|tbsp|Peanut butter|32', ['Put the apple slices on a plate.', 'Serve with peanut butter for dipping.']),
  r('Trail mix', 'S', NC, 2, '2|tbsp|Peanuts|18;2|tbsp|Almonds|18;2|tbsp|Raisins|18;1|tbsp|Chocolate chips|11', ['Mix everything in a small bag or bowl.']),
  r('No-bake PB energy bites', 'S', NC, 15, '0.5|cup|Rolled oats|40;3|tbsp|Peanut butter|48;1|tbsp|Honey|21;1|tbsp|Mini chocolate chips|11;1|tbsp|Ground flaxseed|7', ['Stir everything together in a bowl.', 'Chill 10 minutes so it is easier to roll.', 'Roll into 5 or 6 balls and keep in the fridge.']),
  r('Tuna salad & crackers', 'LS', NC, 5, '1|each|Can of tuna, drained|142;2|tbsp|Mayo|28;1|tsp|Dijon mustard|5;1|tsp|Sweet relish|5;10|each|Crackers|35', ['Flake the tuna in a bowl.', 'Stir in mayo, mustard and relish. Add salt and pepper.', 'Serve on crackers.']),
  r('Canned chicken salad sandwich', 'L', NC, 5, '1|each|Can of chicken, drained|142;2|tbsp|Mayo|28;0.25|cup|Halved grapes|38;2|each|Bread slices|56;1|each|Lettuce leaf|10', ['Flake the chicken in a bowl.', 'Stir in mayo and grapes. Add salt and pepper.', 'Pile onto bread with lettuce.']),
  r('Banana pudding cup', 'X', NC, 5, '0.5|cup|Vanilla pudding cup|113;6|each|Vanilla wafers|25;0.5|each|Banana, sliced|59;2|tbsp|Whipped topping|10', ['Layer wafers, banana slices and pudding in a cup.', 'Repeat the layers.', 'Top with whipped topping and one crushed wafer.']),
  r('No-bake cheesecake cup', 'X', NC, 10, '2|oz|Cream cheese, softened|57;1|tbsp|Powdered sugar|8;2|tbsp|Whipped topping|10;1|each|Graham cracker sheet, crushed|14;2|tbsp|Strawberry pie filling|35', ['Beat cream cheese and powdered sugar until smooth, then fold in whipped topping.', 'Press graham crumbs into a cup.', 'Spoon in the filling and top with pie filling. Chill 30 minutes if you can.']),
  r('Frozen yogurt bark', 'X', NC, 10, '1|cup|Vanilla Greek yogurt|225;1|tbsp|Honey|21;0.5|cup|Mixed berries|75;1|tbsp|Mini chocolate chips|11', ['Line a small tray with parchment.', 'Stir honey into the yogurt and spread it about half an inch thick.', 'Scatter berries and chocolate chips on top.', 'Freeze 2 hours, then break into pieces.']),

  // ---------------- Chopping board
  r('Cobb salad', 'LD', CH, 15, '2|cup|Chopped romaine|94;3|oz|Rotisserie chicken|85;1|each|Hard-boiled egg|50;2|tbsp|Bacon bits|14;0.5|each|Avocado|75;0.5|cup|Cherry tomatoes|75;2|tbsp|Blue cheese crumbles|17;2|tbsp|Ranch dressing|30', ['Put the romaine in a wide bowl.', 'Dice the chicken, egg and avocado. Halve the tomatoes.', 'Arrange everything in rows on the lettuce with bacon and blue cheese.', 'Drizzle with dressing.']),
  r('Chef salad', 'LD', CH, 15, '2|cup|Chopped iceberg lettuce|144;2|oz|Deli ham|57;2|oz|Deli turkey|57;1|oz|Cheddar|28;1|each|Hard-boiled egg|50;0.5|cup|Cherry tomatoes|75;2|tbsp|Thousand Island dressing|32', ['Put the lettuce in a bowl.', 'Cut the ham, turkey and cheese into strips. Slice the egg and halve the tomatoes.', 'Arrange on the lettuce and add dressing.']),
  r('BLT salad', 'LD', CH, 10, '2|cup|Chopped romaine|94;3|each|Cooked bacon slices|24;0.75|cup|Cherry tomatoes|112;0.25|cup|Croutons|8;2|tbsp|Ranch dressing|30', ['Halve the tomatoes and crumble the bacon.', 'Toss romaine, tomatoes and bacon with dressing.', 'Top with croutons.']),
  r('Waldorf salad', 'L', CH, 10, '1|each|Apple|180;0.5|cup|Celery|50;0.5|cup|Red grapes|75;2|tbsp|Walnuts|15;2|tbsp|Mayo|28;1|tbsp|Greek yogurt|15;1|tsp|Lemon juice|5', ['Dice the apple and celery. Halve the grapes. Chop the walnuts.', 'Stir mayo, yogurt and lemon juice together.', 'Toss everything with the dressing. Serve on lettuce if you like.']),
  r('Rotisserie chicken salad sandwich', 'L', CH, 10, '4|oz|Rotisserie chicken|113;2|tbsp|Mayo|28;2|tbsp|Celery|15;1|tsp|Dijon mustard|5;1|tsp|Lemon juice|5;2|each|Bread slices|56;1|each|Lettuce leaf|10', ['Shred or chop the chicken. Finely dice the celery.', 'Mix chicken, celery, mayo, mustard and lemon juice. Add salt and pepper.', 'Spoon onto bread with lettuce.']),
  r('Tuna salad sandwich', 'L', CH, 10, '1|each|Can of tuna, drained|142;2|tbsp|Mayo|28;2|tbsp|Celery|15;1|tbsp|Red onion|10;1|tsp|Lemon juice|5;2|each|Bread slices|56;1|each|Lettuce leaf|10', ['Finely dice the celery and red onion.', 'Mix with tuna, mayo and lemon juice. Add salt and pepper.', 'Spoon onto bread with lettuce.']),
  r('Egg salad sandwich', 'L', CH, 10, '2|each|Hard-boiled eggs|100;1.5|tbsp|Mayo|21;0.5|tsp|Yellow mustard|3;1|tsp|Chives|1;2|each|Bread slices|56', ['Peel and chop the eggs.', 'Mash with mayo and mustard. Stir in chopped chives, salt and pepper.', 'Spread on bread.']),
  r('Avocado toast', 'BS', CH, 5, '1|each|Bread slice|30;0.5|each|Avocado|75;1|tsp|Lemon juice|5;0.25|tsp|Red pepper flakes|0', ['Toast the bread.', 'Mash the avocado with lemon juice, salt and pepper.', 'Spread on toast and sprinkle with red pepper flakes.']),
  r('Avocado tuna salad', 'L', CH, 10, '1|each|Can of tuna, drained|142;0.5|each|Avocado|75;1|tbsp|Red onion|10;1|tbsp|Lime juice|15;1|tbsp|Cilantro|2', ['Mash the avocado with lime juice.', 'Finely dice the onion and chop the cilantro.', 'Stir in the tuna, onion and cilantro. Add salt and pepper.', 'Eat with crackers or in lettuce cups.']),
  r('Southwest black bean salad', 'LD', CH, 15, '0.5|cup|Black beans|86;0.5|cup|Canned corn|82;0.5|cup|Cherry tomatoes|75;0.25|each|Red bell pepper|30;1|tbsp|Red onion|10;1|tbsp|Cilantro|2;1|tbsp|Olive oil|14;1|tbsp|Lime juice|15;0.25|tsp|Cumin|1', ['Rinse and drain the beans and corn.', 'Halve the tomatoes and dice the pepper and onion. Chop the cilantro.', 'Whisk oil, lime juice, cumin and salt.', 'Toss everything together.']),
  r('Texas caviar', 'LS', CH, 15, '0.5|cup|Black-eyed peas|86;0.25|cup|Canned corn|41;0.25|each|Bell pepper|30;0.5|each|Roma tomato|31;1|tbsp|Red onion|10;1|tbsp|Italian dressing|15;1|tbsp|Cilantro|2', ['Rinse and drain the peas and corn.', 'Dice the pepper, tomato and onion. Chop the cilantro.', 'Toss everything with the dressing.', 'Eat with tortilla chips.']),
  r('Classic coleslaw', 'D', CH, 10, '1.5|cup|Shredded cabbage|105;0.25|cup|Shredded carrot|28;2|tbsp|Mayo|28;1|tsp|Apple cider vinegar|5;1|tsp|Sugar|4', ['Whisk mayo, vinegar, sugar, salt and pepper.', 'Toss with cabbage and carrot.', 'Chill 15 minutes before eating.']),
  r('Cucumber tomato salad', 'LD', CH, 10, '0.5|each|Cucumber|150;1|each|Tomato|180;1|tbsp|Red onion|10;1|tbsp|Olive oil|14;1|tbsp|Red wine vinegar|15', ['Slice the cucumber and cut the tomato into wedges.', 'Thinly slice the onion.', 'Toss with oil, vinegar, salt and pepper.']),
  r('Buffalo chicken wrap', 'LD', CH, 10, '1|each|Large tortilla|70;4|oz|Rotisserie chicken|113;2|tbsp|Buffalo sauce|30;1|cup|Chopped romaine|47;1|tbsp|Ranch dressing|15;2|tbsp|Shredded carrot|14', ['Shred the chicken and toss it with buffalo sauce.', 'Lay romaine and carrot on the tortilla.', 'Add the chicken and drizzle with ranch.', 'Roll up and cut in half.']),
  r('Turkey club', 'L', CH, 10, '3|each|Toasted bread slices|84;3|oz|Deli turkey|85;2|each|Cooked bacon slices|16;2|each|Tomato slices|40;2|each|Lettuce leaves|20;1|tbsp|Mayo|14', ['Spread mayo on the toast.', 'Layer turkey and lettuce on one slice, then add the middle slice.', 'Layer bacon and tomato, then top with the last slice.', 'Cut into triangles.']),
  r('Chicken Caesar wrap', 'LD', CH, 10, '1|each|Large tortilla|70;4|oz|Rotisserie chicken|113;1|cup|Chopped romaine|47;2|tbsp|Caesar dressing|30;2|tbsp|Shredded parmesan|10;2|tbsp|Croutons|5', ['Shred the chicken.', 'Toss chicken, romaine, parmesan and crushed croutons with the dressing.', 'Pile onto the tortilla and roll it up.']),
  r('Strawberry spinach salad', 'L', CH, 10, '2|cup|Baby spinach|60;0.5|cup|Sliced strawberries|80;2|tbsp|Feta|19;2|tbsp|Candied pecans|15;2|tbsp|Poppyseed dressing|30', ['Slice the strawberries.', 'Toss spinach and strawberries with the dressing.', 'Top with feta and pecans.']),
  r('Fruit salad', 'BS', CH, 10, '0.5|cup|Strawberries|75;0.5|cup|Pineapple chunks|80;0.5|cup|Grapes|75;1|each|Kiwi|75;1|tsp|Honey|7;1|tsp|Lime juice|5', ['Hull and halve the strawberries. Peel and dice the kiwi. Halve the grapes.', 'Stir honey and lime juice together.', 'Toss the fruit with it.']),
  r('Veggie sticks & ranch', 'S', CH, 5, '1|each|Bell pepper|120;0.5|each|Cucumber|150;0.5|cup|Baby carrots|64;3|tbsp|Ranch dressing|45', ['Cut the pepper and cucumber into sticks.', 'Serve with carrots and ranch for dipping.']),
  r('Broccoli salad', 'LD', CH, 15, '1.5|cup|Broccoli florets|135;2|tbsp|Bacon bits|14;2|tbsp|Shredded cheddar|14;1|tbsp|Red onion|10;1|tbsp|Raisins|9;2|tbsp|Mayo|28;1|tsp|Apple cider vinegar|5;1|tsp|Sugar|4', ['Chop the broccoli into small bites and finely dice the onion.', 'Whisk mayo, vinegar and sugar.', 'Toss everything together and chill 20 minutes.']),
  r('Corn & tomato salad', 'LD', CH, 10, '0.75|cup|Canned corn|123;0.75|cup|Cherry tomatoes|112;1|tbsp|Red onion|10;1|tbsp|Fresh basil|2;1|tbsp|Olive oil|14;1|tsp|Lime juice|5', ['Drain the corn. Halve the tomatoes and dice the onion.', 'Tear or slice the basil.', 'Toss everything with oil, lime juice and salt.']),
  r('Chicken salad lettuce wraps', 'L', CH, 10, '4|oz|Rotisserie chicken|113;2|tbsp|Mayo|28;2|tbsp|Celery|15;2|tbsp|Halved grapes|19;4|each|Butter lettuce leaves|40', ['Chop the chicken and dice the celery.', 'Mix chicken, celery, grapes and mayo. Add salt and pepper.', 'Spoon into lettuce leaves.']),
  r('Turkey avocado wrap', 'L', CH, 10, '1|each|Large tortilla|70;3|oz|Deli turkey|85;0.5|each|Avocado|75;1|each|Provolone slice|21;0.5|cup|Baby spinach|15;1|tbsp|Mayo|14', ['Mash the avocado and spread it on the tortilla with mayo.', 'Layer turkey, cheese and spinach.', 'Roll up and cut in half.']),
  r('Deviled eggs', 'S', CH, 10, '2|each|Hard-boiled eggs|100;1|tbsp|Mayo|14;0.5|tsp|Yellow mustard|3;0.25|tsp|Paprika|1', ['Peel the eggs and cut them in half the long way.', 'Mash the yolks with mayo, mustard, salt and pepper.', 'Spoon back into the whites and sprinkle with paprika.']),
  r('Strawberry shortcake cups', 'X', CH, 10, '1|each|Slice of pound cake|60;0.75|cup|Strawberries|110;1|tsp|Sugar|4;0.25|cup|Whipped cream|15', ['Slice the strawberries and toss them with sugar. Let them sit 5 minutes.', 'Cube the pound cake.', 'Layer cake, strawberries and whipped cream in a cup.']),

  // ---------------- Microwave
  r('Mug scrambled eggs', 'B', MW, 3, '2|each|Eggs|100;2|tbsp|Milk|30;2|tbsp|Shredded cheddar|14', ['Grease a large mug. Whisk in eggs and milk with salt and pepper.', 'Microwave 45 seconds, then stir.', 'Microwave 30 to 45 seconds more until just set. Stir in the cheese.']),
  r('Western omelet in a mug', 'B', MW, 4, '2|each|Eggs|100;1|tbsp|Milk|15;2|tbsp|Diced ham|20;2|tbsp|Diced bell pepper|19;1|tbsp|Diced onion|10;2|tbsp|Shredded cheddar|14', ['Grease a large mug. Whisk eggs and milk in it.', 'Stir in ham, pepper, onion and cheese.', 'Microwave 1 minute, stir, then 45 to 60 seconds more until set.']),
  r('Breakfast burrito', 'B', MW, 5, '2|each|Eggs|100;1|each|Large tortilla|70;2|tbsp|Shredded cheddar|14;2|tbsp|Salsa|32;2|each|Cooked sausage links|50', ['Whisk the eggs in a microwave-safe bowl. Microwave 45 seconds, stir, then 30 seconds more.', 'Microwave the sausage 30 seconds and slice it.', 'Warm the tortilla 10 seconds.', 'Fill with eggs, sausage, cheese and salsa, then roll up.']),
  r('Oatmeal', 'B', MW, 3, '0.5|cup|Rolled oats|40;1|cup|Milk|240;1|tbsp|Brown sugar|12;0.25|tsp|Cinnamon|1;0.5|each|Banana|59', ['Stir oats and milk in a large bowl.', 'Microwave 2 to 2.5 minutes, stirring once.', 'Stir in brown sugar and cinnamon, then top with sliced banana.']),
  r('Mug French toast', 'B', MW, 4, '1|each|Thick bread slice, cubed|40;1|each|Egg|50;3|tbsp|Milk|45;0.25|tsp|Cinnamon|1;1|tsp|Butter|5;1|tbsp|Maple syrup|20', ['Melt the butter in a mug in the microwave and swirl it around.', 'Add the bread cubes.', 'Whisk egg, milk and cinnamon, pour over the bread and press down. Let it soak 1 minute.', 'Microwave 60 to 90 seconds until set. Top with syrup.']),
  r('Mug blueberry muffin', 'BS', MW, 4, '0.25|cup|Flour|31;1|tbsp|Sugar|12;0.25|tsp|Baking powder|1;3|tbsp|Milk|45;1|tbsp|Melted butter|14;2|tbsp|Blueberries|18', ['Mix flour, sugar, baking powder and a pinch of salt in a mug.', 'Stir in milk and melted butter until smooth, then fold in blueberries.', 'Microwave 60 to 90 seconds until it springs back.']),
  r('Baked potato', 'LD', MW, 10, '1|each|Russet potato|300;1|tbsp|Butter|14', ['Scrub the potato and poke it all over with a fork.', 'Microwave 5 minutes, flip, then 3 to 5 minutes more until a fork slides in.', 'Split it open and add butter, salt and pepper.']),
  r('Loaded baked potato', 'LD', MW, 12, '1|each|Russet potato|300;1|tbsp|Butter|14;0.25|cup|Shredded cheddar|28;2|tbsp|Sour cream|24;1|tbsp|Bacon bits|7;1|tbsp|Green onion|6', ['Poke the potato with a fork and microwave 5 minutes, flip, then 3 to 5 minutes more.', 'Split it open and fluff with butter.', 'Top with cheese and microwave 30 seconds to melt.', 'Add sour cream, bacon bits and sliced green onion.']),
  r('Sweet potato', 'LD', MW, 8, '1|each|Sweet potato|200;1|tbsp|Butter|14;0.5|tsp|Cinnamon|1;1|tsp|Brown sugar|4', ['Poke the sweet potato with a fork.', 'Microwave 5 to 7 minutes, turning once, until soft.', 'Split open and add butter, cinnamon and brown sugar.']),
  r('Mac & cheese', 'LD', MW, 8, '0.33|cup|Elbow macaroni|35;0.5|cup|Water|120;3|tbsp|Milk|45;0.25|cup|Shredded cheddar|28', ['Put macaroni and water in a large mug or bowl.', 'Microwave 2 minutes at a time, stirring each time, until the pasta is soft (about 4 to 6 minutes). Add a splash of water if it dries out.', 'Stir in milk and cheese and microwave 30 seconds more. Stir until creamy.']),
  r('Chicken & rice bowl', 'LD', MW, 5, '1|cup|Microwave rice|160;4|oz|Rotisserie chicken|113;1|cup|Frozen broccoli|90;1|tbsp|Teriyaki sauce|18', ['Microwave the rice as the pack says.', 'Microwave the broccoli in a covered bowl for 3 minutes.', 'Top the rice with chicken and broccoli. Microwave 30 seconds and add teriyaki sauce.']),
  r('Broccoli with cheese sauce', 'D', MW, 6, '2|cup|Broccoli florets|180;1|tbsp|Water|15;0.25|cup|Shredded cheddar|28;2|tbsp|Milk|30', ['Put broccoli and water in a covered bowl. Microwave 3 minutes.', 'In a mug, microwave cheese and milk 30 seconds, then stir until smooth.', 'Pour the sauce over the broccoli.']),
  r('Corn on the cob', 'D', MW, 5, '1|each|Ear of corn, in the husk|150;1|tsp|Butter|5', ['Microwave the corn in its husk for 4 minutes.', 'Cut off the stem end and squeeze the cob out of the husk.', 'Add butter and salt.']),
  r('Quesadilla', 'LS', MW, 3, '1|each|Large tortilla|70;0.5|cup|Shredded Mexican cheese|56;2|tbsp|Salsa|32;1|tbsp|Sour cream|12', ['Sprinkle cheese over half the tortilla and fold it.', 'Microwave 45 to 60 seconds until melted.', 'Cut into wedges and serve with salsa and sour cream.']),
  r('Nachos', 'DS', MW, 4, '1.5|oz|Tortilla chips|42;0.5|cup|Shredded cheddar|56;0.25|cup|Black beans|43;2|tbsp|Salsa|32;1|tbsp|Sour cream|12;1|tbsp|Pickled jalapeños|10', ['Spread chips on a microwave-safe plate.', 'Top with beans and cheese.', 'Microwave 45 to 60 seconds until melted.', 'Add salsa, sour cream and jalapeños.']),
  r('Chicken burrito bowl', 'LD', MW, 6, '1|cup|Microwave rice|160;4|oz|Rotisserie chicken|113;0.5|cup|Black beans|86;0.25|cup|Canned corn|41;2|tbsp|Salsa|32;2|tbsp|Shredded cheese|14;1|tbsp|Sour cream|12', ['Microwave the rice as the pack says.', 'Microwave the chicken, beans and corn in a bowl for 1 minute.', 'Put everything over the rice and top with salsa, cheese and sour cream.']),
  r('Popcorn', 'S', MW, 4, '0.25|cup|Popcorn kernels|50;1|tbsp|Melted butter|14;0.25|tsp|Salt|1', ['Put kernels in a brown paper lunch bag and fold the top over twice.', 'Microwave 2 to 3 minutes, stopping when pops are 2 seconds apart.', 'Toss with melted butter and salt.']),
  r('Mug brownie', 'X', MW, 3, '3|tbsp|Flour|23;2|tbsp|Sugar|25;1|tbsp|Cocoa powder|5;2|tbsp|Milk|30;1|tbsp|Vegetable oil|14;1|tbsp|Chocolate chips|11', ['Mix flour, sugar, cocoa and a pinch of salt in a mug.', 'Stir in milk and oil until smooth, then add chocolate chips.', 'Microwave 60 to 70 seconds. Let it cool 1 minute.']),
  r('Mug chocolate chip cookie', 'X', MW, 3, '1|tbsp|Butter|14;1|tbsp|Brown sugar|12;1|each|Egg yolk|17;3|tbsp|Flour|23;2|tbsp|Chocolate chips|22', ['Melt butter in a mug, about 20 seconds.', 'Stir in brown sugar, egg yolk and a drop of vanilla.', 'Stir in flour and a pinch of salt, then chocolate chips.', 'Microwave 40 to 50 seconds. It firms up as it cools.']),
  r('Chocolate-dipped strawberries', 'X', MW, 10, '8|each|Strawberries|150;0.25|cup|Chocolate chips|42;0.5|tsp|Coconut oil|2', ['Wash and dry the strawberries well.', 'Microwave chocolate and coconut oil in 20-second bursts, stirring, until smooth.', 'Dip each strawberry and set on parchment.', 'Chill 15 minutes to set.']),
  r('Rice Krispies treats', 'X', MW, 5, '1|tbsp|Butter|14;1|cup|Mini marshmallows|50;1.25|cup|Rice cereal|35', ['Microwave butter and marshmallows in a large bowl for 30 to 45 seconds until puffed.', 'Stir until smooth.', 'Stir in the cereal and press into a greased container. Cool, then cut.']),

  // ---------------- Air fryer
  r('Chicken tenders', 'LD', AF, 15, '5|oz|Chicken tenderloins|142;1|each|Egg|50;0.5|cup|Panko breadcrumbs|30;2|tbsp|Parmesan|10;0.5|tsp|Garlic powder|2;0.5|tsp|Paprika|1', ['Mix panko, parmesan, garlic powder, paprika and salt.', 'Dip each tender in beaten egg, then press into the crumbs.', 'Spray with oil and air fry at 400°F for 8 to 10 minutes, flipping halfway, until 165°F inside.']),
  r('Chicken wings', 'DS', AF, 25, '8|oz|Chicken wings|227;1|tsp|Baking powder|4;0.5|tsp|Garlic powder|2;2|tbsp|Buffalo sauce|30', ['Pat the wings very dry and toss with baking powder, garlic powder and salt.', 'Air fry at 380°F for 12 minutes, flip, then 400°F for 8 to 10 minutes until crispy.', 'Toss with buffalo sauce.']),
  r('Buffalo cauliflower', 'DS', AF, 15, '2|cup|Cauliflower florets|200;1|tbsp|Olive oil|14;0.5|tsp|Garlic powder|2;3|tbsp|Buffalo sauce|45;2|tbsp|Ranch dressing|30', ['Toss cauliflower with oil, garlic powder and salt.', 'Air fry at 400°F for 12 to 14 minutes, shaking halfway.', 'Toss with buffalo sauce and serve with ranch.']),
  r('Brown sugar garlic salmon', 'D', AF, 12, '5|oz|Salmon fillet|142;1|tbsp|Brown sugar|12;0.5|tsp|Garlic powder|2;0.5|tsp|Paprika|1;1|tsp|Olive oil|5', ['Pat the salmon dry and rub with oil.', 'Mix brown sugar, garlic powder, paprika, salt and pepper and press it on top.', 'Air fry at 400°F for 8 to 10 minutes until it flakes.']),
  r('French fries', 'DS', AF, 25, '1|each|Russet potato|300;1|tbsp|Olive oil|14;0.25|tsp|Salt|1', ['Cut the potato into thin sticks. Soak in cold water 15 minutes, then pat very dry.', 'Toss with oil.', 'Air fry at 380°F for 15 to 20 minutes, shaking every 5 minutes. Salt right away.']),
  r('Sweet potato fries', 'DS', AF, 20, '1|each|Sweet potato|200;1|tbsp|Olive oil|14;1|tsp|Cornstarch|3;0.25|tsp|Smoked paprika|1', ['Cut the sweet potato into thin sticks.', 'Toss with cornstarch, then oil, paprika and salt.', 'Air fry at 400°F for 12 to 15 minutes in a single layer, shaking halfway.']),
  r('Crispy potatoes', 'BD', AF, 20, '1.5|cup|Baby potatoes|225;1|tbsp|Olive oil|14;0.5|tsp|Garlic powder|2;0.5|tsp|Dried rosemary|1', ['Cut the potatoes into bite-size pieces.', 'Toss with oil, garlic powder, rosemary and salt.', 'Air fry at 400°F for 15 to 18 minutes, shaking halfway.']),
  r('Air fryer baked potato', 'D', AF, 40, '1|each|Russet potato|300;1|tsp|Olive oil|5;1|tbsp|Butter|14', ['Scrub and dry the potato, poke it with a fork, and rub with oil and salt.', 'Air fry at 400°F for 35 to 45 minutes until tender.', 'Split open and add butter.']),
  r('Roasted broccoli', 'D', AF, 10, '2|cup|Broccoli florets|180;1|tbsp|Olive oil|14;0.5|tsp|Garlic powder|2;1|tbsp|Parmesan|5', ['Toss broccoli with oil, garlic powder and salt.', 'Air fry at 375°F for 7 to 9 minutes, shaking once.', 'Sprinkle with parmesan.']),
  r('Green beans', 'D', AF, 10, '1.5|cup|Fresh green beans|150;1|tsp|Olive oil|5;0.25|tsp|Garlic powder|1', ['Trim the green beans.', 'Toss with oil, garlic powder and salt.', 'Air fry at 375°F for 8 to 10 minutes, shaking halfway.']),
  r('Brussels sprouts', 'D', AF, 15, '1.5|cup|Brussels sprouts|130;1|tbsp|Olive oil|14;1|tsp|Balsamic glaze|5', ['Trim and halve the sprouts.', 'Toss with oil and salt.', 'Air fry at 375°F for 12 to 15 minutes, shaking halfway. Drizzle with balsamic.']),
  r('Air fryer corn on the cob', 'D', AF, 12, '1|each|Ear of corn|150;1|tsp|Olive oil|5;1|tsp|Butter|5', ['Shuck the corn and brush with oil.', 'Air fry at 400°F for 10 to 12 minutes, turning halfway.', 'Add butter and salt.']),
  r('Hard-boiled eggs', 'BS', AF, 16, '2|each|Eggs|100', ['Put cold eggs in the basket.', 'Air fry at 270°F for 15 to 16 minutes.', 'Move to ice water for 5 minutes, then peel.']),
  r('Grilled cheese', 'L', AF, 8, '2|each|Bread slices|56;2|each|American or cheddar slices|42;1|tbsp|Butter, softened|14', ['Butter the outside of both bread slices.', 'Put cheese between them, butter side out.', 'Air fry at 370°F for 4 minutes, flip, then 3 to 4 minutes more. Use a toothpick if the top lifts.']),
  r('French toast sticks', 'B', AF, 12, '2|each|Thick bread slices|80;1|each|Egg|50;0.25|cup|Milk|60;0.5|tsp|Cinnamon|1;1|tsp|Sugar|4;2|tbsp|Maple syrup|40', ['Cut each slice into 3 sticks.', 'Whisk egg, milk, cinnamon and sugar. Dip each stick quickly.', 'Air fry at 370°F for 8 to 10 minutes, flipping halfway.', 'Serve with syrup.']),
  r('Bacon', 'B', AF, 10, '4|each|Bacon slices|112', ['Lay the bacon in a single layer in the basket.', 'Air fry at 350°F for 8 to 10 minutes, until as crispy as you like.', 'Drain on a paper towel.']),
  r('Hamburgers', 'LD', AF, 12, '5|oz|Ground beef (80/20)|142;1|each|Hamburger bun|50;1|each|Cheese slice|21;1|each|Lettuce leaf|10;2|each|Tomato slices|40;1|tbsp|Ketchup|17', ['Shape the beef into a patty slightly wider than the bun. Press a dent in the middle and season with salt and pepper.', 'Air fry at 370°F for 8 to 10 minutes, flipping halfway.', 'Add cheese for the last minute.', 'Build the burger on the bun with lettuce, tomato and ketchup.']),
  r('Meatballs', 'D', AF, 15, '5|oz|Ground beef|142;2|tbsp|Breadcrumbs|14;1|tbsp|Parmesan|5;1|tbsp|Beaten egg|15;0.25|tsp|Garlic powder|1;0.25|tsp|Italian seasoning|1', ['Mix everything with a pinch of salt. Do not overmix.', 'Roll into 6 meatballs.', 'Air fry at 380°F for 8 to 10 minutes until 160°F inside.']),
  r('Pork chops', 'D', AF, 15, '1|each|Boneless pork chop|170;1|tsp|Olive oil|5;0.5|tsp|Paprika|1;0.5|tsp|Garlic powder|2;1|tsp|Brown sugar|4', ['Rub the chop with oil.', 'Mix paprika, garlic powder, brown sugar and salt, and press it on both sides.', 'Air fry at 400°F for 9 to 12 minutes, flipping halfway, until 145°F. Rest 3 minutes.']),
  r('Air fryer chicken breast', 'LD', AF, 18, '1|each|Chicken breast|170;1|tsp|Olive oil|5;0.5|tsp|Paprika|1;0.5|tsp|Garlic powder|2', ['Pound the thick end so it is even.', 'Rub with oil, paprika, garlic powder and salt.', 'Air fry at 380°F for 14 to 18 minutes, flipping halfway, until 165°F. Rest 5 minutes.']),
  r('Mozzarella sticks', 'S', AF, 10, '3|each|String cheese sticks|84;1|each|Egg|50;0.33|cup|Italian breadcrumbs|35;2|tbsp|Flour|16;0.25|cup|Marinara|62', ['Cut each cheese stick in half and freeze 30 minutes.', 'Coat in flour, then egg, then breadcrumbs. Repeat egg and crumbs.', 'Spray with oil and air fry at 390°F for 5 to 6 minutes.', 'Serve with warm marinara.']),
  r('Crispy chickpeas', 'S', AF, 15, '1|cup|Chickpeas|160;1|tsp|Olive oil|5;0.5|tsp|Smoked paprika|1', ['Rinse, drain and pat the chickpeas very dry.', 'Toss with oil, paprika and salt.', 'Air fry at 390°F for 12 to 15 minutes, shaking halfway.']),
  r('Fried pickles', 'S', AF, 12, '0.5|cup|Dill pickle chips|70;1|each|Egg|50;0.33|cup|Panko breadcrumbs|20;2|tbsp|Flour|16;2|tbsp|Ranch dressing|30', ['Pat the pickles very dry.', 'Coat in flour, then egg, then panko.', 'Spray with oil and air fry at 400°F for 8 to 10 minutes, flipping halfway.', 'Serve with ranch.']),
  r('Baked apples', 'X', AF, 15, '1|each|Apple|180;1|tbsp|Rolled oats|5;1|tbsp|Brown sugar|12;1|tsp|Butter|5;0.25|tsp|Cinnamon|1', ['Cut the apple in half and scoop out the core.', 'Mix oats, brown sugar, butter and cinnamon, and fill the apple halves.', 'Air fry at 350°F for 12 to 15 minutes until soft.']),
  r("S'mores", 'X', AF, 5, '2|each|Graham cracker sheets|28;1|each|Large marshmallow|7;1|oz|Chocolate bar|28', ['Break the graham crackers in half.', 'Put a marshmallow on two halves and air fry at 390°F for 3 to 4 minutes until golden.', 'Add chocolate and the top crackers right away.']),
  r('Cinnamon sugar donuts', 'X', AF, 10, '2|each|Refrigerated biscuits|80;1|tbsp|Melted butter|14;1|tbsp|Sugar|12;0.5|tsp|Cinnamon|1', ['Cut a hole in the middle of each biscuit.', 'Air fry at 350°F for 5 to 6 minutes until golden.', 'Brush with melted butter and roll in cinnamon sugar.']),

  // ---------------- Stove (just a few easy ones)
  r('Pancakes', 'B', ST, 15, '0.5|cup|Flour|62;1|tsp|Baking powder|4;1|tsp|Sugar|4;0.5|cup|Milk|120;1|each|Egg|50;1|tbsp|Melted butter|14;2|tbsp|Maple syrup|40', ['Whisk flour, baking powder, sugar and a pinch of salt.', 'Whisk in milk, egg and melted butter until just mixed. Small lumps are fine.', 'Cook 1/4 cup at a time in a buttered pan over medium heat until bubbles form, then flip.', 'Serve with syrup.']),
  r('Plain rice', 'LD', ST, 20, '0.5|cup|White rice|92;1|cup|Water|240', ['Rinse the rice.', 'Bring rice, water and a pinch of salt to a boil.', 'Cover, turn to low and cook 15 minutes. Rest 5 minutes, then fluff.']),
  r('Buttered parmesan pasta', 'LD', ST, 15, '3|oz|Spaghetti|85;1|tbsp|Butter|14;3|tbsp|Parmesan|15', ['Cook the pasta in salted boiling water as the box says. Save 1/4 cup of the water.', 'Drain and toss with butter, parmesan and a splash of the pasta water until glossy.', 'Add black pepper.']),
  r('Chicken noodle soup', 'LD', ST, 25, '2|cup|Chicken broth|480;3|oz|Rotisserie chicken|85;0.33|cup|Egg noodles|25;0.25|cup|Diced carrot|32;0.25|cup|Diced celery|25;0.25|tsp|Dried thyme|0', ['Simmer broth, carrot, celery and thyme for 10 minutes.', 'Add the noodles and cook 6 to 8 minutes.', 'Stir in shredded chicken, heat through, and add salt and pepper.']),
  r('Turkey chili', 'D', ST, 30, '4|oz|Ground turkey|113;0.5|cup|Kidney beans|90;0.5|cup|Diced tomatoes|120;0.25|cup|Diced onion|40;1|tsp|Chili powder|3;0.5|tsp|Cumin|1;2|tbsp|Shredded cheddar|14', ['Brown the turkey and onion in a pot.', 'Add chili powder, cumin, tomatoes and drained beans.', 'Simmer 15 to 20 minutes, stirring now and then.', 'Top with cheese.']),
  r('Sloppy joes', 'D', ST, 20, '4|oz|Ground beef|113;0.25|cup|Ketchup|68;1|tsp|Brown sugar|4;1|tsp|Yellow mustard|5;0.5|tsp|Worcestershire sauce|3;1|each|Hamburger bun|50', ['Brown the beef in a pan and drain the fat.', 'Stir in ketchup, brown sugar, mustard and Worcestershire.', 'Simmer 10 minutes until thick.', 'Spoon onto the bun.']),
  r('Skillet chicken breast', 'LD', ST, 20, '1|each|Chicken breast|170;1|tbsp|Olive oil|14;0.5|tsp|Garlic powder|2;0.5|tsp|Paprika|1', ['Pound the chicken to an even thickness and season with garlic powder, paprika and salt.', 'Cook in oil over medium-high heat 5 to 7 minutes per side, until 165°F.', 'Rest 5 minutes, then slice.']),
  r('Spaghetti with meat sauce', 'D', ST, 25, '3|oz|Spaghetti|85;3|oz|Ground beef|85;0.5|cup|Marinara sauce|125;1|tbsp|Parmesan|5', ['Cook the spaghetti in salted boiling water as the box says.', 'Meanwhile brown the beef in a pan and drain the fat.', 'Stir in marinara and simmer 10 minutes.', 'Toss with the pasta and top with parmesan.'])
];

/** A library recipe as a new recipe for the store (no id yet). */
export function fromLibrary(l: LibRecipe, uid: () => string): Omit<Recipe, 'id'> {
  return {
    name: l.name,
    types: [...l.types],
    method: l.method,
    mins: l.mins,
    ingredients: l.ing.map((i) => ({ id: uid(), ...i })),
    steps: [...l.steps]
  };
}
