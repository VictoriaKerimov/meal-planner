import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { C, Icon, Sheet } from './ui';
import { MEAL_TYPES, METHOD_INK, METHOD_STYLE } from '../theme';
import { addDays, dayNum, dow, fromISO, longDay, today } from '../lib/dates';
import { isClose } from '../lib/prep';
import { recipeNutrition } from '../lib/recipes';
import { eatenFlags, usePlate } from '../plate';

/** Home widget: a swipeable strip of days and the meals planned for the picked day. */
export default function WeekWidget() {
  const { calendar, prepDates, recipes, addMealToDay, removeMealFromDay, nextTrip, draft } = useStore();
  const plate = usePlate((s) => s.plate);
  const now = today();
  const [day, setDay] = useState(now);
  const [adding, setAdding] = useState(false);
  const [slot, setSlot] = useState(1);
  const stripRef = useRef<HTMLDivElement>(null);

  // Three weeks starting Monday of this week.
  const monday = addDays(now, -((fromISO(now).getDay() + 6) % 7));
  const days = Array.from({ length: 21 }, (_, i) => addDays(monday, i));

  // Shopping trips: the next one, then repeating every trip length (from the last plan).
  const tripLen = Math.max(1, draft?.days ?? 7);
  const trips = new Set<string>();
  if (nextTrip) for (let t = nextTrip; t <= days[days.length - 1]; t = addDays(t, tripLen)) trips.add(t);

  useEffect(() => {
    const strip = stripRef.current;
    const el = strip?.querySelector<HTMLElement>('[aria-current="date"]');
    if (strip && el) strip.scrollLeft = el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2;
  }, []);

  const meals = calendar[day] ?? {};
  const list: { slot: number; idx: number; id: string }[] = [];
  MEAL_TYPES.forEach((_, si) => (meals[si] ?? []).forEach((id, idx) => list.push({ slot: si, idx, id })));

  const eaten = eatenFlags(list, plate?.eaten[day]);
  const planned = list.reduce((sum, m) => {
    const r = recipes.find((x) => x.id === m.id);
    return sum + (r ? recipeNutrition(r).totals.calories : 0);
  }, 0);

  return (
    <section>
      <div className="between" style={{ alignItems: 'center', marginBottom: 10 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800 }}>{day === now ? "Today's menu" : longDay(day)}</h2>
        {day !== now ? (
          <button type="button" className="link" onClick={() => setDay(now)}>
            Today
          </button>
        ) : null}
      </div>

      <div ref={stripRef} style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none', margin: '0 -20px 12px', padding: '0 20px', position: 'relative' }}>
        {days.map((d) => {
          const isPrep = prepDates.includes(d) && d >= now;
          const isShop = trips.has(d) && d >= now;
          const on = d === day;
          const has = Object.values(calendar[d] ?? {}).some((a) => a.length);
          const close = isClose(d, now);
          // Far-off days use the light card colors; within 2 days they turn bold like the Home cards.
          const shopBg = close ? C.blue : C.sky;
          const prepBg = close ? C.prep : C.lilac;
          let bg = 'transparent';
          let fg: string = C.ink;
          let edge: string = C.lineStrong;
          if (isShop && isPrep) {
            bg = `linear-gradient(135deg, ${shopBg} 50%, ${prepBg} 50%)`;
            fg = close ? '#fff' : C.ink;
            edge = 'transparent';
          } else if (isShop) {
            bg = shopBg;
            fg = close ? '#fff' : C.skyInk;
            edge = close ? C.blue : '#B8D3F5';
          } else if (isPrep) {
            bg = prepBg;
            fg = close ? '#fff' : C.primaryDark;
            edge = close ? C.prep : '#CFC2F7';
          }
          if (d === now && !isShop && !isPrep) bg = C.butter;
          const label = isShop && isPrep ? 'Both' : isShop ? 'Shop' : isPrep ? 'Prep' : dow(d);
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              aria-current={d === now ? 'date' : undefined}
              aria-label={`${longDay(d)}${isShop ? ', shopping trip' : ''}${isPrep ? ', prep day' : ''}`}
              onClick={() => setDay(d)}
              style={{ flex: '0 0 46px', height: 60, border: `1.5px solid ${on ? C.ink : edge}`, borderRadius: 16, background: bg, color: fg, fontSize: 13, fontWeight: 700, padding: 0, lineHeight: 1.25, position: 'relative', boxShadow: d === now && (isShop || isPrep) ? `0 0 0 2px ${C.butter}` : 'none' }}
            >
              {label}
              <br />
              {dayNum(d)}
              {has ? <span aria-hidden="true" style={{ position: 'absolute', bottom: 5, left: '50%', transform: 'translateX(-50%)', width: 5, height: 5, borderRadius: 3, background: close && (isShop || isPrep) ? '#fff' : C.primary }} /> : null}
            </button>
          );
        })}
      </div>

      {plate ? (
        <p style={{ fontSize: 14, fontWeight: 600, color: C.muted, marginBottom: 10 }}>
          <b style={{ color: C.ink }}>{Math.round(planned).toLocaleString()}</b> of {plate.goals.kcal.toLocaleString()} kcal planned
        </p>
      ) : null}

      <div className="grid2">
        {list.map(({ slot: si, idx, id }, i) => {
          const r = recipes.find((x) => x.id === id);
          if (!r) return null;
          const st = METHOD_STYLE[r.method];
          return (
            <div key={`${si}-${idx}`} style={{ position: 'relative', background: st.bg, border: `1.5px solid ${r.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 22 }}>
              <Link to={`/recipe/${r.id}`} style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: METHOD_INK[r.method], paddingRight: 22 }}>
                  {MEAL_TYPES[si].toUpperCase()} · {r.mins} MIN
                </p>
                <h3 style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.1 }}>{r.name}</h3>
                <p style={{ marginTop: 4, fontSize: 13, fontWeight: 500 }}>{st.label}</p>
                {eaten[i] ? <p style={{ alignSelf: 'flex-start', background: '#fff', color: C.mintInk, borderRadius: 10, padding: '3px 9px', fontSize: 12, fontWeight: 800 }}>✓ Eaten</p> : null}
              </Link>
              <button type="button" aria-label={`Remove ${r.name}`} onClick={() => removeMealFromDay(day, si, idx)} style={{ position: 'absolute', top: 8, right: 8, width: 26, height: 26, border: 0, borderRadius: 13, background: 'rgba(255,255,255,0.75)', color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                {Icon.close(12)}
              </button>
            </div>
          );
        })}
        <button type="button" onClick={() => setAdding(true)} style={{ minHeight: 96, background: '#fff', border: '1.5px dashed #B9ACE8', borderRadius: 22, padding: 14, color: C.primaryDark, fontSize: 15, fontWeight: 700 }}>
          + Add a meal
        </button>
      </div>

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
          {recipes.length === 0 ? (
            <Link to="/recipe/new" className="empty">
              Add your first recipe
            </Link>
          ) : null}
        </div>
      </Sheet>
    </section>
  );
}
