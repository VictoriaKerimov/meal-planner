import type { Recipe, Unit } from '../store';
import type { MealType, Method } from '../theme';

/** A built-in recipe: 1 serving, ingredients as [qty, unit, name, grams]. */
export interface LibRecipe {
  key: string;
  name: string;
  types: MealType[];
  method: Method;
  mins: number;
  ing: [number, Unit, string, number][];
  steps: string[];
}

const B: MealType = 'Breakfast';
const L: MealType = 'Lunch';
const D: MealType = 'Dinner';
const S: MealType = 'Snack';

// Leans on no-cook, chopping-board, microwave and air fryer meals; only a few easy stove ones.
export const LIBRARY: LibRecipe[] = [
  // ---- No cook
  { key: 'overnight-oats', name: 'Overnight oats', types: [B], method: 'No cook', mins: 5, ing: [[0.5, 'cup', 'Rolled oats', 40], [0.5, 'cup', 'Milk', 120], [0.25, 'cup', 'Greek yogurt', 60], [1, 'tbsp', 'Chia seeds', 12], [0.5, 'cup', 'Berries', 75], [1, 'tsp', 'Honey', 7]], steps: ['Stir oats, milk, yogurt and chia seeds in a jar.', 'Cover and chill overnight.', 'Top with berries and honey in the morning.'] },
  { key: 'yogurt-parfait', name: 'Yogurt parfait', types: [B, S], method: 'No cook', mins: 5, ing: [[1, 'cup', 'Greek yogurt', 225], [0.5, 'cup', 'Berries', 75], [0.25, 'cup', 'Granola', 30], [1, 'tsp', 'Honey', 7]], steps: ['Spoon half the yogurt into a glass or bowl.', 'Add half the berries and granola.', 'Repeat the layers and drizzle with honey.'] },
  { key: 'pb-banana-toast', name: 'Peanut butter banana toast', types: [B, S], method: 'No cook', mins: 5, ing: [[2, 'each', 'Bread slices', 60], [2, 'tbsp', 'Peanut butter', 32], [1, 'each', 'Banana', 118], [1, 'tsp', 'Honey', 7]], steps: ['Toast the bread if you like.', 'Spread with peanut butter.', 'Slice the banana on top and drizzle with honey.'] },
  { key: 'turkey-wrap', name: 'Turkey & cheese wrap', types: [L], method: 'No cook', mins: 5, ing: [[1, 'each', 'Tortilla', 70], [3, 'oz', 'Sliced turkey', 85], [1, 'each', 'Cheese slice', 21], [0.5, 'cup', 'Spinach', 15], [1, 'tbsp', 'Mustard', 15]], steps: ['Spread mustard on the tortilla.', 'Layer turkey, cheese and spinach.', 'Roll up tightly and cut in half.'] },
  { key: 'hummus-plate', name: 'Hummus snack plate', types: [L, S], method: 'No cook', mins: 5, ing: [[0.25, 'cup', 'Hummus', 62], [1, 'each', 'Pita', 60], [0.5, 'cup', 'Baby carrots', 64], [0.5, 'cup', 'Cherry tomatoes', 75], [1, 'oz', 'Cheese cubes', 28]], steps: ['Scoop hummus into a small bowl.', 'Cut the pita into triangles.', 'Arrange everything on a plate for dipping.'] },
  { key: 'apple-pb', name: 'Apple & peanut butter', types: [S], method: 'No cook', mins: 3, ing: [[1, 'each', 'Apple', 180], [2, 'tbsp', 'Peanut butter', 32]], steps: ['Core and slice the apple.', 'Serve with peanut butter for dipping.'] },
  { key: 'cottage-fruit', name: 'Cottage cheese & fruit', types: [B, S], method: 'No cook', mins: 3, ing: [[1, 'cup', 'Cottage cheese', 226], [0.5, 'cup', 'Pineapple chunks', 80], [1, 'tsp', 'Honey', 7]], steps: ['Spoon cottage cheese into a bowl.', 'Top with pineapple and a little honey.'] },
  { key: 'tuna-crackers', name: 'Tuna salad & crackers', types: [L, S], method: 'No cook', mins: 5, ing: [[1, 'each', 'Can of tuna', 142], [1, 'tbsp', 'Mayo', 14], [1, 'tsp', 'Mustard', 5], [8, 'each', 'Crackers', 30]], steps: ['Drain the tuna.', 'Mix with mayo and mustard.', 'Serve on crackers.'] },
  { key: 'pb-smoothie', name: 'Banana peanut butter smoothie', types: [B], method: 'No cook', mins: 5, ing: [[1, 'each', 'Banana', 118], [1, 'cup', 'Milk', 240], [1, 'tbsp', 'Peanut butter', 16], [0.5, 'cup', 'Ice', 120]], steps: ['Put everything in a blender.', 'Blend until smooth.'] },

  // ---- Chopping board
  { key: 'cucumber-feta', name: 'Cucumber feta salad', types: [L, D], method: 'Chopping', mins: 10, ing: [[1, 'each', 'Cucumber', 300], [0.25, 'cup', 'Feta', 38], [0.25, 'each', 'Red onion', 28], [1, 'tbsp', 'Olive oil', 14], [1, 'tbsp', 'Lemon juice', 15]], steps: ['Chop the cucumber into half moons.', 'Thinly slice the red onion.', 'Toss with feta, olive oil, lemon juice, salt and pepper.'] },
  { key: 'caprese', name: 'Caprese salad', types: [L, S], method: 'Chopping', mins: 10, ing: [[1, 'each', 'Tomato', 180], [3, 'oz', 'Fresh mozzarella', 85], [4, 'each', 'Basil leaves', 2], [1, 'tbsp', 'Olive oil', 14], [1, 'tsp', 'Balsamic glaze', 5]], steps: ['Slice the tomato and mozzarella.', 'Layer them on a plate with basil.', 'Drizzle with olive oil and balsamic, then add salt.'] },
  { key: 'greek-salad', name: 'Greek salad', types: [L, D], method: 'Chopping', mins: 10, ing: [[0.5, 'each', 'Cucumber', 150], [1, 'each', 'Tomato', 180], [0.5, 'each', 'Bell pepper', 60], [0.25, 'cup', 'Feta', 38], [6, 'each', 'Kalamata olives', 25], [1, 'tbsp', 'Olive oil', 14]], steps: ['Chop the cucumber, tomato and bell pepper into chunks.', 'Add olives and crumbled feta.', 'Dress with olive oil, salt and oregano.'] },
  { key: 'chickpea-salad', name: 'Chickpea salad', types: [L, D], method: 'Chopping', mins: 10, ing: [[1, 'cup', 'Chickpeas', 160], [0.5, 'each', 'Cucumber', 150], [0.5, 'cup', 'Cherry tomatoes', 75], [2, 'tbsp', 'Parsley', 8], [1, 'tbsp', 'Olive oil', 14], [1, 'tbsp', 'Lemon juice', 15]], steps: ['Rinse and drain the chickpeas.', 'Chop the cucumber, halve the tomatoes and chop the parsley.', 'Toss everything with olive oil, lemon juice and salt.'] },
  { key: 'caesar-wrap', name: 'Chicken Caesar wrap', types: [L, D], method: 'Chopping', mins: 10, ing: [[1, 'each', 'Tortilla', 70], [4, 'oz', 'Rotisserie chicken', 113], [1, 'cup', 'Romaine', 47], [2, 'tbsp', 'Caesar dressing', 30], [2, 'tbsp', 'Parmesan', 10]], steps: ['Shred the chicken and chop the romaine.', 'Toss with Caesar dressing and parmesan.', 'Pile onto the tortilla and roll it up.'] },
  { key: 'cobb-salad', name: 'Easy Cobb salad', types: [L, D], method: 'Chopping', mins: 10, ing: [[2, 'cup', 'Romaine', 94], [3, 'oz', 'Rotisserie chicken', 85], [1, 'each', 'Hard-boiled egg', 50], [0.5, 'each', 'Avocado', 75], [0.5, 'cup', 'Cherry tomatoes', 75], [2, 'tbsp', 'Ranch dressing', 30]], steps: ['Chop the romaine and put it in a bowl.', 'Dice the chicken, egg and avocado; halve the tomatoes.', 'Arrange in rows on the lettuce and add ranch.'] },
  { key: 'avocado-toast', name: 'Avocado toast', types: [B, S], method: 'Chopping', mins: 5, ing: [[1, 'each', 'Bread slice', 30], [0.5, 'each', 'Avocado', 75], [1, 'tsp', 'Lemon juice', 5]], steps: ['Toast the bread.', 'Mash the avocado with lemon juice, salt and pepper.', 'Spread it on the toast. Add chili flakes if you like.'] },
  { key: 'veggies-ranch', name: 'Veggie sticks & ranch', types: [S], method: 'Chopping', mins: 5, ing: [[1, 'each', 'Bell pepper', 120], [0.5, 'each', 'Cucumber', 150], [1, 'cup', 'Baby carrots', 128], [2, 'tbsp', 'Ranch dressing', 30]], steps: ['Slice the pepper and cucumber into sticks.', 'Serve with carrots and ranch for dipping.'] },
  { key: 'fruit-salad', name: 'Fruit salad', types: [B, S], method: 'Chopping', mins: 10, ing: [[1, 'cup', 'Strawberries', 150], [1, 'each', 'Kiwi', 75], [0.5, 'cup', 'Grapes', 75], [1, 'tsp', 'Lime juice', 5]], steps: ['Hull and halve the strawberries.', 'Peel and dice the kiwi; halve the grapes.', 'Toss with a squeeze of lime.'] },

  // ---- Microwave
  { key: 'chicken-rice', name: 'Chicken & rice bowl', types: [L, D], method: 'Microwave', mins: 5, ing: [[1, 'cup', 'Microwave rice', 160], [4, 'oz', 'Rotisserie chicken', 113], [1, 'cup', 'Frozen broccoli', 90], [1, 'tbsp', 'Soy sauce', 16]], steps: ['Microwave the rice as the pack says.', 'Microwave the broccoli in a covered bowl for 3 minutes.', 'Top the rice with chicken and broccoli, then add soy sauce.'] },
  { key: 'mug-eggs', name: 'Microwave scrambled eggs', types: [B], method: 'Microwave', mins: 3, ing: [[2, 'each', 'Eggs', 100], [2, 'tbsp', 'Milk', 30], [2, 'tbsp', 'Shredded cheese', 14]], steps: ['Whisk eggs and milk in a greased mug.', 'Microwave 45 seconds, stir, then 30 seconds more.', 'Stir in cheese, salt and pepper.'] },
  { key: 'oatmeal', name: 'Microwave oatmeal', types: [B], method: 'Microwave', mins: 3, ing: [[0.5, 'cup', 'Rolled oats', 40], [1, 'cup', 'Milk', 240], [1, 'tbsp', 'Brown sugar', 12], [0.5, 'each', 'Banana', 59]], steps: ['Stir oats and milk in a big bowl.', 'Microwave 2 minutes, stirring halfway.', 'Top with sliced banana and brown sugar.'] },
  { key: 'baked-potato', name: 'Microwave baked potato', types: [L, D], method: 'Microwave', mins: 10, ing: [[1, 'each', 'Russet potato', 300], [1, 'tbsp', 'Butter', 14], [0.25, 'cup', 'Shredded cheese', 28], [2, 'tbsp', 'Sour cream', 24]], steps: ['Scrub the potato and poke it all over with a fork.', 'Microwave 5 minutes, flip, then 3 to 5 minutes more until soft.', 'Split it open and add butter, cheese and sour cream.'] },
  { key: 'rice-beans', name: 'Rice & beans', types: [L, D], method: 'Microwave', mins: 5, ing: [[1, 'cup', 'Microwave rice', 160], [0.5, 'cup', 'Black beans', 86], [2, 'tbsp', 'Salsa', 32], [2, 'tbsp', 'Shredded cheese', 14]], steps: ['Microwave the rice as the pack says.', 'Rinse the beans and microwave them 1 minute.', 'Top the rice with beans, salsa and cheese.'] },
  { key: 'quesadilla', name: 'Microwave quesadilla', types: [L, S], method: 'Microwave', mins: 3, ing: [[1, 'each', 'Tortilla', 70], [0.5, 'cup', 'Shredded cheese', 56], [2, 'tbsp', 'Salsa', 32]], steps: ['Sprinkle cheese over half the tortilla and fold it.', 'Microwave 45 to 60 seconds until the cheese melts.', 'Cut into wedges and serve with salsa.'] },
  { key: 'sweet-potato', name: 'Microwave sweet potato', types: [L, D, S], method: 'Microwave', mins: 8, ing: [[1, 'each', 'Sweet potato', 200], [1, 'tbsp', 'Butter', 14], [1, 'tsp', 'Cinnamon', 3]], steps: ['Poke the sweet potato with a fork.', 'Microwave 5 to 7 minutes, turning once, until soft.', 'Split open and add butter and cinnamon.'] },

  // ---- Air fryer
  { key: 'af-chickpeas', name: 'Crispy chickpeas', types: [S], method: 'Air fryer', mins: 15, ing: [[1, 'cup', 'Chickpeas', 160], [1, 'tsp', 'Olive oil', 5], [0.5, 'tsp', 'Paprika', 1]], steps: ['Rinse, drain and pat the chickpeas very dry.', 'Toss with oil, paprika and salt.', 'Air fry at 390°F for 12 to 15 minutes, shaking halfway.'] },
  { key: 'af-chicken-bites', name: 'Air fryer chicken bites', types: [L, D], method: 'Air fryer', mins: 15, ing: [[5, 'oz', 'Chicken breast', 142], [1, 'tsp', 'Olive oil', 5], [0.5, 'tsp', 'Garlic powder', 2], [0.5, 'tsp', 'Paprika', 1]], steps: ['Cut the chicken into bite-size pieces.', 'Toss with oil, garlic powder, paprika and salt.', 'Air fry at 400°F for 10 to 12 minutes, shaking halfway.'] },
  { key: 'af-salmon', name: 'Air fryer salmon', types: [D], method: 'Air fryer', mins: 12, ing: [[5, 'oz', 'Salmon fillet', 142], [1, 'tsp', 'Olive oil', 5], [1, 'tbsp', 'Lemon juice', 15]], steps: ['Pat the salmon dry and rub with oil, salt and pepper.', 'Air fry at 400°F for 8 to 10 minutes.', 'Squeeze lemon on top.'] },
  { key: 'af-potatoes', name: 'Air fryer potato wedges', types: [L, D, S], method: 'Air fryer', mins: 20, ing: [[1, 'each', 'Russet potato', 300], [1, 'tbsp', 'Olive oil', 14], [0.5, 'tsp', 'Garlic powder', 2]], steps: ['Cut the potato into wedges.', 'Toss with oil, garlic powder and salt.', 'Air fry at 400°F for 18 to 20 minutes, shaking halfway.'] },
  { key: 'af-broccoli', name: 'Air fryer broccoli', types: [D, S], method: 'Air fryer', mins: 10, ing: [[2, 'cup', 'Broccoli florets', 180], [1, 'tsp', 'Olive oil', 5], [2, 'tbsp', 'Parmesan', 10]], steps: ['Toss broccoli with oil and salt.', 'Air fry at 375°F for 7 to 9 minutes.', 'Sprinkle with parmesan.'] },
  { key: 'af-tofu', name: 'Crispy air fryer tofu', types: [L, D], method: 'Air fryer', mins: 20, ing: [[6, 'oz', 'Firm tofu', 170], [1, 'tbsp', 'Soy sauce', 16], [1, 'tbsp', 'Cornstarch', 8]], steps: ['Press the tofu dry and cut it into cubes.', 'Toss with soy sauce, then cornstarch.', 'Air fry at 400°F for 15 minutes, shaking halfway.'] },

  // ---- Stove (just a few easy ones)
  { key: 'plain-rice', name: 'Plain rice', types: [L, D], method: 'Stove', mins: 20, ing: [[0.5, 'cup', 'White rice', 92], [1, 'cup', 'Water', 240]], steps: ['Rinse the rice.', 'Bring rice, water and a pinch of salt to a boil.', 'Cover, turn to low and cook 15 minutes. Rest 5 minutes, then fluff.'] },
  { key: 'boiled-eggs', name: 'Hard-boiled eggs', types: [B, S], method: 'Stove', mins: 15, ing: [[2, 'each', 'Eggs', 100]], steps: ['Cover the eggs with cold water in a pot.', 'Bring to a boil, then turn off the heat and cover for 10 minutes.', 'Move to cold water, then peel.'] }
];

/** A library recipe as a new recipe for the store (no id yet). */
export function fromLibrary(l: LibRecipe, uid: () => string): Omit<Recipe, 'id'> {
  return {
    name: l.name,
    types: [...l.types],
    method: l.method,
    mins: l.mins,
    ingredients: l.ing.map(([qty, unit, name, grams]) => ({ id: uid(), qty, unit, name, grams })),
    steps: [...l.steps]
  };
}
