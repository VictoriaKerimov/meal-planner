import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { C, Icon, Sheet } from '../components/ui';
import { MethodChip, RecipeThumb } from '../components/Thumb';
import { costPerServing, money } from '../lib/recipes';
import RecipeFilter, { useRecipeFilter } from '../components/RecipeFilter';

export default function Recipes() {
  const nav = useNavigate();
  const recipes = useStore((s) => s.recipes);
  const [adding, setAdding] = useState(false);
  const f = useRecipeFilter('recipes', (r) => recipes.indexOf(r));

  const shown = f.sorted(recipes.filter(f.match), (r) => r);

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

      <RecipeFilter f={f} count={shown.length} />

      {shown.length ? (
        <div className="list">
          {shown.map((r) => {
            const cost = costPerServing(r);
            return (
              <Link key={r.id} to={`/recipe/${r.id}`} className="item">
                <RecipeThumb recipe={r} size={60} />
                <span className="grow">
                  <span className="name">{r.name}</span>
                  <span className="meta" style={{ display: 'block', margin: '2px 0 5px' }}>
                    {r.types.join(', ')} · {r.mins} min{cost !== null ? ` · ${money(cost)}` : ''}
                  </span>
                  <MethodChip method={r.method} />
                </span>
                <span className="muted">{Icon.chevronRight(18)}</span>
              </Link>
            );
          })}
        </div>
      ) : null}
      <div>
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
          {choice('/recipe/import?from=library', 'Pick from the library', 'Ready-made recipes to add', C.butter)}
          {choice('/recipe/import', 'Import one', 'Paste a link or the recipe text', C.mint)}
        </div>
      </Sheet>
    </main>
  );
}
