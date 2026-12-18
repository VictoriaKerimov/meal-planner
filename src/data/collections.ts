import type { Method } from '../theme';
import { LIBRARY, type LibRecipe } from './library';

/** A recipe library ("database") the user can browse and add from. */
export interface Collection {
  id: string;
  name: string;
  cuisine: string;
  blurb: string;
  recipes: LibRecipe[];
}

export const COLLECTIONS: Collection[] = [
  {
    id: 'easy-american',
    name: 'Easy American',
    cuisine: 'American',
    blurb: 'Quick classics: no-cook, chopping board, microwave, air fryer',
    recipes: LIBRARY
  }
];

export const methodsIn = (c: Collection): Method[] => Array.from(new Set(c.recipes.map((r) => r.method)));
