import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C, Icon, NutritionBars } from '../components/ui';
import { MethodChip } from '../components/Thumb';
import { costPerServing, formatAmount, money, recipeNutrition } from '../lib/recipes';
import { recipePhoto } from '../lib/photos';

/** Reading view of a recipe. Editing lives on its own screen, behind the pencil. */
export default function RecipeView() {
  const { id } = useParams();
  const nav = useNavigate();
  const r = useStore((s) => s.recipes.find((x) => x.id === id));
  const [done, setDone] = useState<number[]>([]);
  const [noPhoto, setNoPhoto] = useState(false);
  if (!r) return <Navigate to="/recipes" replace />;

  const photo = noPhoto ? undefined : recipePhoto(r.name);
  const cost = costPerServing(r);
  const { totals, any, complete, estimated } = recipeNutrition(r);
  const steps = (r.steps ?? []).filter((s) => s.trim());
  const stats = [
    { label: 'minutes', value: String(r.mins) },
    ...(any ? [{ label: 'calories', value: String(Math.round(totals.calories)) }, { label: 'protein', value: `${Math.round(totals.protein)} g` }] : []),
    ...(cost !== null ? [{ label: 'a serving', value: money(cost) }] : [])
  ];
  const toggle = (i: number) => setDone(done.includes(i) ? done.filter((x) => x !== i) : [...done, i]);

  return (
    <main className="screen no-nav">
      <header className="head">
        <BackButton label="Back" />
        <span className="grow" />
        <Link to={`/recipe/${r.id}/export`} className="circle" aria-label="Export ingredients and nutrition">
          {Icon.share(20)}
        </Link>
        <button type="button" className="circle" aria-label="Edit recipe" onClick={() => nav(`/recipe/${r.id}/edit`)}>
          {Icon.pencil()}
        </button>
      </header>

      {photo ? <img src={photo} alt="" onError={() => setNoPhoto(true)} style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 20, display: 'block' }} /> : null}

      <div>
        <h1 className="title-l">{r.name}</h1>
        <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          <MethodChip method={r.method} />
          {r.types.map((t) => (
            <span key={t} className="tag" style={{ background: C.track, color: C.muted }}>
              {t}
            </span>
          ))}
        </div>
      </div>

      <dl className="stats">
        {stats.map((s) => (
          <div key={s.label}>
            <dd>{s.value}</dd>
            <dt>{s.label}</dt>
          </div>
        ))}
      </dl>

      <section className="card">
        <div className="between">
          <h2 className="h2">Ingredients</h2>
          <p className="meta">1 serving</p>
        </div>
        {r.ingredients.length ? (
          <div className="rows">
            {r.ingredients.map((i) => (
              <div key={i.id} className="between" style={{ padding: '10px 0', fontSize: 15 }}>
                <span style={{ fontWeight: 500 }}>{i.name}</span>
                <span className="muted" style={{ whiteSpace: 'nowrap' }}>{formatAmount(i)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="meta">No ingredients yet</p>
        )}
      </section>

      {steps.length ? (
        <section className="card">
          <div className="between">
            <h2 className="h2">Steps</h2>
            <p className="meta">{done.length ? `${done.length} of ${steps.length} done` : `${steps.length} step${steps.length === 1 ? '' : 's'}`}</p>
          </div>
          {steps.map((s, i) => {
            const on = done.includes(i);
            return (
              <button key={i} type="button" aria-pressed={on} onClick={() => toggle(i)} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', border: 0, background: 'transparent', padding: '6px 0', textAlign: 'left', fontSize: 16, lineHeight: 1.45 }}>
                <span style={{ width: 26, height: 26, flexShrink: 0, borderRadius: 13, background: on ? C.primary : C.lilac, color: on ? '#fff' : C.primaryDark, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{on ? Icon.check(14) : i + 1}</span>
                <span style={{ color: on ? C.muted : C.ink, textDecoration: on ? 'line-through' : 'none' }}>{s}</span>
              </button>
            );
          })}
        </section>
      ) : null}

      {any ? (
        <section className="card">
          <div className="between">
            <h2 className="h2">Nutrition</h2>
            <p className="meta">% daily value</p>
          </div>
          <NutritionBars totals={totals} />
          {estimated.length || !complete ? <p className="meta">{complete ? 'Some values are estimates' : "Some ingredients aren't counted yet"}</p> : null}
        </section>
      ) : null}
      {photo ? <p className="meta" style={{ textAlign: 'center' }}>Photo from Wikimedia Commons</p> : null}
    </main>
  );
}
