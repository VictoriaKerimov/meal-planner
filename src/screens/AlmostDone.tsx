import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C } from '../components/ui';
import { today } from '../lib/dates';
import { useDraft } from '../lib/draft';
import { joinAnd, lastPrice, needLabel, reviewPlan } from '../lib/planning';

type Choice = 'add' | 'skip';

export default function AlmostDone() {
  const nav = useNavigate();
  const { recipes, pantry, shop, receipts, commitDraft } = useStore();
  const [draft] = useDraft();
  const [bad, setBad] = useState<Record<string, Choice>>({});
  const [listed, setListed] = useState<Record<string, Choice>>({});
  const review = useMemo(() => (draft ? reviewPlan(draft, recipes, pantry, shop, today()) : null), [draft, recipes, pantry, shop]);
  if (!draft || !review) return null;

  const items = [
    ...review.toBuy.map(needLabel),
    ...review.goingBad.filter((g) => bad[g.need.name] === 'add').map((g) => needLabel(g.need)),
    ...review.onList.filter((o) => listed[o.need.name] === 'add').map((o) => needLabel(o.need))
  ];
  const names = [...review.toBuy, ...review.goingBad.filter((g) => bad[g.need.name] === 'add').map((g) => g.need), ...review.onList.filter((o) => listed[o.need.name] === 'add').map((o) => o.need)].map((n) => n.name);
  const prices = names.map((n) => lastPrice(receipts, n)).filter((p): p is number => p !== null);
  const estimate = prices.length ? prices.reduce((a, b) => a + b, 0) : null;

  const btn = (on: boolean, color: string) => ({ height: 34, padding: '0 14px', border: on ? 0 : `1.5px solid ${C.lineStrong}`, borderRadius: 17, background: on ? color : '#fff', color: on ? '#fff' : C.ink, fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' as const });
  const goesBad = (n: number) => (n < 0 ? 'Already expired' : n === 0 ? 'Goes bad today' : n === 1 ? 'Goes bad tomorrow' : `Goes bad in ${n} days`);

  const finish = () => {
    commitDraft(items);
    nav('/shop');
  };

  return (
    <main className="screen no-nav">
      <header className="head">
        <BackButton label="Back to calendar" />
        <h1 className="title-l">Almost done</h1>
      </header>

      {review.goingBad.length ? (
        <section className="card" style={{ borderColor: '#FFB3B3' }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: C.redSoftInk }}>You already have these, but they'll go bad soon</h2>
            <p style={{ marginTop: 2, fontSize: 13, fontWeight: 500, color: C.muted }}>Add fresh ones to your list?</p>
          </div>
          {review.goingBad.map((g) => (
            <div key={g.need.name} className="row">
              <div style={{ flexGrow: 1 }}>
                <p style={{ fontSize: 15, fontWeight: 700 }}>{g.item.name}</p>
                <p style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>{goesBad(g.left)}</p>
              </div>
              <button type="button" aria-pressed={bad[g.need.name] === 'add'} onClick={() => setBad({ ...bad, [g.need.name]: 'add' })} style={btn(bad[g.need.name] === 'add', C.redStrong)}>
                Add
              </button>
              <button type="button" aria-pressed={bad[g.need.name] === 'skip'} onClick={() => setBad({ ...bad, [g.need.name]: 'skip' })} style={btn(bad[g.need.name] === 'skip', C.ink)}>
                Skip
              </button>
            </div>
          ))}
        </section>
      ) : null}

      {review.onList.length ? (
        <section className="card" style={{ borderColor: '#B9D3FA' }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: C.skyInk }}>Already on your shopping list</h2>
            <p style={{ marginTop: 2, fontSize: 13, fontWeight: 500, color: C.muted }}>Add more for your meals?</p>
          </div>
          {review.onList.map((o) => (
            <div key={o.need.name} className="row">
              <div style={{ flexGrow: 1 }}>
                <p style={{ fontSize: 15, fontWeight: 700 }}>{o.shop.name}</p>
                <p style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>
                  {o.need.meals} meal{o.need.meals === 1 ? '' : 's'} need it, you added it
                </p>
              </div>
              <button type="button" aria-pressed={listed[o.need.name] === 'add'} onClick={() => setListed({ ...listed, [o.need.name]: 'add' })} style={btn(listed[o.need.name] === 'add', C.blue)}>
                Add more
              </button>
              <button type="button" aria-pressed={listed[o.need.name] === 'skip'} onClick={() => setListed({ ...listed, [o.need.name]: 'skip' })} style={btn(listed[o.need.name] === 'skip', C.ink)}>
                Keep
              </button>
            </div>
          ))}
        </section>
      ) : null}

      <section style={{ background: C.mint, borderRadius: 24, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="between">
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>
            Your list · {items.length} item{items.length === 1 ? '' : 's'}
          </h2>
          {estimate ? <p style={{ fontFamily: 'var(--display)', fontSize: 20, fontWeight: 800 }}>~${Math.round(estimate)}{prices.length < names.length ? '+' : ''}</p> : null}
        </div>
        {items.length ? (
          <ul style={{ margin: 0, paddingLeft: 20, fontSize: 15, fontWeight: 500, lineHeight: 1.55 }}>
            {items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        ) : (
          <p style={{ fontSize: 14 }}>Nothing new to buy for these meals.</p>
        )}
        {review.alreadyHave.length ? <p style={{ fontSize: 14, fontWeight: 500, color: C.mintInk }}>(you already have {joinAnd(review.alreadyHave)})</p> : null}
      </section>

      <button type="button" className="big-btn" onClick={finish}>
        Add to my shopping list
      </button>
    </main>
  );
}
