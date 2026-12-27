import { LIB_PHOTOS } from '../data/libraryImages';

/** The library photo for a recipe, matched by name (recipes added from a library keep its name). */
export function recipePhoto(name: string): string | undefined {
  return LIB_PHOTOS[name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')];
}
