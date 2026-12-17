import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C, Icon, softShadow } from '../components/ui';
import { MEAL_TYPES, METHODS, METHOD_STYLE, type MealType, type Method } from '../theme';
import { prunePlaced, useDraft } from '../lib/draft';

const LENGTHS = [
  { days: 3, label: '3 days' },
  { days: 5, label: '5 days' },
  { days: 7, label: '1 week' },
  { days: 14, label: '2 weeks' }
];

export default function PlanMeals() {
  const nav = useNavigate();
  const recipes = useStore((s) => s.recipes);
  const [draft, update] = useDraft();
  const [open, setOpen] = useState(false);
  const [types, setTypes] = useState<MealType[]>([]);
  const [methods, setMethods] = useState<Method[]>([]);

  if (!draft) return null;
  const counts = draft.counts;

  const setCount = (id: string, n: number) => {
    const next = { ...counts, [id]: Math.max(0, n) };
    update({ counts: next, placed: prunePlaced(draft.placed, next, draft.days) });
  };
  const setDays = (days: number) => update({ days, placed: prunePlaced(draft.placed, counts, days), prep: draft.prep.filter((p) => p < days) });

  const toggle = <T,>(list: T[], v: T, set: (l: T[]) => void) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const match = (r: (typeof recipes)[number]) => (types.length === 0 || r.types.some((t) => types.includes(t))) && (methods.length === 0 || methods.includes(r.method));
  const shown = recipes.filter(match);
  // Snacks don't count toward the meal total.
  const total = recipes.filter((r) => r.types.some((t) => t !== 'Snack')).reduce((s, r) => s + (counts[r.id] ?? 0), 0);
  const nActive = types.length + methods.length;
  const lengthLabel = LENGTHS.find((l) => l.days === draft.days)?.label ?? `${draft.days} days`;
  const anyPicked = Object.values(counts).some((n) => n > 0);

  const opt = (on: boolean, dark: string) => (on ? { background: dark, color: '#fff', borderColor: dark } : { background: '#fff', color: C.ink, borderColor: C.lineStrong });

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
        <h2 style={{ fontSize: 16, fontWeight: 800 }}>Time until next shop</h2>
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
          <h2 style={{ fontSize: 16, fontWeight: 800 }}>Meals</h2>
          <Link to="/recipe/new" className="link" style={{ color: C.primaryDark }}>
            + My recipe
          </Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: C.butter, borderRadius: 16, padding: '10px 14px' }}>
          <p style={{ fontSize: 14, fontWeight: 600 }}>Picked for {lengthLabel}</p>
          <p style={{ fontFamily: 'var(--display)', fontSize: 20, fontWeight: 800 }}>
            {total}
            <span style={{ fontSize: 13, fontWeight: 600, color: C.butterInk }}> of {draft.days * 3} meals</span>
          </p>
        </div>

        <div className="row" style={{ flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="chip" style={nActive || open ? { background: C.ink, color: '#fff', borderColor: C.ink } : undefined}>
            {Icon.filter()}
            {nActive ? `Filter · ${nActive}` : 'Filter'}
          </button>
          {types.map((t) => (
            <button key={t} type="button" aria-label={`Remove filter ${t}`} onClick={() => toggle(types, t, setTypes)} style={{ height: 32, padding: '0 10px', border: 0, borderRadius: 16, background: C.sky, color: C.skyInk, fontSize: 13, fontWeight: 700 }}>
              {t} ×
            </button>
          ))}
          {methods.map((m) => (
            <button key={m} type="button" aria-label={`Remove filter ${m}`} onClick={() => toggle(methods, m, setMethods)} style={{ height: 32, padding: '0 10px', border: 0, borderRadius: 16, background: C.lilac, color: C.primaryDark, fontSize: 13, fontWeight: 700 }}>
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
                  <button key={t} type="button" aria-pressed={types.includes(t)} onClick={() => toggle(types, t, setTypes)} className="chip" style={{ height: 34, fontSize: 13, ...opt(types.includes(t), C.blue) }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p className="label muted">COOKING METHOD</p>
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                {METHODS.map((m) => (
                  <button key={m} type="button" aria-pressed={methods.includes(m)} onClick={() => toggle(methods, m, setMethods)} className="chip" style={{ height: 34, fontSize: 13, ...opt(methods.includes(m), C.ink) }}>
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
                Show {shown.length} recipes
              </button>
            </div>
          </div>
        ) : null}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {shown.map((r) => {
            const n = counts[r.id] ?? 0;
            const st = METHOD_STYLE[r.method];
            return (
              <div key={r.id} style={{ background: n > 0 ? st.tint : C.bg, border: `1.5px ${n > 0 ? 'solid' : 'dashed'} ${n > 0 ? (r.method === 'Microwave' ? '#CFC4F0' : 'transparent') : C.lineStrong}`, borderRadius: 18, padding: '8px 8px 8px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Link to={`/recipe/${r.id}`} style={{ flexGrow: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 15, fontWeight: 700 }}>{r.name}</p>
                  <p style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>
                    <span style={{ color: C.skyInk, fontWeight: 700 }}>{r.types.join(', ')}</span> · {r.method} · <span style={{ fontWeight: 700, color: C.ink }}>{r.mins} min</span>
                  </p>
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', borderRadius: 18, padding: 3 }}>
                  <button type="button" aria-label={`Fewer ${r.name}`} onClick={() => setCount(r.id, n - 1)} style={{ width: 30, height: 30, border: 0, borderRadius: 15, background: C.track, fontSize: 16, fontWeight: 700 }}>
                    −
                  </button>
                  <span style={{ minWidth: 16, textAlign: 'center', fontWeight: 800 }}>{n}</span>
                  <button type="button" aria-label={`More ${r.name}`} onClick={() => setCount(r.id, n + 1)} style={{ width: 30, height: 30, border: 0, borderRadius: 15, background: C.primary, color: '#fff', fontSize: 16, fontWeight: 700 }}>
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
