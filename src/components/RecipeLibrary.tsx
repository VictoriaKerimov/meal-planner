import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { C, Icon, softShadow } from './ui';
import { METHODS, type Method } from '../theme';
import { COLLECTIONS, methodsIn } from '../data/collections';
import FoodCard from './FoodCard';
import { COVER_PHOTOS } from '../data/libraryImages';

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const opt = (on: boolean, dark: string) => (on ? { background: dark, color: '#fff', borderColor: dark } : { background: '#fff', color: C.ink, borderColor: C.lineStrong });

/** The list of recipe libraries, with search and a filter (cuisine, cooking method). */
export default function RecipeLibrary() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [methods, setMethods] = useState<Method[]>([]);
  const allCuisines = Array.from(new Set(COLLECTIONS.map((c) => c.cuisine)));
  const needle = q.trim().toLowerCase();
  const shown = COLLECTIONS.filter(
    (c) =>
      (!needle || c.name.toLowerCase().includes(needle) || c.cuisine.toLowerCase().includes(needle) || c.recipes.some((r) => r.name.toLowerCase().includes(needle))) &&
      (cuisines.length === 0 || cuisines.includes(c.cuisine)) &&
      (methods.length === 0 || methods.some((m) => methodsIn(c).includes(m)))
  );
  const nActive = cuisines.length + methods.length;

  return (
    <>
      <div className="row" style={{ gap: 8 }}>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="chip" style={{ height: 46, borderRadius: 23, flexShrink: 0, ...(nActive || open ? { background: C.ink, color: '#fff', borderColor: C.ink } : {}) }}>
          {Icon.filter()}
          {nActive ? `Filter · ${nActive}` : 'Filter'}
        </button>
        <label style={{ flexGrow: 1, minWidth: 0, height: 46, background: '#fff', border: `1.5px solid ${C.lineStrong}`, borderRadius: 23, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', color: C.muted }}>
          {Icon.search()}
          <input type="search" aria-label="Search libraries" placeholder="Search libraries" value={q} onChange={(e) => setQ(e.target.value)} style={{ border: 0, outline: 'none', background: 'transparent', fontSize: 16, width: '100%', minWidth: 0 }} />
        </label>
      </div>

      {open ? (
        <div style={{ background: '#fff', border: `1.5px solid ${C.lineStrong}`, borderRadius: 20, padding: 14, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: softShadow }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p className="label muted">CUISINE</p>
            <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
              {allCuisines.map((c) => (
                <button key={c} type="button" aria-pressed={cuisines.includes(c)} onClick={() => setCuisines(toggle(cuisines, c))} className="chip" style={{ height: 34, fontSize: 13, ...opt(cuisines.includes(c), C.primary) }}>
                  {c}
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
            <button type="button" onClick={() => { setCuisines([]); setMethods([]); }} style={{ height: 38, padding: '0 14px', border: 0, background: 'transparent', color: C.primaryDark, fontSize: 14, fontWeight: 700 }}>
              Clear all
            </button>
            <button type="button" onClick={() => setOpen(false)} style={{ height: 38, padding: '0 18px', border: 0, borderRadius: 19, background: C.ink, color: '#fff', fontSize: 14, fontWeight: 700 }}>
              Show {shown.length} {shown.length === 1 ? 'library' : 'libraries'}
            </button>
          </div>
        </div>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {shown.map((c) => (
          <FoodCard key={c.id} photo={COVER_PHOTOS[c.id]} height={150} onOpen={() => nav(`/recipe/library/${c.id}`)} action={<span style={{ color: C.ink }}>{Icon.chevronRight(20)}</span>}>
            <span style={{ fontFamily: 'var(--display)', fontSize: 20, fontWeight: 800, lineHeight: 1.1 }}>{c.name}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: C.primaryDark }}>
              {c.recipes.length} recipes
            </span>
            <span style={{ fontSize: 12, fontWeight: 500, color: C.muted, lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.blurb}</span>
          </FoodCard>
        ))}
        {shown.length === 0 ? <p style={{ textAlign: 'center', color: C.muted, fontWeight: 600, marginTop: 10 }}>No matches</p> : null}
      </div>
    </>
  );
}
