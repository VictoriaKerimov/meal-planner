import type { Method } from '../theme';
import { LIBRARY, type LibRecipe } from './library';

/** A recipe library ("database") the user can browse and add from. */
export interface Collection {
  id: string;
  name: string;
  cuisine: string;
  blurb: string;
  cover: string; // Wikipedia article for the cover photo
  recipes: LibRecipe[];
}

export const COLLECTIONS: Collection[] = [
  {
    id: 'easy-american',
    name: 'Easy American',
    cuisine: 'American',
    blurb: 'Quick classics, mostly no-cook, chopping board, microwave and air fryer',
    cover: 'Cobb_salad',
    recipes: LIBRARY
  }
];

export const methodsIn = (c: Collection): Method[] => Array.from(new Set(c.recipes.map((r) => r.method)));
