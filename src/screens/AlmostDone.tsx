import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C, Icon } from '../components/ui';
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
  const [off, setOff] = useState<Record<string, boolean>>({});
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const review = useMemo(() => (draft ? reviewPlan(draft, recipes, pantry, shop, today()) : null), [draft, recipes, pantry, shop]);
  if (!draft || !review) return null;

  const wanted = [...review.toBuy, ...review.goingBad.filter((g) => bad[g.need.name] === 'add').map((g) => g.need), ...review.onList.filter((o) => listed[o.need.name] === 'add').map((o) => o.need)];
  const lines = wanted.map((n) => ({ key: n.name, label: edits[n.name] ?? needLabel(n) }));
  const items = lines.filter((l) => !off[l.key]).map((l) => l.label.trim()).filter(Boolean);
  const names = wanted.filter((n) => !off[n.name]).map((n) => n.name);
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
        {lines.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {lines.map((l) => (
              <div key={l.key} className="row" style={{ gap: 10, opacity: off[l.key] ? 0.5 : 1 }}>
                <input type="checkbox" aria-label={`Add ${l.key}`} checked={!off[l.key]} onChange={() => setOff({ ...off, [l.key]: !off[l.key] })} style={{ width: 22, height: 22, flexShrink: 0, accentColor: '#1E7A4C' }} />
                {editingKey === l.key ? (
                  <input
                    className="field"
                    autoFocus
                    aria-label={`Edit ${l.key}`}
                    value={l.label}
                    onChange={(e) => setEdits({ ...edits, [l.key]: e.target.value })}
                    onBlur={() => setEditingKey(null)}
                    onKeyDown={(e) => e.key === 'Enter' && setEditingKey(null)}
                    style={{ height: 40, borderRadius: 12, fontSize: 16, flexGrow: 1 }}
                  />
                ) : (
                  <button type="button" aria-label={`Edit ${l.key}`} onClick={() => setEditingKey(l.key)} style={{ flexGrow: 1, textAlign: 'left', background: 'transparent', border: 0, padding: '4px 0', fontSize: 15, fontWeight: 500, color: C.ink, lineHeight: 1.4, textDecoration: off[l.key] ? 'line-through' : 'none' }}>
                    {l.label}
                  </button>
                )}
                {editingKey === l.key ? null : (
                  <button type="button" aria-label={`Edit ${l.key}`} onClick={() => setEditingKey(l.key)} style={{ width: 30, height: 30, flexShrink: 0, border: 0, borderRadius: 15, background: 'rgba(255,255,255,0.7)', color: '#1E7A4C', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    {Icon.pencil(14)}
                  </button>
                )}
              </div>
            ))}
          </div>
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
