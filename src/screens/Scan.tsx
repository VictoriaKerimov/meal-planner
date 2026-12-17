import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uid, useStore } from '../store';
import { C, Icon } from '../components/ui';
import { readReceipt } from '../lib/ocr';
import { parseReceipt } from '../lib/receipt';
import { guessCategory, isHousehold } from '../lib/food';
import { shortDay, today } from '../lib/dates';
import { money } from '../lib/recipes';

interface Line {
  id: string;
  name: string;
  price: string;
  food: boolean | null; // null = guess from the name
}

type Stage = 'pick' | 'reading' | 'review';

export default function Scan() {
  const nav = useNavigate();
  const saveReceipt = useStore((s) => s.saveReceipt);
  const [stage, setStage] = useState<Stage>('pick');
  const [photo, setPhoto] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [store, setStore] = useState('ShopRite');
  const [date, setDate] = useState(today());
  const [total, setTotal] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo);
  }, [photo]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setPhoto(URL.createObjectURL(file));
    setStage('reading');
    setProgress(0);
    try {
      const text = await readReceipt(file, setProgress);
      const r = parseReceipt(text);
      if (r.store) setStore(r.store);
      if (r.date) setDate(r.date);
      setLines(r.items.map((i) => ({ id: uid(), name: i.name, price: i.price.toFixed(2), food: null })));
      const sum = r.items.reduce((s, i) => s + i.price, 0);
      setTotal((r.total ?? sum).toFixed(2));
      if (!r.items.length) setError("Couldn't read any items. Try a flatter, brighter photo, or type them in.");
      setStage('review');
    } catch {
      setError("Couldn't read the photo. Check your connection the first time (the reader downloads once), or type the items in.");
      setStage('review');
    }
  };

  const isFood = (l: Line) => (l.food === null ? !isHousehold(l.name) : l.food);
  const update = (id: string, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const itemsSum = lines.reduce((s, l) => s + (Number(l.price) || 0), 0);
  const valid = lines.filter((l) => l.name.trim() && Number(l.price) >= 0);

  const save = () => {
    const items = valid.map((l) => ({ name: l.name.trim(), price: Number(l.price) || 0, category: isFood(l) ? guessCategory(l.name) : ('Household' as const) }));
    saveReceipt(
      { store: store.trim() || 'Store', date, total: Number(total) || itemsSum, items },
      valid.filter(isFood).map((l) => ({ name: l.name.trim(), price: Number(l.price) || 0 }))
    );
    nav('/pantry');
  };

  return (
    <main style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: C.lilac }}>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <input ref={libraryRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />

      <div style={{ minHeight: stage === 'pick' ? 330 : 260, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 'var(--safe-top)' }}>
        <button type="button" aria-label="Close" onClick={() => nav('/')} className="circle" style={{ position: 'absolute', top: 'calc(22px + var(--safe-top))', left: 20, border: 0 }}>
          {Icon.close()}
        </button>
        {stage === 'reading' ? (
          <p style={{ position: 'absolute', top: 'calc(32px + var(--safe-top))', right: 20, color: C.primaryDark, fontSize: 14, fontWeight: 700 }}>Scanning… {Math.round(progress * 100)}%</p>
        ) : null}
        {photo ? (
          <img src={photo} alt="Your receipt" style={{ maxHeight: 200, maxWidth: 160, objectFit: 'cover', borderRadius: 6, transform: 'rotate(3deg)', outline: `3px solid ${C.primary}`, outlineOffset: 10, boxShadow: '0 10px 24px rgba(42,31,77,0.15)' }} />
        ) : (
          <div aria-hidden="true" style={{ width: 160, height: 220, background: '#fff', borderRadius: 6, padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 8, transform: 'rotate(3deg)', outline: `3px solid ${C.primary}`, outlineOffset: 10, boxShadow: '0 10px 24px rgba(42,31,77,0.15)' }}>
            <div style={{ height: 9, width: '55%', background: C.ink, borderRadius: 4, alignSelf: 'center' }} />
            {[90, 70, 85, 60, 80, 75].map((w, i) => (
              <div key={i} style={{ height: 5, width: `${w}%`, background: i === 2 ? '#F5C518' : '#DDD6F3', borderRadius: 3 }} />
            ))}
            <div style={{ height: 8, width: '40%', background: '#C2306B', borderRadius: 4, alignSelf: 'flex-end', marginTop: 8 }} />
          </div>
        )}
      </div>

      <section style={{ flexGrow: 1, background: '#fff', borderRadius: '30px 30px 0 0', boxShadow: '0 -6px 20px rgba(42,31,77,0.06)', padding: '22px 20px calc(28px + var(--safe-bottom))', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {stage === 'pick' ? (
          <>
            <h1 style={{ fontSize: 28, fontWeight: 800 }}>Scan a receipt</h1>
            <button type="button" className="big-btn" onClick={() => cameraRef.current?.click()}>
              {Icon.camera()} Take a photo
            </button>
            <button type="button" className="big-btn" onClick={() => libraryRef.current?.click()} style={{ background: C.lilac, color: C.primaryDark, boxShadow: 'none' }}>
              Choose from photos
            </button>
            <button type="button" className="link" style={{ alignSelf: 'center', marginTop: 4 }} onClick={() => setStage('review')}>
              Type it in instead
            </button>
          </>
        ) : null}

        {stage === 'reading' ? (
          <div className="row" style={{ justifyContent: 'center', padding: '30px 0', gap: 12 }}>
            <div className="spinner" />
            <p style={{ fontWeight: 700 }}>Reading your receipt…</p>
          </div>
        ) : null}

        {stage === 'review' ? (
          <>
            <div className="between">
              <h1 style={{ fontSize: 28, fontWeight: 800 }}>
                {lines.length} item{lines.length === 1 ? '' : 's'} found
              </h1>
              <label style={{ display: 'flex', alignItems: 'baseline', fontFamily: 'var(--display)', fontSize: 24, fontWeight: 800, color: C.primary }}>
                $
                <input aria-label="Receipt total" inputMode="decimal" value={total} placeholder={itemsSum.toFixed(2)} onChange={(e) => setTotal(e.target.value.replace(/[^0-9.]/g, ''))} style={{ width: 90, border: 0, outline: 'none', font: 'inherit', color: 'inherit', background: 'transparent' }} />
              </label>
            </div>
            <div className="row" style={{ marginTop: -6, fontSize: 14, fontWeight: 500 }}>
              <input aria-label="Store" value={store} onChange={(e) => setStore(e.target.value)} style={{ border: 0, borderBottom: `1.5px dashed ${C.lineStrong}`, width: 120, font: 'inherit', outline: 'none', background: 'transparent' }} />
              <span>·</span>
              <label style={{ position: 'relative' }}>
                {shortDay(date)}
                <input aria-label="Receipt date" type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} style={{ position: 'absolute', inset: 0, opacity: 0 }} />
              </label>
            </div>
            {error ? <p style={{ fontSize: 13, fontWeight: 600, color: '#9E1C28', background: '#FFC9C9', borderRadius: 12, padding: '8px 12px' }}>{error}</p> : null}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lines.map((l) => (
                <div key={l.id} style={{ background: C.bg, border: `1.5px solid ${C.line}`, borderRadius: 18, padding: '6px 6px 6px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input aria-label="Item name" value={l.name} onChange={(e) => update(l.id, { name: e.target.value })} style={{ flexGrow: 1, minWidth: 0, border: 0, background: 'transparent', fontWeight: 700, fontSize: 15, outline: 'none' }} />
                  <button type="button" onClick={() => update(l.id, { food: !isFood(l) })} aria-pressed={!isFood(l)} style={{ height: 26, padding: '0 8px', border: 0, borderRadius: 13, fontSize: 11, fontWeight: 700, background: isFood(l) ? C.mint : C.track, color: isFood(l) ? C.mintInk : C.muted, whiteSpace: 'nowrap' }}>
                    {isFood(l) ? 'Food' : 'Not food'}
                  </button>
                  <input aria-label="Price" inputMode="decimal" value={l.price} onChange={(e) => update(l.id, { price: e.target.value.replace(/[^0-9.]/g, '') })} style={{ width: 58, border: 0, background: 'transparent', textAlign: 'right', fontWeight: 700, fontSize: 14, outline: 'none' }} />
                  <button type="button" aria-label={`Remove ${l.name}`} onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} style={{ width: 30, height: 30, border: 0, borderRadius: 15, background: 'transparent', color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    {Icon.close(16)}
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => setLines((ls) => [...ls, { id: uid(), name: '', price: '', food: null }])} style={{ alignSelf: 'flex-start', height: 36, padding: '0 14px', border: '1.5px dashed #B9ACE8', borderRadius: 18, background: 'transparent', color: C.primaryDark, fontSize: 14, fontWeight: 700 }}>
                + Add item
              </button>
              {lines.length ? (
                <p style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>
                  Items add up to {money(itemsSum)}
                </p>
              ) : null}
            </div>
            <button type="button" className="big-btn" onClick={save} disabled={!valid.length}>
              Stock my pantry
            </button>
            <button type="button" className="link" style={{ alignSelf: 'center' }} onClick={() => cameraRef.current?.click()}>
              Scan again
            </button>
          </>
        ) : null}
      </section>
    </main>
  );
}
