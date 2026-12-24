import { useCallback, useEffect, useState } from 'react';
import { Sheet, C, Icon } from './ui';
import BarcodeScanner from './BarcodeScanner';
import FoodHits from './FoodHits';
import { SourceTag } from './IngredientSheet';
import ProducePicker, { PRODUCE_INFO } from './ProducePicker';
import { lastPrice } from '../lib/planning';
import { sameFood } from '../lib/food';
import { lookupBarcode, searchUSDA, type FoodHit } from '../lib/nutrition';
import { pantryFromName, useStore, type PantryItem, type PantryNutrition } from '../store';
import { looksPrepared, type Location } from '../lib/food';

const LOCATIONS: Location[] = ['Fridge', 'Freezer', 'Shelf'];

/** "boxes" -> "box", "heads" -> "head", "lb" stays. */
function singularUnit(u: string): string {
  if (/(box|bunch|pouch)es$/i.test(u)) return u.replace(/es$/i, '');
  if (/[^s]s$/i.test(u) && !/^(lbs?|oz)$/i.test(u)) return u.replace(/s$/i, '');
  return u.replace(/^lbs$/i, 'lb');
}

/** Add a new pantry item (item = null) or edit one. */
export default function PantryItemSheet({ open, item, onClose }: { open: boolean; item: PantryItem | null; onClose: () => void }) {
  const { addPantry, updatePantry, loseIt, receipts } = useStore();
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [location, setLocation] = useState<Location>('Fridge');
  const [expires, setExpires] = useState('');
  const [price, setPrice] = useState('');
  const [touchedDate, setTouchedDate] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [touchedPrep, setTouchedPrep] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [food, setFood] = useState<PantryNutrition | null>(null);
  const [hits, setHits] = useState<FoodHit[] | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(item?.name ?? '');
    setQty(item?.qty ?? '');
    setLocation(item?.location ?? 'Fridge');
    setExpires(item?.expires ?? '');
    setPrice(item?.price != null ? item.price.toFixed(2) : '');
    setTouchedDate(!!item);
    setPrepared(item?.prepared ?? false);
    setTouchedPrep(!!item);
    setMsg('');
    setFood(item?.food ?? null);
    setHits(null);
    setScanning(false);
    setPicking(false);
  }, [open, item]);

  // For new items, guess where it goes and when it goes bad from the name.
  // Everything starts as not prepared unless the name says it's cooked or made.
  const guess = (v: string, prep: boolean, force = false) => {
    if (touchedDate && !force) return;
    const g = pantryFromName(v, null, undefined, prep);
    setLocation(g.location);
    setExpires(g.expires ?? '');
  };
  const onName = (v: string) => {
    setName(v);
    if (item) return;
    const prep = touchedPrep ? prepared : looksPrepared(v);
    if (!touchedPrep) setPrepared(prep);
    guess(v, prep);
  };
  const onPrepared = (prep: boolean) => {
    setPrepared(prep);
    setTouchedPrep(true);
    // Tapping the toggle always resets where it goes and when it goes bad.
    guess(name, prep, true);
  };

  const keepFood = (f: FoodHit) => setFood({ per100g: f.per100g, servingGrams: f.servingGrams, source: f.source });

  const search = async () => {
    if (!name.trim()) return;
    setBusy(true);
    setMsg('');
    setHits(null);
    try {
      const res = await searchUSDA(name.trim());
      setHits(res);
      if (!res.length) setMsg('No matches. Try a simpler name, like "eggs".');
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  // Scan a package barcode to fill in the name, size and nutrition. An item already in the pantry keeps its name and size.
  const onCode = useCallback(
    async (code: string) => {
      setScanning(false);
      setBusy(true);
      setMsg('');
      try {
        const f = await lookupBarcode(code);
        if (!f) setMsg("That barcode isn't in the database. Type the name instead.");
        else {
          if (!item) {
            onName(f.name);
            if (f.packSize) setQty(f.packSize);
          }
          setHits(null);
          if (f.hasFacts) keepFood(f);
          else setMsg("That barcode has no nutrition facts in the database. Try Find nutrition.");
        }
      } catch {
        setMsg("Couldn't look up that barcode.");
      } finally {
        setBusy(false);
      }
    },
    [item, touchedDate, touchedPrep, prepared]
  );

  const save = () => {
    if (!name.trim()) return;
    const data = { name: name.trim(), qty: qty.trim(), location, expires: expires || null, price: price ? Number(price) : null, prepared, food: food ?? undefined };
    if (item) updatePantry(item.id, data);
    else {
      // "2" or "2 heads" adds two of them, which stack as one tile with ×2.
      const m = data.qty.match(/^(\d+)\s*(?:x|×)?\s*(.*)$/i);
      const n = m ? Math.min(Number(m[1]), 24) : 1;
      // Weights and sizes ("12 oz", "2 lb", "1 dozen") describe one package, so they don't split.
      const isSize = m ? /^(oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|l|liters?|fl oz|cups?|gal|gallons?|dozen|ct|count|pk)\b/i.test(m[2].trim()) : false;
      if (m && n >= 2 && !isSize) {
        const rest = m[2].trim();
        const usual = PRODUCE_INFO.find((p) => sameFood(p.name, data.name))?.amount ?? '';
        const one = rest ? `1 ${singularUnit(rest)}` : usual === '1' ? '' : usual;
        const addedOn = new Date().toISOString().slice(0, 10);
        addPantry(Array.from({ length: n }, () => ({ ...data, qty: one, addedOn })));
      } else addPantry([{ ...data, addedOn: new Date().toISOString().slice(0, 10) }]);
    }
    onClose();
  };

  return (
    <>
    <Sheet open={open && !scanning && !picking} onClose={onClose} title={item ? 'Edit item' : 'Add to pantry'}>
      <label className="stack">
        Name
        <input className="field" value={name} onChange={(e) => onName(e.target.value)} placeholder="Eggs" autoFocus={!item} />
      </label>
      <div className="row">
        <button type="button" className="chip" onClick={() => setScanning(true)} disabled={busy} style={{ padding: '0 12px', background: C.mint, color: C.mintInk, borderColor: 'transparent' }}>
          {Icon.barcode(16)} Barcode
        </button>
        <button type="button" className="chip" onClick={() => setPicking(true)} style={{ padding: '0 12px', background: C.mint, color: C.mintInk, borderColor: 'transparent' }}>
          🍓 Produce
        </button>
        {busy ? <div className="spinner" /> : null}
        <label style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}>
          Prepared
          <button
            type="button"
            role="switch"
            aria-checked={prepared}
            aria-label="Prepared"
            onClick={() => onPrepared(!prepared)}
            style={{ width: 44, height: 26, borderRadius: 13, border: 0, padding: 3, flexShrink: 0, background: prepared ? C.primary : C.lineStrong, display: 'flex', justifyContent: prepared ? 'flex-end' : 'flex-start', transition: 'background .15s' }}
          >
            <span style={{ width: 20, height: 20, borderRadius: 10, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.25)' }} />
          </button>
        </label>
      </div>
      {food ? (
        <div className="row" style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>
          <SourceTag source={food.source} />
          <span>
            {Math.round((food.per100g.calories * (food.servingGrams ?? 100)) / 100)} cal per {food.servingGrams ? `serving (${Math.round(food.servingGrams)} g)` : '100 g'}
          </span>
          <button type="button" className="link" style={{ marginLeft: 'auto', minHeight: 44, fontSize: 13 }} onClick={() => setFood(null)}>
            Remove
          </button>
        </div>
      ) : (
        <button type="button" className="chip" onClick={search} disabled={!name.trim() || busy} style={{ alignSelf: 'flex-start', padding: '0 12px', background: C.sky, color: C.skyInk, borderColor: 'transparent' }}>
          {Icon.search(16)} Find nutrition
        </button>
      )}
      {msg ? <p style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>{msg}</p> : null}
      {food ? null : (
        <FoodHits
          hits={hits}
          onChoose={(h) => {
            keepFood(h);
            setHits(null);
          }}
        />
      )}
      <label className="stack">
        Amount
        <input className="field" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="1 dozen" />
      </label>
      <div className="stack" style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 700 }}>
        Where
        <div className="row">
          {LOCATIONS.map((l) => (
            <button key={l} type="button" className="chip" aria-pressed={location === l} onClick={() => setLocation(l)} style={location === l ? { background: C.primary, color: '#fff', borderColor: C.primary } : undefined}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="grid2">
        <label className="stack">
          Good until
          <input
            className="field"
            type="date"
            value={expires}
            onChange={(e) => {
              setTouchedDate(true);
              setExpires(e.target.value);
            }}
          />
        </label>
        <label className="stack">
          Price
          <input className="field" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="$0.00" />
        </label>
      </div>
      <button type="button" className="big-btn" onClick={save} disabled={!name.trim()}>
        {item ? 'Save' : 'Add'}
      </button>
      {item ? (
        <button
          type="button"
          className="small-btn"
          style={{ alignSelf: 'center', color: '#C42B38', borderColor: '#FFC9C9' }}
          onClick={() => {
            loseIt(item.id);
            onClose();
          }}
        >
          Lose it
        </button>
      ) : null}
    </Sheet>
    <ProducePicker
      open={open && picking}
      onClose={() => setPicking(false)}
      onPick={(n) => {
        setPicking(false);
        onName(n);
        // Fill in the usual amount and price: what you last paid, or a typical price.
        const info = PRODUCE_INFO.find((p) => p.name === n);
        if (info && !qty.trim()) setQty(info.amount);
        const paid = lastPrice(receipts, n);
        const usual = paid ?? info?.price ?? null;
        if (usual !== null && !price) setPrice(usual.toFixed(2));
      }}
    />
    {open && scanning ? <BarcodeScanner onCode={onCode} onClose={() => setScanning(false)} /> : null}
    </>
  );
}
