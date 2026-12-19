import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C, Icon, Sheet } from '../components/ui';
import { METHOD_STYLE } from '../theme';
import { formatAmount } from '../lib/recipes';
import { monthDay, today } from '../lib/dates';
import { nextPrepDay, prepRange, servingsFrom } from '../lib/prep';
import RecipeFilter, { useRecipeFilter } from '../components/RecipeFilter';

/** Prep day, step 2: checklist of foods to make, each scaled to its servings. */
export default function PrepList() {
  const { recipes, calendar, prepDates, prepPicks, prepDone, togglePrepDone } = useStore();
  const prepDay = nextPrepDay(prepDates) ?? today();
  const servings = servingsFrom(prepPicks[prepDay] ?? [], prepRange(prepDay, prepDates, calendar), calendar);
  const done = new Set(prepDone[prepDay] ?? []);
  const f = useRecipeFilter('prep', (r) => recipes.indexOf(r));
  const [open, setOpen] = useState<string | null>(null);

  const all = recipes.filter((r) => servings.has(r.id)).sort((a, b) => a.name.localeCompare(b.name));
  const shown = f.sorted(all.filter(f.match), (r) => r);
  const nDone = all.filter((r) => done.has(r.id)).length;
  const cur = open ? recipes.find((r) => r.id === open) : undefined;
  const n = cur ? servings.get(cur.id) ?? 1 : 1;

  return (
    <main className="screen no-nav" style={{ gap: 12 }}>
      <header className="head">
        <BackButton label="Back to picking meals" />
        <div className="grow" style={{ lineHeight: 1.1 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.prep }}>PREP DAY · {monthDay(prepDay).toUpperCase()}</p>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5 }}>Prep list</h1>
        </div>
      </header>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: nDone === all.length && all.length ? C.mint : C.lilac, borderRadius: 16, padding: '10px 14px' }}>
        <p style={{ fontSize: 14, fontWeight: 600 }}>{nDone === all.length && all.length ? 'All prepped!' : 'Prepped so far'}</p>
        <p style={{ fontFamily: 'var(--display)', fontSize: 20, fontWeight: 800 }}>
          {nDone}
          <span style={{ fontSize: 13, fontWeight: 600, color: C.muted }}> of {all.length}</span>
        </p>
      </div>

      <RecipeFilter f={f} count={shown.length} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {shown.map((r) => {
          const isDone = done.has(r.id);
          const st = METHOD_STYLE[r.method];
          return (
            <div key={r.id} style={{ background: isDone ? C.bg : st.bg, border: `1.5px solid ${isDone ? C.line : r.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 18, padding: '8px 10px 8px 8px', display: 'flex', alignItems: 'center', gap: 10, opacity: isDone ? 0.6 : 1 }}>
              <button type="button" role="checkbox" aria-checked={isDone} aria-label={`${r.name} prepped`} onClick={() => togglePrepDone(prepDay, r.id)} style={{ width: 34, height: 34, flexShrink: 0, borderRadius: 17, border: `2px solid ${isDone ? C.prep : C.lineStrong}`, background: isDone ? C.prep : '#fff', color: '#fff', fontSize: 16, fontWeight: 800, padding: 0 }}>
                {isDone ? '✓' : ''}
              </button>
              <button type="button" onClick={() => setOpen(r.id)} style={{ flexGrow: 1, minWidth: 0, border: 0, background: 'transparent', textAlign: 'left', padding: '2px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flexGrow: 1 }}>
                  <span style={{ display: 'block', fontSize: 16, fontWeight: 700, textDecoration: isDone ? 'line-through' : 'none' }}>{r.name}</span>
                  <span style={{ display: 'block', fontSize: 12, fontWeight: 500, color: C.muted }}>
                    <span style={{ fontWeight: 800, color: C.ink }}>{servings.get(r.id)} servings</span> · {r.method} · {r.mins} min
                  </span>
                </span>
                {Icon.chevronRight(18)}
              </button>
            </div>
          );
        })}
        {all.length === 0 ? (
          <Link to="/prep" className="empty">
            Pick meals to prep first
          </Link>
        ) : shown.length === 0 ? (
          <p style={{ textAlign: 'center', color: C.muted, fontWeight: 600, marginTop: 10 }}>No matches</p>
        ) : null}
      </div>

      <Sheet open={!!cur} onClose={() => setOpen(null)} title={cur?.name}>
        {cur ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '62vh', overflowY: 'auto' }}>
            <span style={{ alignSelf: 'flex-start', background: C.lilac, color: C.primaryDark, borderRadius: 12, padding: '4px 10px', fontSize: 13, fontWeight: 800 }}>Makes {n} servings</span>
            <div>
              <p className="label muted" style={{ marginBottom: 6 }}>INGREDIENTS</p>
              {cur.ingredients.length ? (
                cur.ingredients.map((i) => (
                  <div key={i.id} className="between" style={{ padding: '6px 0', borderBottom: `1px solid ${C.line}`, fontSize: 15 }}>
                    <span style={{ fontWeight: 700 }}>{i.name}</span>
                    <span style={{ fontWeight: 600, color: C.muted }}>{formatAmount({ qty: i.qty * n, unit: i.unit })}</span>
                  </div>
                ))
              ) : (
                <p style={{ color: C.muted, fontSize: 14 }}>No ingredients yet</p>
              )}
            </div>
            {cur.steps?.length ? (
              <div>
                <p className="label muted" style={{ marginBottom: 6 }}>STEPS</p>
                <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {cur.steps.map((s, i) => (
                    <li key={i} style={{ display: 'flex', gap: 10, fontSize: 15, lineHeight: 1.35 }}>
                      <span style={{ flexShrink: 0, width: 24, height: 24, borderRadius: 12, background: C.lilac, color: C.primaryDark, fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            <button type="button" className="pill-btn" onClick={() => { togglePrepDone(prepDay, cur.id); setOpen(null); }} style={{ background: done.has(cur.id) ? C.track : C.prep, color: done.has(cur.id) ? C.ink : '#fff' }}>
              {done.has(cur.id) ? 'Not done yet' : 'Mark as prepped'}
            </button>
          </div>
        ) : null}
      </Sheet>
    </main>
  );
}
