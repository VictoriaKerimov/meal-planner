import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { C, Icon, Sheet } from '../components/ui';
import { MEAL_TYPES, METHOD_INK, METHOD_STYLE } from '../theme';
import { addDays, dayNum, dow, fromISO, longDay, today } from '../lib/dates';
import { costPerServing, money } from '../lib/recipes';

export default function Week() {
  const { calendar, prepDates, recipes, shop, toggleShop, addMealToDay, removeMealFromDay } = useStore();
  const now = today();
  const [day, setDay] = useState(now);
  const [adding, setAdding] = useState(false);
  const [slot, setSlot] = useState(1);
  const stripRef = useRef<HTMLDivElement>(null);

  // Three weeks starting Monday of this week.
  const monday = addDays(now, -((fromISO(now).getDay() + 6) % 7));
  const days = Array.from({ length: 21 }, (_, i) => addDays(monday, i));

  useEffect(() => {
    stripRef.current?.querySelector('[aria-current="date"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, []);

  const meals = calendar[day] ?? {};
  const list: { slot: number; idx: number; id: string }[] = [];
  MEAL_TYPES.forEach((_, si) => (meals[si] ?? []).forEach((id, idx) => list.push({ slot: si, idx, id })));
  const anyPlanned = Object.keys(calendar).some((d) => d >= now);
  const preview = shop.slice(0, 5);

  return (
    <main className="screen">
      <h1 className="title-xl">The week</h1>
      <div ref={stripRef} style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none', margin: '0 -20px', padding: '0 20px' }}>
        {days.map((d) => {
          const isPrep = prepDates.includes(d);
          const on = d === day;
          const has = Object.values(calendar[d] ?? {}).some((a) => a.length);
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              aria-current={d === now ? 'date' : undefined}
              onClick={() => setDay(d)}
              style={{ flex: '0 0 46px', height: 60, border: `1.5px solid ${on ? C.ink : C.lineStrong}`, borderRadius: 16, background: d === now ? C.butter : isPrep ? C.mint : 'transparent', color: isPrep ? C.mintInk : C.ink, fontSize: 13, fontWeight: 700, padding: 0, lineHeight: 1.25, position: 'relative' }}
            >
              {isPrep ? 'Prep' : dow(d)}
              <br />
              {dayNum(d)}
              {has ? <span aria-hidden="true" style={{ position: 'absolute', bottom: 5, left: '50%', transform: 'translateX(-50%)', width: 5, height: 5, borderRadius: 3, background: C.primary }} /> : null}
            </button>
          );
        })}
      </div>

      <p style={{ fontSize: 14, fontWeight: 700, color: C.muted }}>{longDay(day)}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {list.map(({ slot: si, idx, id }) => {
          const r = recipes.find((x) => x.id === id);
          if (!r) return null;
          const cost = costPerServing(r);
          return (
            <div key={`${si}-${idx}`} style={{ background: METHOD_STYLE[r.method].bg, border: `1.5px solid ${r.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 22, padding: '12px 10px 12px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Link to={`/recipe/${r.id}`} style={{ flexGrow: 1, minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: METHOD_INK[r.method] }}>
                  {MEAL_TYPES[si].toUpperCase()} · {r.method.toUpperCase()}, {r.mins} MIN
                </p>
                <h3 style={{ fontSize: 18, fontWeight: 800 }}>{r.name}</h3>
              </Link>
              {cost !== null ? <p style={{ fontWeight: 700 }}>{money(cost)}</p> : null}
              <button type="button" aria-label={`Remove ${r.name}`} onClick={() => removeMealFromDay(day, si, idx)} style={{ width: 30, height: 30, border: 0, borderRadius: 15, background: 'rgba(255,255,255,0.7)', color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0 }}>
                {Icon.close(14)}
              </button>
            </div>
          );
        })}
        <button type="button" onClick={() => setAdding(true)} className="empty" style={{ padding: 14 }}>
          + Add a meal
        </button>
        {!anyPlanned ? (
          <Link to="/plan" className="big-btn">
            {Icon.calendar(20)}Plan meals for your next trip
          </Link>
        ) : null}
      </div>

      <section className="card" style={{ borderColor: C.lineStrong }}>
        <div className="between">
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>Shopping list</h2>
          <Link to="/shop" className="link" style={{ color: C.primary }}>
            Open list
          </Link>
        </div>
        {preview.map((s) => (
          <label key={s.id} className={`check${s.checked ? ' done' : ''}`}>
            <input type="checkbox" checked={s.checked} onChange={() => toggleShop(s.id)} />
            <span>{s.name}</span>
          </label>
        ))}
        {shop.length > preview.length ? <p style={{ fontSize: 13, color: C.muted }}>+ {shop.length - preview.length} more</p> : null}
        {shop.length === 0 ? <p style={{ fontSize: 14, color: C.muted }}>Your list is empty.</p> : null}
      </section>

      <Sheet open={adding} onClose={() => setAdding(false)} title={`Add to ${longDay(day)}`}>
        <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
          {MEAL_TYPES.map((t, i) => (
            <button key={t} type="button" className="chip" aria-pressed={slot === i} onClick={() => setSlot(i)} style={slot === i ? { background: C.blue, color: '#fff', borderColor: C.blue } : undefined}>
              {t}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {recipes.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                addMealToDay(day, slot, r.id);
                setAdding(false);
              }}
              style={{ textAlign: 'left', background: METHOD_STYLE[r.method].bg, border: `1.5px solid ${r.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 16, padding: '10px 14px', fontSize: 15, fontWeight: 700 }}
            >
              {r.name}
              <span style={{ display: 'block', fontSize: 12, fontWeight: 500, color: C.muted }}>
                {r.method} · {r.mins} min
              </span>
            </button>
          ))}
        </div>
      </Sheet>
    </main>
  );
}
