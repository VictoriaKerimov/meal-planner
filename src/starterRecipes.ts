import type { Recipe, Ingredient, Nutrients } from './store';

// Starter recipes from the design so the planner isn't empty on day one.
// Nutrition is per 100 g, approximate values from USDA FoodData Central (SR Legacy).
// Edit or delete any of them in the app.

const n = (calories: number, protein: number, carbs: number, fat: number, fiber: number, sodium: number): Nutrients => ({ calories, protein, carbs, fat, fiber, sodium });

const F = {
  greekYogurt: n(59, 10.2, 3.6, 0.4, 0, 36),
  berries: n(57, 0.7, 14.5, 0.3, 2.4, 1),
  granola: n(489, 13.7, 53.9, 24.3, 8.8, 26),
  oats: n(379, 13.2, 67.7, 6.5, 10.1, 6),
  milk: n(50, 3.3, 4.8, 2, 0, 47),
  honey: n(304, 0.3, 82.4, 0, 0.2, 4),
  chicken: n(165, 31, 0, 3.6, 0, 74),
  rice: n(130, 2.7, 28.2, 0.3, 0.4, 1),
  peas: n(81, 5.4, 14.5, 0.4, 5.1, 5),
  tortilla: n(312, 8.3, 51.6, 8.1, 3.6, 600),
  romaine: n(17, 1.2, 3.3, 0.3, 2.1, 8),
  caesar: n(542, 2.2, 3.3, 57.9, 0.2, 1209),
  parmesan: n(420, 35, 3.5, 28, 0, 1500),
  spinach: n(23, 2.9, 3.6, 0.4, 2.2, 79),
  cucumber: n(15, 0.7, 3.6, 0.1, 0.5, 2),
  feta: n(265, 14.2, 3.9, 21.5, 0, 1116),
  oliveOil: n(884, 0, 0, 100, 0, 2),
  lemon: n(22, 0.4, 6.9, 0.2, 0.3, 1),
  chickpeas: n(139, 7, 22.5, 2.8, 6.4, 246),
  blackBeans: n(91, 6, 16.5, 0.3, 6.9, 380),
  salsa: n(36, 1.5, 7, 0.2, 1.9, 711),
  apple: n(52, 0.3, 13.8, 0.2, 2.4, 1),
  peanutButter: n(588, 25, 20, 50, 6, 430),
  egg: n(143, 12.6, 0.7, 9.5, 0, 142),
  soySauce: n(53, 8.1, 4.9, 0.6, 0.8, 5493),
  mixedVeg: n(65, 3.3, 13.5, 0.5, 4, 47)
};

type Starter = Omit<Recipe, 'id' | 'ingredients'> & { ingredients: Omit<Ingredient, 'id'>[] };

const i = (name: string, qty: number, unit: Ingredient['unit'], grams: number, per100g: Nutrients): Omit<Ingredient, 'id'> => ({ name, qty, unit, grams, per100g, source: 'USDA' });

export const STARTER_RECIPES: Starter[] = [
  {
    name: 'Yogurt berry bowl', types: ['Breakfast', 'Snack'], method: 'No cook', mins: 5,
    ingredients: [i('Greek yogurt', 1, 'cup', 225, F.greekYogurt), i('Berries', 0.5, 'cup', 75, F.berries), i('Granola', 0.25, 'cup', 30, F.granola)]
  },
  {
    name: 'Overnight oats', types: ['Breakfast'], method: 'No cook', mins: 5,
    ingredients: [i('Rolled oats', 0.5, 'cup', 40, F.oats), i('Milk', 0.5, 'cup', 120, F.milk), i('Greek yogurt', 0.25, 'cup', 60, F.greekYogurt), i('Honey', 1, 'tsp', 7, F.honey)]
  },
  {
    name: 'Chicken & rice bowl', types: ['Lunch', 'Dinner'], method: 'Microwave', mins: 5,
    ingredients: [i('Rotisserie chicken', 4, 'oz', 113, F.chicken), i('Jasmine rice', 1, 'cup', 160, F.rice), i('Frozen peas', 0.5, 'cup', 70, F.peas)]
  },
  {
    name: 'Chicken Caesar wrap', types: ['Lunch', 'Dinner'], method: 'No cook', mins: 10,
    ingredients: [i('Tortillas', 1, 'each', 70, F.tortilla), i('Rotisserie chicken', 3, 'oz', 85, F.chicken), i('Romaine', 1, 'cup', 47, F.romaine), i('Caesar dressing', 1, 'tbsp', 15, F.caesar), i('Parmesan', 1, 'tbsp', 5, F.parmesan)]
  },
  {
    name: 'Crunchy spinach salad', types: ['Lunch', 'Dinner'], method: 'No cook', mins: 10,
    ingredients: [i('Spinach', 2, 'cup', 60, F.spinach), i('Cucumbers', 0.5, 'each', 150, F.cucumber), i('Feta', 1, 'oz', 28, F.feta), i('Rotisserie chicken', 3, 'oz', 85, F.chicken), i('Olive oil', 1, 'tbsp', 14, F.oliveOil), i('Lemons', 1, 'tbsp', 15, F.lemon)]
  },
  {
    name: 'Crispy chickpea bowl', types: ['Dinner', 'Snack'], method: 'Air fryer', mins: 15,
    ingredients: [i('Chickpeas', 0.5, 'each', 120, F.chickpeas), i('Olive oil', 1, 'tsp', 5, F.oliveOil), i('Jasmine rice', 0.75, 'cup', 120, F.rice), i('Cucumbers', 0.5, 'each', 150, F.cucumber)]
  },
  {
    name: 'Rice & beans', types: ['Lunch', 'Dinner'], method: 'Microwave', mins: 5,
    ingredients: [i('Jasmine rice', 1, 'cup', 160, F.rice), i('Black beans', 0.5, 'cup', 120, F.blackBeans), i('Salsa', 2, 'tbsp', 32, F.salsa)]
  },
  {
    name: 'Apple & peanut butter', types: ['Snack'], method: 'No cook', mins: 2,
    ingredients: [i('Apples', 1, 'each', 180, F.apple), i('Peanut butter', 2, 'tbsp', 32, F.peanutButter)]
  },
  {
    name: 'Egg fried rice', types: ['Dinner'], method: 'Stove', mins: 15,
    ingredients: [i('Eggs', 2, 'each', 100, F.egg), i('Jasmine rice', 1, 'cup', 160, F.rice), i('Frozen mixed vegetables', 0.5, 'cup', 70, F.mixedVeg), i('Soy sauce', 1, 'tbsp', 16, F.soySauce)]
  }
];
