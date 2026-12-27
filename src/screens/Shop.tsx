import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, type ShopItem } from '../store';
import { BackButton, C, Icon, Toast } from '../components/ui';
import { longDay, nextWeekday } from '../lib/dates';
import { shopLine } from '../lib/shopLine';
import { lastPrice } from '../lib/planning';
import { AISLES, aisleFor } from '../lib/food';

function ShopText({ line, done }: { line: string; done: boolean }) {
  const { name, detail } = shopLine(line);
  return (
    <span className="grow">
      <span className="name" style={done ? { textDecoration: 'line-through', color: C.muted, fontWeight: 500 } : undefined}>{name}</span>
      {detail ? <span className="meta">{detail}</span> : null}
    </span>
  );
}

export default function Shop() {
  const { shop, addShop, toggleShop, removeShop, renameShop, doneShopping, restoreShop, nextTrip, setNextTrip, receipts } = useStore();
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);
  const [cleared, setCleared] = useState<ReturnType<typeof doneShopping> | null>(null);
  const hideToast = useCallback(() => setCleared(null), []);
  const mine = shop.filter((s) => !s.forMeals);
  const forMeals = shop.filter((s) => s.forMeals);
  const got = shop.filter((s) => s.checked).length;
  const planned = forMeals.length > 0;

  const known = shop.map((s) => lastPrice(receipts, s.name)).filter((p): p is number => p !== null);
  const estimate = known.length ? known.reduce((a, b) => a + b, 0) : null;

  // Group a list by store section, in walking order, with a small header for each.
  const byAisle = (list: ShopItem[], accent: string) =>
    AISLES.map((a) => {
      const inA = list.filter((s) => aisleFor(s.name) === a);
      if (!inA.length) return null;
      return (
        <div key={a} style={{ display: 'flex', flexDirection: 'column', gap: editing ? 8 : 0 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: C.muted, marginTop: 6 }}>{a}</p>
          {inA.map((s) => row(s, accent))}
        </div>
      );
    });

  const inputRef = useRef<HTMLInputElement>(null);
  // Read the box itself too: on iPhone, autocorrect can finish the last word
  // without telling React, so the state can lag behind what's on screen.
  const add = () => {
    const v = (inputRef.current?.value ?? text).trim() || text.trim();
    if (!v) {
      inputRef.current?.focus();
      return;
    }
    addShop(v);
    setText('');
    if (inputRef.current) inputRef.current.value = '';
    inputRef.current?.focus();
  };

  const row = (s: ShopItem, accent: string) =>
    editing ? (
      <div key={s.id} className="row" style={{ gap: 8 }}>
        <input
          className="field"
          aria-label={`Rename ${s.name}`}
          defaultValue={s.name}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v && v !== s.name) renameShop(s.id, v);
            else e.target.value = s.name;
          }}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          style={{ height: 40, borderRadius: 12, fontSize: 16, flexGrow: 1 }}
        />
        <button type="button" aria-label={`Remove ${s.name}`} onClick={() => removeShop(s.id)} style={{ width: 32, height: 32, flexShrink: 0, border: 0, borderRadius: 16, background: '#FFC9C9', color: '#9E1C28', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
          {Icon.close(14)}
        </button>
      </div>
    ) : (
      <label key={s.id} className="item" style={{ padding: '9px 0', cursor: 'pointer' }}>
        <input type="checkbox" className="tick" checked={s.checked} onChange={() => toggleShop(s.id)} style={s.checked ? { backgroundColor: accent, borderColor: accent } : undefined} />
        <ShopText line={s.name} done={s.checked} />
      </label>
    );

  return (
    <main className="screen">
      <header className="head">
        <BackButton label="Back" />
        <h1 className="title-l grow">Shopping List</h1>
        <button type="button" className="circle" aria-label={editing ? 'Done editing' : 'Edit list'} aria-pressed={editing} onClick={() => setEditing(!editing)} style={{ border: 0, background: editing ? C.primary : C.lilac, color: editing ? '#fff' : C.primaryDark }}>
          {Icon.pencil()}
        </button>
      </header>
      <p style={{ marginTop: -6, fontSize: 14, fontWeight: 500, color: C.muted }}>
        {shop.length} item{shop.length === 1 ? '' : 's'}
        {estimate ? ` · about $${Math.round(estimate)}${known.length < shop.length ? '+' : ''}` : ''} ·{' '}
        <label style={{ position: 'relative', textDecoration: 'underline', fontWeight: 700, color: C.ink }}>
          {nextTrip ? longDay(nextTrip) : 'pick a shopping day'}
          <input type="date" aria-label="Next shopping trip" value={nextTrip ?? ''} onChange={(e) => e.target.value && setNextTrip(e.target.value)} onFocus={() => !nextTrip && setNextTrip(nextWeekday(0))} style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%' }} />
        </label>
      </p>

      {shop.length ? (
        <div>
          <div className="between" style={{ fontSize: 13, fontWeight: 600 }}>
            <span>{got === shop.length ? 'Everything is in your cart' : `${got} of ${shop.length} in your cart`}</span>
            <span className="muted">{Math.round((got / shop.length) * 100)}%</span>
          </div>
          <div className="bar-track" style={{ height: 6 }}>
            <div className="bar-fill" style={{ height: 6, width: `${(got / shop.length) * 100}%`, background: C.primary, transition: 'width .2s' }} />
          </div>
        </div>
      ) : null}

      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <label style={{ flexGrow: 1, height: 48, background: '#fff', border: `1.5px solid ${C.lineStrong}`, borderRadius: 24, display: 'flex', alignItems: 'center', padding: '0 16px' }}>
          <input ref={inputRef} type="text" enterKeyHint="done" placeholder="Add something…" aria-label="Add an item" value={text} onChange={(e) => setText(e.target.value)} style={{ border: 0, outline: 'none', background: 'transparent', fontSize: 16, width: '100%' }} />
        </label>
        <button type="submit" aria-label="Add item" onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} style={{ touchAction: 'manipulation',  width: 48, height: 48, border: 0, borderRadius: 24, background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0 }}>
          {Icon.plus(22)}
        </button>
      </form>

      <section style={{ background: '#fff', border: `1px solid ${C.line}`, borderRadius: 18, overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="between">
            <h2 className="h2">Added by you</h2>
            <p style={{ fontSize: 13, fontWeight: 700, color: C.muted }}>{mine.length} item{mine.length === 1 ? '' : 's'}</p>
          </div>
          {byAisle(mine, C.primary)}
          {mine.length === 0 ? <p style={{ fontSize: 14, color: C.muted }}>Add anything you need, anytime.</p> : null}
        </div>
        {planned ? (
          <>
            <div aria-hidden="true" style={{ borderTop: `1px solid ${C.line}` }} />
            <div style={{ background: C.mint, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 9 }}>
              <h2 className="h2">For your meals</h2>
              {byAisle(forMeals, '#1E7A4C')}
            </div>
          </>
        ) : null}
      </section>

      {shop.length ? (
        <button
          type="button"
          className="big-btn"
          onClick={() => {
            setEditing(false);
            setCleared(doneShopping());
          }}
          style={got === shop.length ? undefined : { background: C.sky, color: C.skyInk }}
        >
          Done shopping
        </button>
      ) : null}

      {planned ? (
        <Link to="/plan" className="link" style={{ alignSelf: 'center', color: C.primaryDark }}>
          Change my meal plan
        </Link>
      ) : (
        <Link to="/plan" className="big-btn">
          {Icon.calendar(20)}Plan meals for this trip
        </Link>
      )}
      {cleared ? (
        <Toast
          text="List cleared for your next trip"
          onUndo={() => {
            restoreShop(cleared);
            setCleared(null);
          }}
          onDone={hideToast}
        />
      ) : null}
    </main>
  );
}
