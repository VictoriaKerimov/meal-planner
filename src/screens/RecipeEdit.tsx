import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, type Ingredient, type Recipe } from '../store';
import { BackButton, C, Icon, NutritionBars } from '../components/ui';
import TimerDial from '../components/TimerDial';
import IngredientSheet, { SourceTag } from '../components/IngredientSheet';
import { MEAL_TYPES, METHODS, METHOD_INK, METHOD_STYLE, type MealType, type Method } from '../theme';
import { costPerServing, formatAmount, money, recipeNutrition } from '../lib/recipes';

const BLANK: Omit<Recipe, 'id'> = { name: '', types: [], method: 'No cook', mins: 5, ingredients: [] };

export default function RecipeEditRoute() {
  const { id } = useParams();
  return <RecipeEdit key={id ?? 'new'} id={id} />;
}

function RecipeEdit({ id }: { id?: string }) {
  const nav = useNavigate();
  const { recipes, addRecipe, updateRecipe, deleteRecipe } = useStore();
  const existing = recipes.find((r) => r.id === id);
  const [r, setR] = useState<Omit<Recipe, 'id'>>(existing ?? BLANK);
  const [editing, setEditing] = useState<Ingredient | null | 'new'>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [stepsOpen, setStepsOpen] = useState(false);
  const steps = r.steps ?? [];

  const set = (patch: Partial<Recipe>) => setR({ ...r, ...patch });
  const toggleType = (t: MealType) => set({ types: r.types.includes(t) ? r.types.filter((x) => x !== t) : MEAL_TYPES.filter((x) => x === t || r.types.includes(x)) });
  const cost = costPerServing(r);
  const nutrition = recipeNutrition(r);
  const canSave = r.name.trim().length > 0 && r.types.length > 0;

  const persist = (): string | null => {
    if (!canSave) return null;
    const clean = { ...r, name: r.name.trim(), steps: (r.steps ?? []).map((s) => s.trim()).filter(Boolean) };
    if (existing) {
      updateRecipe(existing.id, clean);
      return existing.id;
    }
    return addRecipe(clean);
  };

  // Saved recipes keep every change right away (removing an ingredient, edits, etc.),
  // so leaving with the back arrow doesn't lose anything.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (existing) persist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r]);

  const save = () => {
    if (persist()) nav(-1);
  };

  const exportIt = () => {
    const rid = persist();
    if (rid) nav(`/recipe/${rid}/export`, { replace: !existing });
  };

  return (
    <main className="screen no-nav">
      <header className="head">
        <BackButton label="Back" />
        <h1 className="title-l grow">{existing ? 'Edit recipe' : 'New recipe'}</h1>
        <button type="button" onClick={exportIt} disabled={!canSave} aria-label="Export ingredients and nutrition" style={{ height: 44, padding: '0 14px', border: 0, borderRadius: 22, background: C.lilac, color: C.primaryDark, display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 700, opacity: canSave ? 1 : 0.5 }}>
          {Icon.share()}Export
        </button>
      </header>

      <label className="stack">
        Name
        <input className="field" value={r.name} onChange={(e) => set({ name: e.target.value })} placeholder="Yogurt berry bowl" />
      </label>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: C.mint, borderRadius: 20, padding: '12px 16px' }}>
        <p style={{ fontSize: 14, fontWeight: 700 }}>Cost per serving</p>
        <p style={{ fontFamily: 'var(--display)', fontSize: 20, fontWeight: 700 }}>{cost !== null ? `~${money(cost)}` : 'Not set'}</p>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--body)' }}>Type of meal</h2>
        <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
          {MEAL_TYPES.map((t) => {
            const on = r.types.includes(t);
            return (
              <button key={t} type="button" aria-pressed={on} onClick={() => toggleType(t)} className="chip" style={on ? { background: C.butter, color: C.butterInk, borderColor: 'transparent' } : undefined}>
                {on ? '✓ ' : ''}
                {t}
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--body)' }}>Cooking method</h2>
        <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
          {METHODS.map((m: Method) => {
            const on = r.method === m;
            return (
              <button key={m} type="button" aria-pressed={on} onClick={() => set({ method: m })} className="chip" style={on ? { background: METHOD_STYLE[m].bg, color: METHOD_INK[m], borderColor: m === 'Microwave' ? C.lineStrong : 'transparent' } : undefined}>
                {on ? '✓ ' : ''}
                {m}
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--body)' }}>Time to make</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 24, padding: '14px 16px' }}>
          <TimerDial value={r.mins} onChange={(mins) => set({ mins })} />
          <div>
            <p style={{ fontFamily: 'var(--display)', fontSize: 36, fontWeight: 600, lineHeight: 1 }}>{r.mins}</p>
            <p style={{ fontSize: 15, fontWeight: 500, color: C.muted }}>minutes</p>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 style={{ fontSize: 16, fontWeight: 700 }}>Ingredients</h2>
        {r.ingredients.map((i) => (
          <button key={i.id} type="button" onClick={() => setEditing(i)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 15, background: 'transparent', border: 0, padding: 0, textAlign: 'left' }}>
            <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {i.name} <SourceTag source={i.source ?? (nutrition.estimated.includes(i.name) ? 'EST' : undefined)} />
            </span>
            <span style={{ color: C.muted, fontWeight: 500, whiteSpace: 'nowrap' }}>{formatAmount(i)}</span>
          </button>
        ))}
        <button type="button" onClick={() => setEditing('new')} style={{ alignSelf: 'flex-start', height: 36, padding: '0 14px', border: '1.5px dashed #B9ACE8', borderRadius: 18, background: 'transparent', color: C.primaryDark, fontSize: 14, fontWeight: 700 }}>
          + Add ingredient
        </button>
      </section>

      <section className="card" style={{ gap: stepsOpen ? 10 : 0 }}>
        <button type="button" onClick={() => setStepsOpen(!stepsOpen)} aria-expanded={stepsOpen} style={{ border: 0, background: 'transparent', padding: 0, display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--display)', fontSize: 16, fontWeight: 700, textAlign: 'left' }}>
          <span style={{ flexGrow: 1 }}>
            Steps <span style={{ fontFamily: 'var(--body)', fontSize: 13, fontWeight: 700, color: C.muted }}>{steps.filter((x) => x.trim()).length}</span>
          </span>
          {Icon.chevronDown(18, stepsOpen ? 180 : 0)}
        </button>
        {stepsOpen ? (
          <>
            {steps.map((st, i) => (
              <div key={i} className="row" style={{ alignItems: 'flex-start' }}>
                <span style={{ width: 24, height: 24, flexShrink: 0, borderRadius: 12, background: C.lilac, color: C.primaryDark, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>{i + 1}</span>
                <textarea
                  aria-label={`Step ${i + 1}`}
                  value={st}
                  rows={Math.max(1, Math.ceil(st.length / 34))}
                  onChange={(e) => set({ steps: steps.map((x, j) => (j === i ? e.target.value : x)) })}
                  style={{ flexGrow: 1, border: 0, outline: 'none', resize: 'none', fontSize: 15, lineHeight: 1.45, background: 'transparent', padding: '3px 0', fontFamily: 'inherit' }}
                />
                <button type="button" aria-label={`Remove step ${i + 1}`} onClick={() => set({ steps: steps.filter((_, j) => j !== i) })} style={{ width: 26, height: 26, flexShrink: 0, border: 0, borderRadius: 13, background: C.track, color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                  {Icon.close(12)}
                </button>
              </div>
            ))}
            <button type="button" onClick={() => set({ steps: [...steps, ''] })} style={{ alignSelf: 'flex-start', height: 36, padding: '0 14px', border: '1.5px dashed #B9ACE8', borderRadius: 18, background: 'transparent', color: C.primaryDark, fontSize: 14, fontWeight: 700 }}>
              + Add step
            </button>
          </>
        ) : null}
      </section>

      <section className="card">
        <div className="between">
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Nutrition</h2>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.muted }}>per serving · % daily value</p>
        </div>
        <NutritionBars totals={nutrition.totals} />
        {nutrition.estimated.length ? <p style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>Includes estimates for {nutrition.estimated.length === 1 ? '1 ingredient' : `${nutrition.estimated.length} ingredients`}. Tap one to look up exact values.</p> : null}
        {!nutrition.complete && r.ingredients.length ? <p style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>Some ingredients have no nutrition yet. Tap one to look it up.</p> : null}
      </section>

      <button type="button" className="big-btn" onClick={save} disabled={!canSave}>
        Save recipe
      </button>
      {!canSave && r.name.trim() ? <p style={{ textAlign: 'center', fontSize: 13, color: C.muted, marginTop: -6 }}>Pick at least one type of meal</p> : null}

      {existing ? (
        confirmDelete ? (
          <div className="row" style={{ justifyContent: 'center' }}>
            <button
              type="button"
              className="small-btn"
              style={{ background: C.redStrong, color: '#fff', borderColor: C.redStrong }}
              onClick={() => {
                deleteRecipe(existing.id);
                nav('/recipes', { replace: true });
              }}
            >
              Delete it
            </button>
            <button type="button" className="small-btn" onClick={() => setConfirmDelete(false)}>
              Keep it
            </button>
          </div>
        ) : (
          <button type="button" className="link" style={{ alignSelf: 'center', color: C.muted }} onClick={() => setConfirmDelete(true)}>
            Delete recipe
          </button>
        )
      ) : null}

      <IngredientSheet
        open={editing !== null}
        initial={editing === 'new' ? null : editing}
        onClose={() => setEditing(null)}
        onSave={(ing) => set({ ingredients: r.ingredients.some((x) => x.id === ing.id) ? r.ingredients.map((x) => (x.id === ing.id ? ing : x)) : [...r.ingredients, ing] })}
        onDelete={editing && editing !== 'new' ? () => set({ ingredients: r.ingredients.filter((x) => x.id !== editing.id) }) : undefined}
      />
    </main>
  );
}
