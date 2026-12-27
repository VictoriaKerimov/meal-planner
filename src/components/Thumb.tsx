import { useState, type ReactNode } from 'react';
import type { Recipe } from '../store';
import { METHOD_INK, METHOD_STYLE, type Method } from '../theme';
import type { Aisle } from '../lib/food';
import { C } from './ui';
import { recipePhoto } from '../lib/photos';

const line = (paths: ReactNode, s: number) => (
  <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    {paths}
  </svg>
);

const METHOD_ICON: Record<Method, ReactNode> = {
  'No cook': <><path d="M3 11h18a9 9 0 0 1-5.5 8.3h-7A9 9 0 0 1 3 11z" /><path d="M8 7.5c0-1.5 1.5-1.5 1.5-3M13 7.5c0-1.5 1.5-1.5 1.5-3" /></>,
  Chopping: <g transform="rotate(-45 12 12)"><path d="M2 8h12.5v7.5H9C5 15.5 2.5 12.5 2 8z" /><path d="M14.5 9.5H21a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-6.5" /></g>,
  Microwave: <><rect x="3" y="5" width="18" height="13" rx="2" /><path d="M16 5v13M6 18v2M18 18v2M18.5 9v.01M18.5 12v.01" /><path d="M6 11.5c1.2-1.5 2.3-1.5 3.5 0s2.3 1.5 3.5 0" /></>,
  'Air fryer': <><path d="M6 3h12l1.5 9H4.5z" /><path d="M4.5 12v6a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-6" /><path d="M10 16h4M10 7h4" /></>,
  Stove: <><path d="M4 10h12v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM16 12h5.5" /><path d="M8 7c0-1.5 1-1.5 1-3M12 7c0-1.5 1-1.5 1-3" /></>
};

/** A recipe's photo, or its cooking method's color and icon when there is no photo. */
export function RecipeThumb({ recipe, size = 56 }: { recipe: Pick<Recipe, 'name' | 'method'>; size?: number }) {
  const [failed, setFailed] = useState(false);
  const photo = recipePhoto(recipe.name);
  const m = recipe.method;
  return (
    <span aria-hidden="true" className="thumb" style={{ width: size, height: size, background: m === 'Microwave' ? C.track : METHOD_STYLE[m].bg, color: METHOD_INK[m] }}>
      {photo && !failed ? <img src={photo} alt="" loading="lazy" onError={() => setFailed(true)} /> : line(METHOD_ICON[m], Math.round(size * 0.44))}
    </span>
  );
}

/** The cooking method's color and icon, for cards without a photo. */
export function MethodIcon({ method, size = 60 }: { method: Method; size?: number }) {
  return (
    <span aria-hidden="true" className="thumb" style={{ width: size, height: size, background: method === 'Microwave' ? C.track : METHOD_STYLE[method].bg, color: METHOD_INK[method] }}>
      {line(METHOD_ICON[method], Math.round(size * 0.44))}
    </span>
  );
}

/** Small label in the cooking method's color. */
export function MethodChip({ method }: { method: Method }) {
  return (
    <span className="tag" style={{ background: METHOD_STYLE[method].bg, color: METHOD_INK[method], boxShadow: method === 'Microwave' ? `inset 0 0 0 1px ${C.lineStrong}` : undefined }}>
      {method}
    </span>
  );
}

const AISLE_LOOK: Record<Aisle, { bg: string; ink: string; icon: ReactNode }> = {
  Produce: { bg: C.mint, ink: C.mintInk, icon: <><path d="M5 19C4 10 9 4 20 4c0 11-6 16-15 15z" /><path d="M5 19L14 10" /></> },
  'Meat & fish': { bg: C.pink, ink: C.pinkInk, icon: <><path d="M3 12c3-5 9-6.5 14-2l4-3v10l-4-3c-5 4.5-11 3-14-2z" /><path d="M8 11v.01" /></> },
  'Dairy & eggs': { bg: C.sky, ink: C.skyInk, icon: <><path d="M9 3h6v3l3 4v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9l3-4z" /><path d="M6 13h12" /></> },
  Bread: { bg: C.butter, ink: C.butterInk, icon: <path d="M7 5h10a3.5 3.5 0 0 1 2 6.3V18a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18v-6.7A3.5 3.5 0 0 1 7 5z" /> },
  'Grains, pasta & cereal': { bg: C.butter, ink: C.butterInk, icon: <><path d="M12 21V9" /><path d="M12 9c-2-2-2-4 0-6 2 2 2 4 0 6zM12 14c-3 0-4.5-1.5-4.5-4.5C10.5 9.5 12 11 12 14zM12 14c3 0 4.5-1.5 4.5-4.5C13.5 9.5 12 11 12 14zM12 19c-3 0-4.5-1.5-4.5-4.5C10.5 14.5 12 16 12 19zM12 19c3 0 4.5-1.5 4.5-4.5C13.5 14.5 12 16 12 19z" /></> },
  'Canned & jarred': { bg: C.lilac, ink: C.primaryDark, icon: <><path d="M7 3h10v3H7zM7 6c-1.5 1-2 2-2 3.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.5C19 8 18.5 7 17 6" /><path d="M5 12h14M5 17h14" /></> },
  Snacks: { bg: C.lilac, ink: C.primaryDark, icon: <><path d="M20.5 12A8.5 8.5 0 1 1 12 3.5c0 2.5 1.5 4 4 4 0 2.5 2 4.5 4.5 4.5z" /><path d="M9 10v.01M9 15v.01M14 14v.01" /></> },
  'Sauces, spices & baking': { bg: C.pink, ink: C.pinkInk, icon: <><path d="M10 3h4v4l2 3v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-9l2-3z" /><path d="M8 13h8" /></> },
  Frozen: { bg: C.sky, ink: C.skyInk, icon: <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5" /> },
  Drinks: { bg: C.sky, ink: C.skyInk, icon: <><path d="M6 8h12l-1.3 11a2 2 0 0 1-2 2H9.3a2 2 0 0 1-2-2z" /><path d="M12 8l1.5-5H16" /></> },
  Household: { bg: C.track, ink: C.muted, icon: <><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><path d="M9.5 14h5" /></> },
  Other: { bg: C.track, ink: C.muted, icon: <><path d="M4 8l8-4 8 4v8l-8 4-8-4z" /><path d="M4 8l8 4 8-4M12 12v8" /></> }
};

/** Food icon in its store section's color, so the same color always means the same kind of food. */
export function AisleIcon({ aisle, size = 40 }: { aisle: Aisle; size?: number }) {
  const a = AISLE_LOOK[aisle];
  return (
    <span aria-hidden="true" className="thumb" style={{ width: size, height: size, borderRadius: 12, background: a.bg, color: a.ink }}>
      {line(a.icon, Math.round(size * 0.52))}
    </span>
  );
}
