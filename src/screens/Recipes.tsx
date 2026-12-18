import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { C, Icon } from '../components/ui';
import { MEAL_TYPES, METHODS, METHOD_STYLE, type MealType, type Method } from '../theme';
import { costPerServing, money } from '../lib/recipes';

export default function Recipes() {
  const recipes = useStore((s) => s.recipes);
  const [q, setQ] = useState('');
  const [type, setType] = useState<MealType | null>(null);
  const [method, setMethod] = useState<Method | null>(null);

  const shown = recipes
    .filter((r) => (!q.trim() || r.name.toLowerCase().includes(q.trim().toLowerCase()) || r.ingredients.some((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()))) && (!type || r.types.includes(type)) && (!method || r.method === method))
    .sort((a, b) => a.name.localeCompare(b.name));

  const chip = (on: boolean, dark: string) => (on ? { background: dark, color: '#fff', borderColor: dark } : { background: 'transparent' });

  return (
    <main className="screen">
      <header className="head">
        <h1 className="title-xl grow">Recipes</h1>
        <Link to="/recipe/new" className="circle" aria-label="New recipe" style={{ background: C.lilac, borderColor: 'transparent', color: C.primaryDark }}>
          {Icon.plus()}
        </Link>
      </header>

      <div className="row">
        <label style={{ flexGrow: 1, height: 46, background: '#fff', border: `1.5px solid ${C.lineStrong}`, borderRadius: 23, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', color: C.muted }}>
          {Icon.search()}
          <input type="search" aria-label="Search recipes" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} style={{ border: 0, outline: 'none', background: 'transparent', fontSize: 16, width: '100%' }} />
        </label>
        <Link to="/recipe/import" className="pill-btn" style={{ height: 46, borderRadius: 23, background: C.lilac, color: C.primaryDark }}>
          Import
        </Link>
      </div>

      <div className="row" style={{ overflowX: 'auto', scrollbarWidth: 'none', margin: '0 -20px', padding: '0 20px' }}>
        {MEAL_TYPES.map((t) => (
          <button key={t} type="button" className="chip" aria-pressed={type === t} onClick={() => setType(type === t ? null : t)} style={{ height: 34, fontSize: 13, ...chip(type === t, C.blue) }}>
            {t}
          </button>
        ))}
      </div>
      <div className="row" style={{ overflowX: 'auto', scrollbarWidth: 'none', margin: '-6px -20px 0', padding: '0 20px' }}>
        {METHODS.map((m) => (
          <button key={m} type="button" className="chip" aria-pressed={method === m} onClick={() => setMethod(method === m ? null : m)} style={{ height: 34, fontSize: 13, ...chip(method === m, C.ink) }}>
            {m}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {shown.map((r) => {
          const cost = costPerServing(r);
          return (
            <Link key={r.id} to={`/recipe/${r.id}`} style={{ background: METHOD_STYLE[r.method].bg, border: `1.5px solid ${r.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 18, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flexGrow: 1, minWidth: 0 }}>
                <p style={{ fontSize: 16, fontWeight: 700 }}>{r.name}</p>
                <p style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>
                  <span style={{ color: C.skyInk, fontWeight: 700 }}>{r.types.join(', ')}</span> · {r.method} · <span style={{ fontWeight: 700, color: C.ink }}>{r.mins} min</span>
                  {cost !== null ? ` · ${money(cost)}` : ''}
                </p>
              </div>
              {Icon.chevronRight(18)}
            </Link>
          );
        })}
        {recipes.length === 0 ? (
          <div className="empty" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            No recipes yet
            <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
              <Link to="/recipe/new" className="link" style={{ color: C.primaryDark }}>+ New recipe</Link>
              <Link to="/recipe/import" className="link" style={{ color: C.primaryDark }}>Import</Link>
            </div>
          </div>
        ) : shown.length === 0 ? (
          <p style={{ textAlign: 'center', color: C.muted, fontWeight: 600, marginTop: 10 }}>No matches</p>
        ) : null}
      </div>
    </main>
  );
}
