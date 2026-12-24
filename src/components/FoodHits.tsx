import { C } from './ui';
import type { FoodHit } from '../lib/nutrition';

/** Nutrition search results to pick from. */
export default function FoodHits({ hits, onChoose }: { hits: FoodHit[] | null; onChoose: (h: FoodHit) => void }) {
  if (!hits?.length) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto', flexShrink: 0 }}>
      {hits.map((h) => (
        <button key={h.id} type="button" onClick={() => onChoose(h)} style={{ textAlign: 'left', background: C.bg, border: `1.5px solid ${C.line}`, borderRadius: 14, padding: '8px 12px' }}>
          <span style={{ display: 'block', fontSize: 14, fontWeight: 700 }}>{h.name}</span>
          <span style={{ display: 'block', fontSize: 12, color: C.muted }}>
            {h.brand ? `${h.brand} · ` : ''}
            {Math.round(h.per100g.calories)} cal per 100 g
          </span>
        </button>
      ))}
    </div>
  );
}
