import { useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type Recipe } from '../store';
import { BackButton, C, Icon } from '../components/ui';
import { MEAL_TYPES, METHOD_STYLE, METHODS, SLOT_PILL } from '../theme';
import { addDays, dayNum, dow, monthDay } from '../lib/dates';
import { useDraft } from '../lib/draft';
import { goingBadFlags, type Flag } from '../lib/planning';

interface DragState {
  id: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

export default function Calendar() {
  const nav = useNavigate();
  const recipes = useStore((s) => s.recipes);
  const pantry = useStore((s) => s.pantry);
  const [draft, update] = useDraft();
  const [picked, setPicked] = useState<string | null>(null);
  const [flagOpen, setFlagOpen] = useState<Flag | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const flags = useMemo(() => (draft ? goingBadFlags(draft, recipes, pantry) : []), [draft, recipes, pantry]);
  if (!draft) return null;

  const byId = new Map(recipes.map((r) => [r.id, r]));
  const chosen = recipes.filter((r) => (draft.counts[r.id] ?? 0) > 0);
  const used = (id: string) => Object.values(draft.placed).reduce((n, arr) => n + arr.filter((x) => x === id).length, 0);
  const left = (id: string) => (draft.counts[id] ?? 0) - used(id);

  const place = (key: string, id: string | null) => {
    if (!id || left(id) <= 0) return;
    update({ placed: { ...draft.placed, [key]: [...(draft.placed[key] ?? []), id] } });
    if (left(id) <= 1) setPicked(null);
  };
  const removeAt = (key: string, idx: number) => {
    const cur = (draft.placed[key] ?? []).filter((_, i) => i !== idx);
    const placed = { ...draft.placed };
    if (cur.length) placed[key] = cur;
    else delete placed[key];
    update({ placed });
  };
  const togglePrep = (di: number) => update({ prep: draft.prep.includes(di) ? draft.prep.filter((x) => x !== di) : [...draft.prep, di] });

  // Drag a meal from the tray onto a day (works with touch and mouse). A tap picks it instead.
  const onDown = (id: string) => (e: RPointerEvent) => {
    if (left(id) <= 0) return;
    try {
      (e.target as Element).releasePointerCapture?.(e.pointerId);
    } catch {
      /* pointer wasn't captured */
    }
    const s = { id, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false };
    dragRef.current = s;
    const move = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const moved = d.moved || Math.hypot(ev.clientX - d.startX, ev.clientY - d.startY) > 8;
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
      if (!d.moved) {
        setPicked((p) => (p === id ? null : id));
        return;
      }
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-cell]');
      const key = el?.getAttribute('data-cell');
      if (key) place(key, id);
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const weeks: number[][] = [];
  for (let i = 0; i < draft.days; i += 7) weeks.push(Array.from({ length: Math.min(7, draft.days - i) }, (_, k) => i + k));
  const end = addDays(draft.start, draft.days - 1);
  const flagsFor = (rid: string) => flags.filter((f) => f.recipeIds.includes(rid));
  const short = (r: Recipe) => r.name;

  return (
    <main className="screen no-nav" style={{ padding: 'calc(22px + var(--safe-top)) 16px calc(24px + var(--safe-bottom))', gap: 10, touchAction: drag ? 'none' : undefined }}>
      <header className="head">
        <BackButton label="Back to picking meals" />
        <h1 className="grow" style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5 }}>
          {monthDay(draft.start)} – {monthDay(end)}
        </h1>
        <button type="button" className="pill-btn" style={{ padding: '0 18px' }} onClick={() => nav('/plan/review')}>
          Next
        </button>
      </header>

