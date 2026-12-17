import { useState } from 'react';
import { useStore } from '../store';
import { BackButton, C } from '../components/ui';
import { CATEGORY_COLORS } from '../theme';
import { monthKey, monthLabel, monthLongName, prevMonthKey, today } from '../lib/dates';
import { byCategory, mealsIn, spentIn, wasteIn, weeksInMonth } from '../lib/money';
import { money } from '../lib/recipes';

export default function Months() {
  const { receipts, wentBad, calendar, budget } = useStore();
  const current = monthKey(today());
  // The last four months, oldest first.
  const keys = [current];
  for (let i = 0; i < 3; i++) keys.unshift(prevMonthKey(keys[0]));
  const [key, setKey] = useState(current);

  const spent = spentIn(receipts, key);
  const count = receipts.filter((r) => monthKey(r.date) === key).length;
  const meals = mealsIn(calendar, key);
  const cats = byCategory(receipts, key);
  const top = Math.max(1, ...cats.map((c) => c.amount));
  const [dollars, cents] = spent.toFixed(2).split('.');
  const monthBudget = budget ? budget * weeksInMonth(key) : null;

  return (
    <main className="screen">
      <header className="head">
        <BackButton label="Back to Money" />
        <h1 className="title-l">My months</h1>
      </header>

      <div className="row">
        {keys.map((k) => (
          <button key={k} type="button" aria-pressed={k === key} onClick={() => setKey(k)} className="chip" style={{ flex: 1, justifyContent: 'center', height: 40, ...(k === key ? { background: C.primary, color: '#fff', borderColor: C.primary } : { background: 'transparent' }) }}>
            {monthLabel(k)}
          </button>
        ))}
      </div>

      <section style={{ background: C.lilac, borderRadius: 26, padding: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: C.primaryDark }}>{monthLabel(key, true).toUpperCase()}</p>
        <p style={{ fontFamily: 'var(--display)', fontSize: 44, fontWeight: 800, lineHeight: 1 }}>
          ${dollars}
          <span style={{ fontSize: 24 }}>.{cents}</span>
        </p>
        <p style={{ fontSize: 14, fontWeight: 500 }}>
          {count} receipt{count === 1 ? '' : 's'} · {meals} meals{meals && spent ? ` · ${money(spent / meals)} a meal` : ''}
        </p>
      </section>

      <section className="card" style={{ gap: 12 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800 }}>Where it went</h2>
        {cats.map((c) => (
          <div key={c.name}>
            <div className="between" style={{ fontSize: 14, fontWeight: 700 }}>
              <span>{c.name}</span>
              <span>${Math.round(c.amount)}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${(c.amount / top) * 100}%`, background: CATEGORY_COLORS[c.name] ?? '#B9ACE8' }} />
            </div>
          </div>
        ))}
        {cats.length === 0 ? <p style={{ fontSize: 14, color: C.muted }}>No receipts in {monthLongName(key)}.</p> : null}
      </section>

      <div className="grid2">
        {monthBudget !== null ? (
          <section style={{ background: spent <= monthBudget ? C.mint : C.lilac, borderRadius: 22, padding: '14px 16px' }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: spent <= monthBudget ? C.mintInk : C.primaryDark }}>{spent <= monthBudget ? 'Under budget' : 'Over budget'}</p>
            <p style={{ marginTop: 2, fontFamily: 'var(--display)', fontSize: 26, fontWeight: 800 }}>{money(Math.abs(monthBudget - spent))}</p>
          </section>
        ) : (
          <section style={{ background: C.mint, borderRadius: 22, padding: '14px 16px' }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: C.mintInk }}>Per meal</p>
            <p style={{ marginTop: 2, fontFamily: 'var(--display)', fontSize: 26, fontWeight: 800 }}>{meals && spent ? money(spent / meals) : '—'}</p>
          </section>
        )}
        <section style={{ background: C.redSoft, borderRadius: 22, padding: '14px 16px' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.redSoftInk }}>Went bad</p>
          <p style={{ marginTop: 2, fontFamily: 'var(--display)', fontSize: 26, fontWeight: 800, color: C.redSoftInk }}>{money(wasteIn(wentBad, key))}</p>
        </section>
      </div>
    </main>
  );
}
