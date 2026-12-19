import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { C, Icon } from '../components/ui';
import WeekWidget from '../components/WeekWidget';
import { longDay, today } from '../lib/dates';
import { isClose, nextPrepDay, prepRange, servingsFrom, whenLabel } from '../lib/prep';
import { colorMap, sortPantry, soonChip, stackPantry } from '../lib/pantryView';

export default function Home() {
  const { profile, pantry, shop, nextTrip, prepDates, prepPicks, prepDone, calendar } = useStore();
  const now = today();
  const tripClose = !!nextTrip && isClose(nextTrip, now);
  const prepDay = nextPrepDay(prepDates, now);
  const prepClose = !!prepDay && isClose(prepDay, now);
  let prepNote = 'Pick what to prep';
  if (prepDay) {
    const servings = servingsFrom(prepPicks[prepDay] ?? [], prepRange(prepDay, prepDates, calendar), calendar);
    const done = (prepDone[prepDay] ?? []).filter((id) => servings.has(id)).length;
    if (servings.size) prepNote = done === servings.size ? 'All prepped' : `${done} of ${servings.size} foods prepped`;
  }

  const sorted = useMemo(() => sortPantry(pantry), [pantry]);
  const stacks = useMemo(() => stackPantry(sorted), [sorted]);
  const colors = useMemo(() => colorMap(stacks.map((s) => s.item)), [stacks]);
  const soonStacks = stacks.filter((s) => s.item.expires).slice(0, 16);
  const soon = soonStacks.map((s) => s.item);
  const countOf = new Map(soonStacks.map((s) => [s.item.id, s.count]));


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

      <Link to="/shop" style={{ background: tripClose ? C.blue : C.sky, color: tripClose ? '#fff' : C.ink, borderRadius: 24, padding: 16, display: 'flex', alignItems: 'center', gap: 14, boxShadow: tripClose ? '0 8px 20px rgba(37,99,201,0.28)' : 'none' }}>
        <div aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 16, background: '#fff', color: C.blue, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {Icon.cart()}
        </div>
        <div style={{ flexGrow: 1 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: tripClose ? '#fff' : C.skyInk }}>NEXT SHOPPING TRIP{nextTrip && tripClose ? ` · ${whenLabel(nextTrip, now).toUpperCase()}` : ''}</p>
          <p style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 800 }}>{nextTrip ? longDay(nextTrip) : 'Pick a day'}</p>
          <p style={{ fontSize: 13, fontWeight: 500, color: tripClose ? '#fff' : C.skyInk }}>
            {listCount === 0 ? 'Nothing on your list yet' : `${listCount} thing${listCount === 1 ? '' : 's'} on your list so far`}
          </p>
        </div>
        {Icon.chevronRight()}
      </Link>

      {prepDay ? (
        <Link to="/prep" style={{ background: prepClose ? C.prep : C.lilac, color: prepClose ? '#fff' : C.ink, borderRadius: 24, padding: 16, display: 'flex', alignItems: 'center', gap: 14, boxShadow: prepClose ? '0 8px 20px rgba(139,112,240,0.32)' : 'none' }}>
          <div aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 16, background: '#fff', color: C.prep, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {Icon.calendar()}
          </div>
          <div style={{ flexGrow: 1 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: prepClose ? '#fff' : C.primaryDark }}>NEXT PREP DAY{prepClose ? ` · ${whenLabel(prepDay, now).toUpperCase()}` : ''}</p>
            <p style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 800 }}>{longDay(prepDay)}</p>
            <p style={{ fontSize: 13, fontWeight: 500, color: prepClose ? '#fff' : C.primaryDark }}>{prepNote}</p>
          </div>
          {Icon.chevronRight()}
        </Link>
      ) : null}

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
              const c = soonChip(p, colors.get(p.id)!, now, countOf.get(p.id));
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

      <WeekWidget />

    </main>
  );
}
