import { useCallback, useEffect, useState } from 'react';
import { C, Icon, Sheet } from './ui';
import BarcodeScanner from './BarcodeScanner';
import { uid, type Ingredient, type Unit } from '../store';
import { GRAMS_PER, UNITS } from '../lib/recipes';
import { lookupBarcode, searchUSDA, type FoodHit } from '../lib/nutrition';

const TAG_STYLE = { LABEL: [C.mintInk, C.mint], USDA: [C.skyInk, C.sky], EST: [C.muted, C.track] } as const;
const SourceTag = ({ source }: { source?: 'USDA' | 'LABEL' | 'EST' }) =>
  source ? (
    <span style={{ fontSize: 11, fontWeight: 700, color: TAG_STYLE[source][0], background: TAG_STYLE[source][1], padding: '2px 6px', borderRadius: 8 }}>{source === 'EST' ? 'estimate' : source}</span>
  ) : null;

export { SourceTag };

export default function IngredientSheet({ open, initial, onSave, onDelete, onClose }: { open: boolean; initial: Ingredient | null; onSave: (i: Ingredient) => void; onDelete?: () => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState<Unit>('cup');
  const [grams, setGrams] = useState('');
  const [cost, setCost] = useState('');
  const [food, setFood] = useState<FoodHit | null>(null);
  const [hits, setHits] = useState<FoodHit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setQty(initial ? String(initial.qty) : '1');
    setUnit(initial?.unit ?? 'cup');
    setGrams(initial ? (initial.grams ? String(Math.round(initial.grams)) : '') : '240');
    setCost(initial?.cost != null ? initial.cost.toFixed(2) : '');
    setFood(initial?.per100g ? { id: '', name: initial.name, per100g: initial.per100g, source: initial.source ?? 'USDA' } : null);
    setHits(null);
    setMsg('');
  }, [open, initial]);

  // Keep the gram weight in step with the amount when the unit converts cleanly.
  const autoGrams = (q: string, u: Unit, f: FoodHit | null) => {
    const n = Number(q);
    if (!n) return;
    if (GRAMS_PER[u]) setGrams(String(Math.round(n * GRAMS_PER[u]!)));
    else if (u === 'serving' && f?.servingGrams) setGrams(String(Math.round(n * f.servingGrams)));
  };

  const search = async () => {
    if (!name.trim()) return;
    setBusy(true);
    setMsg('');
    try {
      const res = await searchUSDA(name.trim());
      setHits(res);
      if (!res.length) setMsg('No matches. Try a simpler name, like "spinach".');
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const choose = (f: FoodHit) => {
    setFood(f);
    setHits(null);
    if (f.source === 'LABEL' || !name.trim()) setName(f.name);
    if (f.servingGrams && unit === 'each') {
      setUnit('serving');
      autoGrams(qty, 'serving', f);
    }
  };

  const onCode = useCallback(async (code: string) => {
    setScanning(false);
    setBusy(true);
    setMsg('');
    try {
      const f = await lookupBarcode(code);
      if (!f) setMsg("That barcode isn't in the database. Try searching by name.");
      else {
        setFood(f);
        setName(f.name);
        if (f.servingGrams) {
          setUnit('serving');
          setQty('1');
          setGrams(String(Math.round(f.servingGrams)));
        }
      }
    } catch {
      setMsg("Couldn't look up that barcode.");
    } finally {
      setBusy(false);
    }
  }, []);

  const save = () => {
    if (!name.trim()) return;
    onSave({
      id: initial?.id ?? uid(),
      name: name.trim(),
      qty: Number(qty) || 1,
      unit,
      grams: grams ? Number(grams) : undefined,
      cost: cost ? Number(cost) : undefined,
      source: food?.source,
      per100g: food?.per100g
    });
    onClose();
  };

  return (
    <>
      <Sheet open={open && !scanning} onClose={onClose} title={initial ? 'Edit ingredient' : 'Add ingredient'}>
        <label className="stack">
          Name
          <div className="row">
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && search()} placeholder="Greek yogurt" />
          </div>
        </label>
        <div className="row">
          <button type="button" className="chip" onClick={search} disabled={!name.trim() || busy} style={{ background: C.sky, color: C.skyInk, borderColor: 'transparent' }}>
            {Icon.search(16)} Find nutrition
          </button>
          <button type="button" className="chip" onClick={() => setScanning(true)} style={{ background: C.mint, color: C.mintInk, borderColor: 'transparent' }}>
            {Icon.barcode(16)} Scan barcode
          </button>
          {busy ? <div className="spinner" /> : null}
        </div>
        {msg ? <p style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>{msg}</p> : null}
        {hits?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
            {hits.map((h) => (
              <button key={h.id} type="button" onClick={() => choose(h)} style={{ textAlign: 'left', background: C.bg, border: `1.5px solid ${C.line}`, borderRadius: 14, padding: '8px 12px' }}>
                <span style={{ display: 'block', fontSize: 14, fontWeight: 700 }}>{h.name}</span>
                <span style={{ display: 'block', fontSize: 12, color: C.muted }}>
                  {h.brand ? `${h.brand} · ` : ''}
                  {Math.round(h.per100g.calories)} cal per 100 g
                </span>
              </button>
            ))}
          </div>
        ) : null}
        {food ? (
          <p className="row" style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>
            <SourceTag source={food.source} /> Nutrition from {food.source === 'LABEL' ? 'the package label' : 'USDA'}: {Math.round(food.per100g.calories)} cal per 100 g
          </p>
        ) : null}

        <div className="grid2">
          <label className="stack">
            Amount
            <input
              className="field"
              inputMode="decimal"
              value={qty}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.]/g, '');
                setQty(v);
                autoGrams(v, unit, food);
              }}
            />
          </label>
          <label className="stack">
            Unit
            <select
              className="field"
              value={unit}
              onChange={(e) => {
                const u = e.target.value as Unit;
                setUnit(u);
                autoGrams(qty, u, food);
              }}
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid2">
          <label className="stack">
            Weight (g)
            <input className="field" inputMode="decimal" value={grams} onChange={(e) => setGrams(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="for nutrition" />
          </label>
          <label className="stack">
            Cost
            <input className="field" inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="$0.00" />
          </label>
        </div>
        <button type="button" className="big-btn" onClick={save} disabled={!name.trim()}>
          {initial ? 'Save' : 'Add'}
        </button>
        {initial && onDelete ? (
          <button
            type="button"
            className="link"
            style={{ alignSelf: 'center', color: '#C42B38' }}
            onClick={() => {
              onDelete();
              onClose();
            }}
          >
            Remove ingredient
          </button>
        ) : null}
      </Sheet>
      {open && scanning ? <BarcodeScanner onCode={onCode} onClose={() => setScanning(false)} /> : null}
    </>
  );
}
