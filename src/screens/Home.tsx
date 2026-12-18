import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { C, Icon, Sheet } from '../components/ui';
import { MEAL_TYPES, METHOD_INK, METHOD_STYLE, type MealType } from '../theme';
import { longDay, today } from '../lib/dates';
import { colorMap, sortPantry, soonChip } from '../lib/pantryView';

export default function Home() {
  const nav = useNavigate();
  const { profile, pantry, recipes, shop, nextTrip, calendar, addMealToDay } = useStore();
  const [recipesOpen, setRecipesOpen] = useState(true);
  const [adding, setAdding] = useState(false);
  const [slot, setSlot] = useState<number>(1);
  const now = today();

  const sorted = useMemo(() => sortPantry(pantry), [pantry]);
  const colors = useMemo(() => colorMap(sorted), [sorted]);
  const soon = sorted.filter((p) => p.expires).slice(0, 16);

  const todays = calendar[now] ?? {};
  const menu: { slot: MealType; recipeId: string }[] = [];
  MEAL_TYPES.forEach((t, si) => (todays[si] ?? []).forEach((rid) => menu.push({ slot: t, recipeId: rid })));

  const listCount = shop.filter((s) => !s.checked).length;

  return (
    <main className="screen" style={{ gap: 18 }}>
      <header className="head" style={{ justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 14, fontWeight: 500, color: C.muted }}>{longDay(now)}</p>
          <h1 style={{ marginTop: 2, fontSize: 24, fontWeight: 800 }}>{profile.name ? `Hi, ${profile.name}` : 'Hi there'}</h1>
        </div>
        <Link to="/settings" aria-label="Settings" style={{ width: 44, height: 44, borderRadius: 22, background: C.pink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: C.pinkInk, overflow: 'hidden' }}>
          {profile.photo ? <img src={profile.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (profile.name.trim()[0] ?? '☺').toUpperCase()}
        </Link>
      </header>

      <Link to="/shop" style={{ background: C.sky, borderRadius: 24, padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 16, background: '#fff', color: C.blue, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {Icon.cart()}
        </div>
        <div style={{ flexGrow: 1 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.skyInk }}>NEXT SHOPPING TRIP</p>
          <p style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 800 }}>{nextTrip ? longDay(nextTrip) : 'Pick a day'}</p>
          <p style={{ fontSize: 13, fontWeight: 500, color: C.skyInk }}>
            {listCount === 0 ? 'Nothing on your list yet' : `${listCount} thing${listCount === 1 ? '' : 's'} on your list so far`}
          </p>
        </div>
        {Icon.chevronRight()}
      </Link>

      <section>
        <div className="between" style={{ alignItems: 'center', marginBottom: 10 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>Use soon</h2>
          <Link to="/pantry" className="link">
            See pantry
          </Link>
        </div>
        {soon.length ? (
          <div className="hscroll">
            {soon.map((p) => {
              const c = soonChip(p, colors.get(p.id)!, now);
              return (
                <Link key={p.id} to="/pantry" style={{ background: c.bg, color: c.ink, fontSize: 14, fontWeight: 700, padding: '8px 14px', borderRadius: 20, border: c.bg === '#FFFFFF' ? `1.5px solid ${C.lineStrong}` : '1.5px solid transparent', whiteSpace: 'nowrap' }}>
                  {c.text}
                </Link>
              );
            })}
          </div>
        ) : (
          <Link to="/scan" className="empty" style={{ display: 'block' }}>
            Scan a receipt to fill your pantry
          </Link>
        )}
      </section>

      <section>
        <div className="between" style={{ alignItems: 'center', marginBottom: 10 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>Today's menu</h2>
          <Link to="/week" className="link">
            Full week
          </Link>
        </div>
        <div className="grid2">
          {menu.map((m, i) => {
            const r = recipes.find((x) => x.id === m.recipeId);
            if (!r) return null;
            const st = METHOD_STYLE[r.method];
            return (
              <Link key={i} to={`/recipe/${r.id}`} style={{ background: st.bg, border: `1.5px solid ${r.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 22, padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: METHOD_INK[r.method] }}>
                  {m.slot.toUpperCase()} · {r.mins} MIN
                </p>
                <h3 style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.1 }}>{r.name}</h3>
                <p style={{ marginTop: 4, fontSize: 13, fontWeight: 500 }}>{st.label}</p>
              </Link>
            );
          })}
          <button type="button" onClick={() => setAdding(true)} style={{ minHeight: 96, background: '#fff', border: '1.5px dashed #B9ACE8', borderRadius: 22, padding: 14, color: C.primaryDark, fontSize: 15, fontWeight: 700 }}>
            + Add a meal
          </button>
        </div>
      </section>

      <section>
        <div className="between" style={{ alignItems: 'center', marginBottom: 10 }}>
          <button type="button" onClick={() => setRecipesOpen(!recipesOpen)} aria-expanded={recipesOpen} style={{ border: 0, background: 'transparent', padding: 0, fontFamily: 'var(--display)', fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
            My recipes <span style={{ fontFamily: 'var(--body)', fontSize: 14, fontWeight: 700, color: C.muted }}>{recipes.length}</span>
            {Icon.chevronDown(18, recipesOpen ? 180 : 0)}
          </button>
          <div className="row" style={{ gap: 14 }}>
            <Link to="/recipe/import" className="link">
              Import
            </Link>
            <Link to="/recipe/new" className="link">
              + New recipe
            </Link>
          </div>
        </div>
        {recipesOpen ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {recipes.map((r) => (
              <Link key={r.id} to={`/recipe/${r.id}`} style={{ background: METHOD_STYLE[r.method].bg, border: `1.5px solid ${r.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 16, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flexGrow: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 15, fontWeight: 700 }}>{r.name}</p>
                  <p style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>
                    <span style={{ color: C.skyInk, fontWeight: 700 }}>{r.types.join(', ')}</span> · {r.method}
                  </p>
                </div>
                {Icon.chevronRight(18)}
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <Sheet open={adding} onClose={() => setAdding(false)} title={`Add to ${longDay(now)}`}>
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
                addMealToDay(now, slot, r.id);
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
          <button type="button" className="link" style={{ alignSelf: 'flex-start', marginTop: 4 }} onClick={() => nav('/recipe/new')}>
            + New recipe
          </button>
        </div>
      </Sheet>
    </main>
  );
}
