import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C, Icon } from '../components/ui';
import { METHOD_STYLE } from '../theme';
import { RecipeThumb } from '../components/Thumb';
import RecipeFilter, { useRecipeFilter } from '../components/RecipeFilter';
import { prunePlaced, useDraft } from '../lib/draft';
import { dislikedIn, usePlate } from '../plate';

const LENGTHS = [
  { days: 3, label: '3 days' },
  { days: 5, label: '5 days' },
  { days: 7, label: '1 week' },
  { days: 14, label: '2 weeks' }
];

export default function PlanMeals() {
  const nav = useNavigate();
  const recipes = useStore((s) => s.recipes);
  const plate = usePlate((s) => s.plate);
  const [draft, update] = useDraft();
  const f = useRecipeFilter('plan', (r) => recipes.indexOf(r));

  if (!draft) return null;
  const counts = draft.counts;

  const setCount = (id: string, n: number) => {
    const next = { ...counts, [id]: Math.max(0, n) };
    update({ counts: next, placed: prunePlaced(draft.placed, next, draft.days) });
  };
  const setDays = (days: number) => update({ days, placed: prunePlaced(draft.placed, counts, days), prep: draft.prep.filter((p) => p < days) });

  const shown = f.sorted(recipes.filter(f.match), (r) => r);
  // Snacks don't count toward the meal total.
  const total = recipes.filter((r) => r.types.some((t) => t !== 'Snack')).reduce((s, r) => s + (counts[r.id] ?? 0), 0);
  const lengthLabel = LENGTHS.find((l) => l.days === draft.days)?.label ?? `${draft.days} days`;
  const anyPicked = Object.values(counts).some((n) => n > 0);


  return (
    <main className="screen no-nav">
      <header className="head">
        <BackButton label="Back" />
        <h1 className="title-l grow">Plan</h1>
        <button type="button" className="pill-btn" disabled={!anyPicked} onClick={() => nav('/plan/calendar')}>
          Next
        </button>
      </header>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700 }}>Time until next shop</h2>
        <div style={{ display: 'flex', gap: 6, background: C.lilac, borderRadius: 22, padding: 4 }}>
          {LENGTHS.map((l) => (
            <button key={l.days} type="button" aria-pressed={draft.days === l.days} onClick={() => setDays(l.days)} style={{ flex: 1, height: 38, border: 0, borderRadius: 19, background: draft.days === l.days ? C.primary : 'transparent', color: draft.days === l.days ? '#fff' : C.ink, fontSize: 14, fontWeight: 700 }}>
              {l.label}
            </button>
          ))}
        </div>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="between">
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Meals</h2>
          <Link to="/recipe/new" className="link" style={{ color: C.primaryDark }}>
            + My recipe
          </Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: C.butter, borderRadius: 16, padding: '10px 14px' }}>
          <p style={{ fontSize: 14, fontWeight: 600 }}>Picked for {lengthLabel}</p>
          <p style={{ fontFamily: 'var(--display)', fontSize: 20, fontWeight: 700 }}>
            {total}
            <span style={{ fontSize: 13, fontWeight: 600, color: C.butterInk }}> of {draft.days * 3} meals</span>
          </p>
        </div>

        {plate ? (
          <div style={{ background: C.lilac, borderRadius: 16, padding: '10px 14px', fontSize: 13, fontWeight: 500, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <p style={{ fontSize: 14, fontWeight: 700 }}>
              Your calorie goal: {plate.goals.kcal.toLocaleString()} kcal
            </p>
            <p>
              Protein {plate.goals.p} g · Carbs {plate.goals.c} g · Fat {plate.goals.f} g
            </p>
            {plate.diet ? <p>Diet: {plate.diet}</p> : null}
            {plate.allergies.length ? <p>Allergies: {plate.allergies.join(', ')}. Check each recipe's ingredients.</p> : null}
          </div>
        ) : null}

        <RecipeFilter f={f} count={shown.length} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {shown.map((r) => {
            const n = counts[r.id] ?? 0;
            const st = METHOD_STYLE[r.method];
            const disliked = plate ? dislikedIn(r, plate.dislikes) : [];
            return (
              <div key={r.id} style={{ background: n > 0 ? st.tint : '#fff', border: `1px solid ${n > 0 ? st.edge : C.line}`, borderRadius: 18, padding: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                <RecipeThumb recipe={r} size={48} />
                <Link to={`/recipe/${r.id}`} style={{ flexGrow: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 15, fontWeight: 700 }}>{r.name}</p>
                  <p style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>
                    <span style={{ color: C.skyInk, fontWeight: 700 }}>{r.types.join(', ')}</span>
                    <br />
                    {r.method} · <span style={{ fontWeight: 700, color: C.ink }}>{r.mins} min</span>
                  </p>
                  {disliked.length ? <p style={{ fontSize: 12, fontWeight: 700, color: C.butterInk }}>Has {disliked.join(', ')}, on your disliked foods</p> : null}
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', borderRadius: 18, padding: 3 }}>
                  <button type="button" aria-label={`Fewer ${r.name}`} onClick={() => setCount(r.id, n - 1)} style={{ width: 34, height: 34, border: 0, borderRadius: 17, background: C.track, fontSize: 16, fontWeight: 700 }}>
                    −
                  </button>
                  <span style={{ minWidth: 16, textAlign: 'center', fontWeight: 700 }}>{n}</span>
                  <button type="button" aria-label={`More ${r.name}`} onClick={() => setCount(r.id, n + 1)} style={{ width: 34, height: 34, border: 0, borderRadius: 17, background: C.primary, color: '#fff', fontSize: 16, fontWeight: 700 }}>
                    +
                  </button>
                </div>
              </div>
            );
          })}
          {recipes.length === 0 ? (
            <Link to="/recipe/new" className="empty">
              Add your first recipe
            </Link>
          ) : null}
        </div>
      </section>
    </main>
  );
}
