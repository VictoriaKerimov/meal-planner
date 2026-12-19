import { useState } from 'react';
import { Sheet, C } from './ui';

/** Common fresh produce (no barcode), favorites first, with how it's usually sold and a typical price. */
export const PRODUCE_INFO: { name: string; amount: string; price: number }[] = [
  { name: 'Strawberries', amount: '1 lb', price: 3.99 },
  { name: 'Raspberries', amount: '6 oz', price: 3.99 },
  { name: 'Blackberries', amount: '6 oz', price: 3.49 },
  { name: 'Romaine', amount: '1 head', price: 1.99 },
  { name: 'Cucumber', amount: '1', price: 0.99 },
  { name: 'Red onion', amount: '1', price: 1.29 },
  { name: 'Carrots', amount: '1 lb bag', price: 1.29 },
  { name: 'Avocado', amount: '1', price: 1.5 },
  { name: 'Apples', amount: '1', price: 0.89 },
  { name: 'Bananas', amount: '1', price: 0.3 },
  { name: 'Grapes', amount: '2 lb bag', price: 5.98 },
  { name: 'Oranges', amount: '1', price: 0.99 },
  { name: 'Clementines', amount: '3 lb bag', price: 5.99 },
  { name: 'Lemons', amount: '1', price: 0.79 },
  { name: 'Kiwi', amount: '1', price: 0.6 },
  { name: 'Pineapple', amount: '1', price: 2.99 },
  { name: 'Watermelon', amount: '1', price: 5.99 },
  { name: 'Cantaloupe', amount: '1', price: 2.99 },
  { name: 'Peaches', amount: '1', price: 0.99 },
  { name: 'Mango', amount: '1', price: 1.25 },
  { name: 'Cherries', amount: '1 lb', price: 5.99 },
  { name: 'Lettuce', amount: '1 head', price: 1.99 },
  { name: 'Spring mix', amount: '5 oz box', price: 3.99 },
  { name: 'Tomatoes', amount: '1', price: 0.69 },
  { name: 'Cherry tomatoes', amount: '1 pint', price: 3.49 },
  { name: 'Yellow onion', amount: '1', price: 0.99 },
  { name: 'Green onions', amount: '1 bunch', price: 0.99 },
  { name: 'Garlic', amount: '1 head', price: 0.69 },
  { name: 'Baby carrots', amount: '1 lb bag', price: 1.79 },
  { name: 'Celery', amount: '1 bunch', price: 2.49 },
  { name: 'Mushrooms', amount: '8 oz', price: 2.49 },
  { name: 'Cabbage', amount: '1 head', price: 2.5 },
  { name: 'Green beans', amount: '1 lb', price: 2.49 },
  { name: 'Asparagus', amount: '1 bunch', price: 3.99 },
  { name: 'Basil', amount: '1 pack', price: 2.99 },
  { name: 'Cilantro', amount: '1 bunch', price: 0.99 },
  { name: 'Parsley', amount: '1 bunch', price: 1.29 }
];
export const PRODUCE = PRODUCE_INFO.map((p) => p.name);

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
