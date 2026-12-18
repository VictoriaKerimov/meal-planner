import { useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C } from '../components/ui';
import { MEAL_TYPES, METHOD_STYLE, SLOT_PILL } from '../theme';
import { dayNum, dow, monthDay, today } from '../lib/dates';
import { mealKey, mealsIn, nextPrepDay, prepRange, servingsFrom } from '../lib/prep';

interface Drag {
  key: string;
  x: number;
  y: number;
  sx: number;
  sy: number;
  moved: boolean;
}

/** Prep day, step 1: the meals until the next prep day; pick the ones to prep. */
export default function Prep() {
  const nav = useNavigate();
  const { recipes, calendar, prepDates, prepPicks, setPrepPicks } = useStore();
  const prepDay = nextPrepDay(prepDates) ?? today();
  const days = prepRange(prepDay, prepDates, calendar);
  const meals = mealsIn(days, calendar);
  const valid = new Set(meals.map((m) => m.key));
  const picks = (prepPicks[prepDay] ?? []).filter((k) => valid.has(k));
  const picked = new Set(picks);
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const recipeOf = new Map(meals.map((m) => [m.key, m.recipeId]));
  const servings = servingsFrom(picks, days, calendar);

  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);

  const save = (keys: string[]) => setPrepPicks(prepDay, keys);
  const toggle = (key: string) => save(picked.has(key) ? picks.filter((k) => k !== key) : [...picks, key]);
  const addKey = (key: string) => !picked.has(key) && save([...picks, key]);
  const removeRecipe = (rid: string) => save(picks.filter((k) => recipeOf.get(k) !== rid));

  // Drag a meal into the "To prep" tray (touch or mouse). A tap toggles it instead.
  const onDown = (key: string) => (e: RPointerEvent) => {
    try {
      (e.target as Element).releasePointerCapture?.(e.pointerId);
    } catch {
      /* not captured */
    }
    dragRef.current = { key, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    const move = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const moved = d.moved || Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > 8;
      if (moved) ev.preventDefault();
      dragRef.current = { ...d, x: ev.clientX, y: ev.clientY, moved };
      if (moved) setDrag(dragRef.current);
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!d) return;
      if (!d.moved) return toggle(key);
      if (document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-tray]')) addKey(key);
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const dragRecipe = drag ? byId.get(recipeOf.get(drag.key) ?? '') : undefined;

  return (
    <main className="screen no-nav" style={{ padding: 'calc(22px + var(--safe-top)) 16px calc(24px + var(--safe-bottom))', gap: 10, touchAction: drag ? 'none' : undefined }}>
      <header className="head">
        <BackButton label="Back" />
        <div className="grow" style={{ lineHeight: 1.1 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.prep }}>PREP DAY · {dow(prepDay).toUpperCase()} {monthDay(prepDay).toUpperCase()}</p>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5 }}>
            {monthDay(days[0])} – {monthDay(days[days.length - 1])}
          </h1>
        </div>
        <button type="button" className="pill-btn" style={{ padding: '0 18px', opacity: servings.size ? 1 : 0.4 }} disabled={!servings.size} onClick={() => nav('/prep/list')}>
          Next
        </button>
      </header>

      {meals.length === 0 ? (
        <div className="empty" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          No meals planned for these days
          <Link to="/shop" className="link" style={{ color: C.primaryDark }}>
            Plan meals
          </Link>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.primaryDark, background: C.lilac, borderRadius: 12, padding: '4px 10px' }}>Drag meals into To prep, or tap them</span>
          </div>
          <section aria-label="Meals until the next prep day" style={{ background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 20, padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '42px repeat(4, minmax(0, 1fr))', gap: 4, fontSize: 9.5, fontWeight: 800, letterSpacing: 0.3, textAlign: 'center', marginBottom: 2 }}>
              <span />
              {MEAL_TYPES.map((t) => (
                <span key={t} style={{ background: SLOT_PILL[t].bg, color: SLOT_PILL[t].color, borderRadius: 8, padding: '4px 0' }}>
                  {t.toUpperCase()}
                </span>
              ))}
            </div>
            {days.map((date) => (
              <div key={date} style={{ display: 'grid', gridTemplateColumns: '42px repeat(4, minmax(0, 1fr))', gap: 4 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 12, background: date === prepDay ? C.prep : 'transparent', color: date === prepDay ? '#fff' : C.ink, padding: '5px 0', lineHeight: 1.05 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, opacity: 0.85 }}>{dow(date)}</span>
                  <span style={{ fontSize: 15, fontWeight: 800 }}>{dayNum(date)}</span>
                  {date === prepDay ? <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: 0.4, marginTop: 1 }}>PREP</span> : null}
                </div>
                {MEAL_TYPES.map((slot, si) => {
                  const ids = calendar[date]?.[si] ?? [];
                  return (
                    <div key={si} style={{ minHeight: 38, borderRadius: 10, border: ids.length ? '1.5px solid transparent' : `1.5px dashed ${C.line}`, background: C.bg, padding: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {ids.map((rid, idx) => {
                        const r = byId.get(rid);
                        if (!r) return null;
                        const key = mealKey(date, si, idx);
                        const on = picked.has(key);
                        const st = METHOD_STYLE[r.method];
                        return (
                          <button
                            key={idx}
                            type="button"
                            onPointerDown={onDown(key)}
                            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle(key))}
                            aria-pressed={on}
                            aria-label={`${r.name}, ${dow(date)} ${dayNum(date)} ${slot}${on ? ', in To prep' : ''}`}
                            style={{ border: `1.5px ${on ? 'solid' : 'dashed'} ${on ? st.edge : C.lineStrong}`, borderRadius: 7, background: on ? st.bg : '#fff', color: on ? C.ink : C.muted, fontSize: 11, fontWeight: 700, lineHeight: 1.1, padding: '4px 2px', overflowWrap: 'anywhere', touchAction: 'none', userSelect: 'none', cursor: 'grab', position: 'relative' }}
                          >
                            {on ? <span aria-hidden="true" style={{ position: 'absolute', top: -5, right: -4, width: 14, height: 14, borderRadius: 7, background: C.prep, color: '#fff', fontSize: 9, lineHeight: '14px' }}>✓</span> : null}
                            {r.name}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </section>

          <section data-tray aria-label="To prep" style={{ position: 'sticky', bottom: 'calc(8px + var(--safe-bottom))', background: drag ? C.lilac : '#fff', border: `2px ${drag ? 'dashed' : 'solid'} ${drag ? C.prep : C.line}`, borderRadius: 22, padding: 12, display: 'flex', flexDirection: 'column', gap: 8, boxShadow: '0 -6px 20px rgba(42,31,77,0.08)' }}>
            <div className="between" style={{ alignItems: 'center' }}>
              <h2 style={{ fontSize: 15, fontWeight: 800 }}>
                To prep <span style={{ fontFamily: 'var(--body)', fontSize: 13, color: C.muted }}>{picks.length} meals</span>
              </h2>
              {picks.length < meals.length ? (
                <button type="button" onClick={() => save(meals.map((m) => m.key))} style={{ border: 0, background: 'transparent', color: C.primaryDark, fontSize: 13, fontWeight: 700, padding: 0 }}>
                  Add all
                </button>
              ) : (
                <button type="button" onClick={() => save([])} style={{ border: 0, background: 'transparent', color: C.primaryDark, fontSize: 13, fontWeight: 700, padding: 0 }}>
                  Clear
                </button>
              )}
            </div>
            {servings.size ? (
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                {[...servings].map(([rid, n]) => {
                  const r = byId.get(rid)!;
                  const st = METHOD_STYLE[r.method];
                  return (
                    <span key={rid} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: st.bg, border: `1.5px solid ${st.edge}`, borderRadius: 14, padding: '5px 6px 5px 10px', fontSize: 13, fontWeight: 700 }}>
                      {r.name} ×{n}
                      <button type="button" aria-label={`Take ${r.name} out`} onClick={() => removeRecipe(rid)} style={{ width: 20, height: 20, border: 0, borderRadius: 10, background: 'rgba(255,255,255,0.8)', fontSize: 12, padding: 0 }}>
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            ) : (
              <p style={{ fontSize: 13, fontWeight: 600, color: C.muted, textAlign: 'center', padding: '6px 0' }}>{drag ? 'Drop it here' : 'Nothing yet'}</p>
            )}
          </section>
        </>
      )}

      {drag && dragRecipe ? (
        <div aria-hidden="true" style={{ position: 'fixed', left: drag.x - 40, top: drag.y - 24, width: 80, padding: '6px 4px', borderRadius: 12, background: METHOD_STYLE[dragRecipe.method].bg, border: `1.5px solid ${METHOD_STYLE[dragRecipe.method].edge}`, fontSize: 11, fontWeight: 800, textAlign: 'center', pointerEvents: 'none', boxShadow: '0 10px 24px rgba(42,31,77,0.25)', zIndex: 50 }}>
          {dragRecipe.name}
        </div>
      ) : null}
    </main>
  );
}
