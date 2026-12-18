import { useState } from 'react';
import { C, Icon, softShadow } from './ui';
import { MEAL_TYPES, METHODS, type MealType, type Method } from '../theme';
import type { Recipe } from '../store';

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const opt = (on: boolean, dark: string) => (on ? { background: dark, color: '#fff', borderColor: dark } : { background: '#fff', color: C.ink, borderColor: C.lineStrong });

/** Filter state for recipe lists: meal types + cooking methods (multi-select). */
export function useRecipeFilter() {
  const [types, setTypes] = useState<MealType[]>([]);
  const [methods, setMethods] = useState<Method[]>([]);
  const match = (r: Recipe) => (types.length === 0 || r.types.some((t) => types.includes(t))) && (methods.length === 0 || methods.includes(r.method));
  return { types, setTypes, methods, setMethods, match };
}

/** "Filter" button + removable active chips + the multi-select panel. */
export default function RecipeFilter({ f, count }: { f: ReturnType<typeof useRecipeFilter>; count: number }) {
  const [open, setOpen] = useState(false);
  const { types, setTypes, methods, setMethods } = f;
  const nActive = types.length + methods.length;
  return (
    <>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="chip" style={nActive || open ? { background: C.ink, color: '#fff', borderColor: C.ink } : undefined}>
          {Icon.filter()}
          {nActive ? `Filter · ${nActive}` : 'Filter'}
        </button>
        {types.map((t) => (
          <button key={t} type="button" aria-label={`Remove filter ${t}`} onClick={() => setTypes(toggle(types, t))} style={{ height: 32, padding: '0 10px', border: 0, borderRadius: 16, background: C.sky, color: C.skyInk, fontSize: 13, fontWeight: 700 }}>
            {t} ×
          </button>
        ))}
        {methods.map((m) => (
          <button key={m} type="button" aria-label={`Remove filter ${m}`} onClick={() => setMethods(toggle(methods, m))} style={{ height: 32, padding: '0 10px', border: 0, borderRadius: 16, background: C.lilac, color: C.primaryDark, fontSize: 13, fontWeight: 700 }}>
            {m} ×
          </button>
        ))}
      </div>

      {open ? (
        <div style={{ background: '#fff', border: `1.5px solid ${C.lineStrong}`, borderRadius: 20, padding: 14, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: softShadow }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p className="label muted">TYPE OF MEAL</p>
            <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
              {MEAL_TYPES.map((t) => (
                <button key={t} type="button" aria-pressed={types.includes(t)} onClick={() => setTypes(toggle(types, t))} className="chip" style={{ height: 34, fontSize: 13, ...opt(types.includes(t), C.blue) }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p className="label muted">COOKING METHOD</p>
            <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
              {METHODS.map((m) => (
                <button key={m} type="button" aria-pressed={methods.includes(m)} onClick={() => setMethods(toggle(methods, m))} className="chip" style={{ height: 34, fontSize: 13, ...opt(methods.includes(m), C.ink) }}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="between" style={{ alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => {
                setTypes([]);
                setMethods([]);
              }}
              style={{ height: 38, padding: '0 14px', border: 0, background: 'transparent', color: C.primaryDark, fontSize: 14, fontWeight: 700 }}
            >
              Clear all
            </button>
            <button type="button" onClick={() => setOpen(false)} style={{ height: 38, padding: '0 18px', border: 0, borderRadius: 19, background: C.ink, color: '#fff', fontSize: 14, fontWeight: 700 }}>
              Show {count} {count === 1 ? 'recipe' : 'recipes'}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