      <div aria-label="Colors" className="row" style={{ gap: 12, justifyContent: 'center', fontSize: 12, fontWeight: 700, color: C.muted, flexWrap: 'wrap' }}>
        {METHODS.map((m) => (
          <span key={m} className="row" style={{ gap: 5 }}>
            <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 4, background: METHOD_STYLE[m].bg, border: `1px solid ${METHOD_STYLE[m].edge}` }} />
            {m}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: -4 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: C.primaryDark, background: C.lilac, borderRadius: 12, padding: '4px 10px' }}>Tap a date to make it a prep day</span>
      </div>

      {weeks.map((days, wi) => (
        <section key={wi} aria-label={`Week ${wi + 1}`} style={{ background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 20, padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '42px repeat(4, minmax(0, 1fr))', gap: 4, fontSize: 9.5, fontWeight: 800, letterSpacing: 0.3, textAlign: 'center', marginBottom: 2 }}>
            <span />
            {MEAL_TYPES.map((t) => (
              <span key={t} style={{ background: SLOT_PILL[t].bg, color: SLOT_PILL[t].color, borderRadius: 8, padding: '4px 0' }}>
                {t.toUpperCase()}
              </span>
            ))}
          </div>
          {days.map((di) => {
            const date = addDays(draft.start, di);
            const isPrep = draft.prep.includes(di);
            const dayFlags = flags.filter((f) => f.day === di);
            return (
              <div key={di} style={{ display: 'grid', gridTemplateColumns: '42px repeat(4, minmax(0, 1fr))', gap: 4 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                  <button type="button" onClick={() => togglePrep(di)} aria-pressed={isPrep} aria-label={`${dow(date)} ${dayNum(date)}${isPrep ? ', prep day. Tap to unmark' : '. Tap to make it a prep day'}`} style={{ width: 42, border: 0, borderRadius: 12, background: isPrep ? C.prep : 'transparent', color: isPrep ? '#fff' : C.ink, padding: '5px 0', lineHeight: 1.05, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: 10, fontWeight: 700, opacity: 0.85 }}>{dow(date)}</span>
                    <span style={{ fontSize: 15, fontWeight: 800 }}>{dayNum(date)}</span>
                    {isPrep ? <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: 0.4, marginTop: 1 }}>PREP</span> : null}
                  </button>
                  {dayFlags.length ? (
                    <span style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
                      {dayFlags.map((f) => (
                        <button key={f.name} type="button" onClick={() => setFlagOpen(f)} aria-label={`${f.name} goes bad ${f.when}`} style={{ width: 16, height: 16, padding: 0, border: 0, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {Icon.flag(13, f.color)}
                        </button>
                      ))}
                    </span>
                  ) : null}
                </div>
                {MEAL_TYPES.map((slot, si) => {
                  const key = `${di}-${si}`;
                  const ids = draft.placed[key] ?? [];
                  const where = `${dow(date)} ${dayNum(date)} ${slot}`;
                  return (
                    <div
                      key={key}
                      data-cell={key}
                      aria-label={`${where}: ${ids.length ? ids.map((id) => byId.get(id)?.name).join(', ') : 'empty'}`}
                      style={{ minHeight: 38, borderRadius: 10, border: ids.length ? '1.5px solid transparent' : `1.5px dashed ${C.lineStrong}`, background: ids.length ? '#F6F3FF' : C.bg, padding: 2, display: 'flex', flexDirection: 'column', gap: 2 }}
                    >
                      {ids.map((id, idx) => {
                        const r = byId.get(id);
                        if (!r) return null;
                        const f = flagsFor(id);
                        return (
                          <button key={idx} type="button" onClick={() => removeAt(key, idx)} aria-label={`${r.name} on ${where}, tap to remove`} style={{ border: `1.5px solid ${METHOD_STYLE[r.method].edge}`, borderRadius: 7, background: METHOD_STYLE[r.method].bg, fontSize: 11, fontWeight: 700, lineHeight: 1.1, padding: '4px 2px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, overflowWrap: 'anywhere' }}>
                            {short(r)}
                            {f.length ? <span style={{ display: 'flex', gap: 1 }}>{f.map((x) => <span key={x.name}>{Icon.flag(12, x.color)}</span>)}</span> : null}
                          </button>
                        );
                      })}
                      {picked ? (
                        <button type="button" onClick={() => place(key, picked)} aria-label={`Add ${byId.get(picked)?.name} to ${where}`} style={{ flexGrow: 1, minHeight: 22, border: 0, borderRadius: 7, background: C.lilac, color: C.primaryDark, fontSize: 14, fontWeight: 800, padding: 0 }}>
                          +
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </section>
      ))}

      <section aria-label="Your meals" style={{ position: 'sticky', bottom: 'calc(8px + var(--safe-bottom))', background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 22, padding: 12, display: 'flex', flexDirection: 'column', gap: 8, boxShadow: '0 -6px 20px rgba(42,31,77,0.08)' }}>
        <div className="between">
          <h2 style={{ fontSize: 15, fontWeight: 800 }}>Your meals</h2>
          <p style={{ fontSize: 12, fontWeight: 600, color: C.primaryDark }}>{picked ? 'Tap + on any day' : 'Drag onto a day, or tap one'}</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
          {chosen.map((r) => {
            const n = left(r.id);
            const on = picked === r.id;
            const st = METHOD_STYLE[r.method];
            return (
              <button
                key={r.id}
                type="button"
                onPointerDown={onDown(r.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && n > 0 && setPicked(on ? null : r.id)}
                aria-label={`${r.name}, ${r.method}, ${n} left`}
                aria-pressed={on}
                style={{ minHeight: 58, border: `1.5px solid ${n > 0 ? st.edge : C.track}`, borderRadius: 14, background: n > 0 ? st.bg : C.track, boxShadow: on ? `0 0 0 3px ${C.primary}` : 'none', padding: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, cursor: n > 0 ? 'grab' : 'default', touchAction: 'none', userSelect: 'none' }}
              >
                <span style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.1, overflowWrap: 'anywhere' }}>{r.name}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, display: 'flex', alignItems: 'center', gap: 2 }}>
                  {n > 0 ? `${n} left` : 'all placed'}
                  {flagsFor(r.id).map((f) => (
                    <span key={f.name}>{Icon.flag(12, f.color)}</span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {drag ? (
        <div aria-hidden="true" style={{ position: 'fixed', left: drag.x - 40, top: drag.y - 24, width: 80, padding: '6px 4px', borderRadius: 12, background: METHOD_STYLE[byId.get(drag.id)!.method].bg, border: `1.5px solid ${METHOD_STYLE[byId.get(drag.id)!.method].edge}`, fontSize: 11, fontWeight: 800, textAlign: 'center', pointerEvents: 'none', boxShadow: '0 10px 24px rgba(42,31,77,0.25)', zIndex: 50 }}>
          {byId.get(drag.id)!.name}
        </div>
      ) : null}

      {flagOpen ? (
        <div className="dialog-wrap">
          <button type="button" className="scrim" aria-label="Close" onClick={() => setFlagOpen(null)} />
          <div className="dialog" role="dialog" aria-label={`${flagOpen.name} goes bad ${flagOpen.when}`}>
            <div className="row" style={{ gap: 10 }}>
              <span style={{ width: 36, height: 36, borderRadius: 12, background: flagOpen.tint, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.flag(20, flagOpen.color)}</span>
              <div style={{ lineHeight: 1.2 }}>
                <p style={{ fontFamily: 'var(--display)', fontSize: 18, fontWeight: 800 }}>{flagOpen.name}</p>
                <p style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>Goes bad {flagOpen.when}</p>
              </div>
            </div>
            <p className="label muted" style={{ marginTop: 4, fontSize: 12 }}>
              IN THESE MEALS
            </p>
            <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
              {flagOpen.recipeIds.map((id) => {
                const r = byId.get(id);
                if (!r) return null;
                return (
                  <span key={id} style={{ background: METHOD_STYLE[r.method].bg, border: `1.5px solid ${METHOD_STYLE[r.method].edge}`, borderRadius: 12, padding: '6px 10px', fontSize: 13, fontWeight: 700 }}>
                    {r.name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
