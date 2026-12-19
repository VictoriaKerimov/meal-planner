import { useState } from 'react';
import { Sheet, C } from './ui';

/** Common fresh produce (no barcode), favorites first. */
export const PRODUCE = [
  'Strawberries', 'Raspberries', 'Blackberries', 'Romaine', 'Cucumber', 'Red onion', 'Carrots', 'Avocado', 'Apples', 'Bananas',
  'Grapes', 'Oranges', 'Clementines', 'Lemons', 'Kiwi', 'Pineapple', 'Watermelon', 'Cantaloupe', 'Peaches', 'Mango', 'Cherries',
  'Lettuce', 'Spring mix', 'Tomatoes', 'Cherry tomatoes', 'Yellow onion', 'Green onions', 'Garlic', 'Baby carrots', 'Celery',
  'Mushrooms', 'Cabbage', 'Green beans', 'Asparagus', 'Basil', 'Cilantro', 'Parsley'
];

/** Pick a fruit or vegetable by name, for food that has no barcode. */
export default function ProducePicker({ open, onPick, onClose }: { open: boolean; onPick: (name: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const list = term ? PRODUCE.filter((p) => p.toLowerCase().includes(term)) : PRODUCE;
  const exact = PRODUCE.some((p) => p.toLowerCase() === term);
  const pick = (name: string) => {
    setQ('');
    onPick(name);
  };
  return (
    <Sheet open={open} onClose={onClose} title="Produce" tall>
      <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search fruits and veggies" aria-label="Search produce" />
      <div className="row" style={{ flexWrap: 'wrap', gap: 8, alignContent: 'flex-start', flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {list.map((p) => (
          <button key={p} type="button" className="chip" onClick={() => pick(p)} style={{ background: C.mint, color: C.mintInk, borderColor: 'transparent' }}>
            {p}
          </button>
        ))}
        {term && !exact ? (
          <button type="button" className="chip" onClick={() => pick(q.trim().charAt(0).toUpperCase() + q.trim().slice(1))}>
            Use "{q.trim()}"
          </button>
        ) : null}
      </div>
    </Sheet>
  );
}
