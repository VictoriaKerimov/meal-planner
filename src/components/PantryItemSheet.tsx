import { useEffect, useState } from 'react';
import { Sheet, C } from './ui';
import { pantryFromName, useStore, type PantryItem } from '../store';
import type { Location } from '../lib/food';

const LOCATIONS: Location[] = ['Fridge', 'Freezer', 'Shelf'];

/** Add a new pantry item (item = null) or edit one. */
export default function PantryItemSheet({ open, item, onClose }: { open: boolean; item: PantryItem | null; onClose: () => void }) {
  const { addPantry, updatePantry, loseIt } = useStore();
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [location, setLocation] = useState<Location>('Fridge');
  const [expires, setExpires] = useState('');
  const [price, setPrice] = useState('');
  const [touchedDate, setTouchedDate] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(item?.name ?? '');
    setQty(item?.qty ?? '');
    setLocation(item?.location ?? 'Fridge');
    setExpires(item?.expires ?? '');
    setPrice(item?.price != null ? item.price.toFixed(2) : '');
    setTouchedDate(!!item);
  }, [open, item]);

  // For new items, guess where it goes and when it goes bad from the name.
  const onName = (v: string) => {
    setName(v);
    if (!item && !touchedDate) {
      const g = pantryFromName(v, null);
      setLocation(g.location);
      setExpires(g.expires ?? '');
    }
  };

  const save = () => {
    if (!name.trim()) return;
    const data = { name: name.trim(), qty: qty.trim(), location, expires: expires || null, price: price ? Number(price) : null };
    if (item) updatePantry(item.id, data);
    else addPantry([{ ...data, addedOn: new Date().toISOString().slice(0, 10) }]);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={item ? 'Edit item' : 'Add to pantry'}>
      <label className="stack">
        Name
        <input className="field" value={name} onChange={(e) => onName(e.target.value)} placeholder="Spinach" autoFocus={!item} />
      </label>
      <label className="stack">
        Amount
        <input className="field" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="1 bag" />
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
  );
}
