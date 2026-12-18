import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { C, Icon, Sheet } from '../components/ui';
import { METHOD_STYLE } from '../theme';
import { costPerServing, money } from '../lib/recipes';
import RecipeFilter, { useRecipeFilter } from '../components/RecipeFilter';

export default function Recipes() {
  const nav = useNavigate();
  const recipes = useStore((s) => s.recipes);
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const f = useRecipeFilter();
  const needle = q.trim().toLowerCase();

  const shown = recipes
    .filter((r) => (!needle || r.name.toLowerCase().includes(needle) || r.ingredients.some((i) => i.name.toLowerCase().includes(needle))) && f.match(r))
    .sort((a, b) => a.name.localeCompare(b.name));

  const choice = (to: string, title: string, sub: string, bg: string) => (
    <button type="button" onClick={() => nav(to)} style={{ border: 0, borderRadius: 18, background: bg, padding: '14px 16px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ flexGrow: 1 }}>
        <span style={{ display: 'block', fontSize: 16, fontWeight: 700, color: C.ink }}>{title}</span>
        <span style={{ display: 'block', fontSize: 13, fontWeight: 500, color: C.muted }}>{sub}</span>
      </span>
      {Icon.chevronRight(18)}
    </button>
  );

  return (
    <main className="screen">
      <header className="head">
        <h1 className="title-xl grow">My recipes</h1>
        <button type="button" onClick={() => setAdding(true)} className="circle" aria-label="Add a recipe" style={{ background: C.lilac, borderColor: 'transparent', color: C.primaryDark }}>
          {Icon.plus()}
        </button>
      </header>

      <label style={{ height: 46, background: '#fff', border: `1.5px solid ${C.lineStrong}`, borderRadius: 23, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', color: C.muted }}>
        {Icon.search()}
        <input type="search" aria-label="Search recipes" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} style={{ border: 0, outline: 'none', background: 'transparent', fontSize: 16, width: '100%' }} />
      </label>

      <RecipeFilter f={f} count={shown.length} />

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
            <button type="button" className="link" onClick={() => setAdding(true)} style={{ color: C.primaryDark, border: 0, background: 'transparent', alignSelf: 'center' }}>
              + Add a recipe
            </button>
          </div>
        ) : shown.length === 0 ? (
          <p style={{ textAlign: 'center', color: C.muted, fontWeight: 600, marginTop: 10 }}>No matches</p>
        ) : null}
      </div>

      <Sheet open={adding} onClose={() => setAdding(false)} title="Add a recipe">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {choice('/recipe/new', 'Make my own', 'Type in the name, ingredients and steps', C.lilac)}
          {choice('/recipe/import', 'Import one', 'Paste a link or the recipe text', C.mint)}
        </div>
      </Sheet>
    </main>
  );
}
