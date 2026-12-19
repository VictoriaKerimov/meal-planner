import type { Method } from '../theme';
import { LIBRARY, type LibRecipe } from './library';
import { VICKY_FAVES } from './vickyFaves';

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
  },
  {
    id: 'vickys-faves',
    name: 'Vicky\'s faves 😋',
    cuisine: 'American',
    blurb: 'High protein, lower calorie, with a short shared grocery list',
    recipes: VICKY_FAVES
  }
];

export const methodsIn = (c: Collection): Method[] => Array.from(new Set(c.recipes.map((r) => r.method)));
