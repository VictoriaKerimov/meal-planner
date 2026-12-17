import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { C, Icon, Sheet } from '../components/ui';
import { monthKey, monthLongName, prevMonthKey, today } from '../lib/dates';
import { mealsIn, spentIn, suggestBudget, wasteIn, weeklyIn } from '../lib/money';
import { money } from '../lib/recipes';

export default function Money() {
  const { receipts, wentBad, calendar, budget, setBudget } = useStore();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const now = today();
  const key = monthKey(now);
  const spent = spentIn(receipts, key);
  const last = spentIn(receipts, prevMonthKey(key));
  const diff = spent - last;
  const weeks = weeklyIn(receipts, key);
  const nowWeek = Math.min(4, Math.floor((Number(now.slice(8, 10)) - 1) / 7));
  const shownWeeks = weeks.slice(0, nowWeek + 1);
  const max = Math.max(1, ...shownWeeks);
  const meals = mealsIn(calendar, key);
  const suggestion = suggestBudget(receipts);
  const [dollars, cents] = spent.toFixed(2).split('.');

  const openBudget = () => {
    setValue(String(budget ?? suggestion ?? ''));
    setEditing(true);
  };

  return (
    <main className="screen">
      <h1 className="title-xl">Money</h1>

      <section className="card" style={{ padding: 18, borderRadius: 26, gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: C.muted }}>{monthLongName(key)} so far</p>
            <p style={{ marginTop: 2, fontFamily: 'var(--display)', fontSize: 40, fontWeight: 800, lineHeight: 1 }}>
              ${dollars}
              <span style={{ fontSize: 22 }}>.{cents}</span>
            </p>
          </div>
          {last > 0 ? (
            <p style={{ background: diff <= 0 ? C.mint : C.lilac, color: diff <= 0 ? C.mintInk : C.primaryDark, fontSize: 13, fontWeight: 700, padding: '5px 10px', borderRadius: 12 }}>
              {diff <= 0 ? '−' : '+'}${Math.round(Math.abs(diff))} vs {monthLongName(prevMonthKey(key)).slice(0, 3)}
            </p>
          ) : null}
        </div>
        <div role="img" aria-label={`Weekly spending: ${shownWeeks.map((w, i) => `week ${i + 1} $${Math.round(w)}`).join(', ')}`} style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 120 }}>
          {shownWeeks.map((w, i) => {
            const isNow = i === nowWeek;
            return (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div style={{ width: '100%', height: Math.max(8, (w / max) * 92), borderRadius: 14, background: isNow ? C.primary : C.lilac }} />
                <span style={{ fontSize: 12, fontWeight: isNow ? 800 : 700, color: isNow ? C.ink : C.muted, whiteSpace: 'nowrap' }}>
                  {isNow ? 'Now' : `Wk ${i + 1}`} · ${Math.round(w)}
                </span>
              </div>
            );
          })}
        </div>
        <Link to="/money/months" style={{ height: 46, borderRadius: 23, background: C.lilac, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 15, fontWeight: 700 }}>
          {Icon.calendar(18)}See all my months
        </Link>
      </section>

      <section style={{ background: C.butter, borderRadius: 26, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {budget ? (
          <>
            <p style={{ fontSize: 13, fontWeight: 700 }}>MY BUDGET</p>
            <h2 style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.1 }}>${budget} a week</h2>
            <p style={{ fontSize: 14, fontWeight: 600, color: C.butterInk }}>
              This week: ${Math.round(weeks[nowWeek])} spent
              {weeks[nowWeek] <= budget ? `, $${Math.round(budget - weeks[nowWeek])} left` : `, $${Math.round(weeks[nowWeek] - budget)} over`}
            </p>
            <button type="button" onClick={openBudget} style={{ alignSelf: 'flex-start', height: 44, marginTop: 4, padding: '0 20px', border: 0, borderRadius: 22, background: C.ink, color: '#fff', fontSize: 15, fontWeight: 700 }}>
              Change budget
            </button>
          </>
        ) : (
          <>
            <p style={{ fontSize: 13, fontWeight: 700 }}>{suggestion ? 'FROM YOUR RECEIPTS' : 'BUDGET'}</p>
            <h2 style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.1 }}>{suggestion ? `Try $${suggestion} a week` : 'Set a weekly budget'}</h2>
            <button type="button" onClick={openBudget} style={{ alignSelf: 'flex-start', height: 44, marginTop: 4, padding: '0 20px', border: 0, borderRadius: 22, background: C.ink, color: '#fff', fontSize: 15, fontWeight: 700 }}>
              Set my budget
            </button>
          </>
        )}
      </section>

      <div className="grid2">
        <section style={{ background: C.mint, borderRadius: 22, padding: '14px 16px' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.mintInk }}>Per meal</p>
          <p style={{ marginTop: 2, fontFamily: 'var(--display)', fontSize: 28, fontWeight: 800 }}>{meals && spent ? money(spent / meals) : '—'}</p>
        </section>
        <Link to="/went-bad" style={{ background: C.redSoft, borderRadius: 22, padding: '14px 16px', display: 'block', position: 'relative' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.redSoftInk }}>Went bad</p>
          <p style={{ marginTop: 2, fontFamily: 'var(--display)', fontSize: 28, fontWeight: 800, color: C.redSoftInk }}>{money(wasteIn(wentBad, key))}</p>
          <span style={{ position: 'absolute', top: 14, right: 14, color: C.redSoftInk }}>{Icon.chevronRight(18)}</span>
        </Link>
      </div>

      <Sheet open={editing} onClose={() => setEditing(false)} title="Weekly budget">
        <label className="stack">
          Dollars a week
          <input className="field" inputMode="decimal" autoFocus value={value} onChange={(e) => setValue(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="55" />
        </label>
        <button
          type="button"
          className="big-btn"
          disabled={!Number(value)}
          onClick={() => {
            setBudget(Math.round(Number(value)));
            setEditing(false);
          }}
        >
          Save
        </button>
        {budget ? (
          <button
            type="button"
            className="link"
            style={{ alignSelf: 'center', color: C.muted }}
            onClick={() => {
              setBudget(null);
              setEditing(false);
            }}
          >
            Remove budget
          </button>
        ) : null}
      </Sheet>
    </main>
  );
}
