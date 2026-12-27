import { useState, type ReactNode } from 'react';
import { C } from './ui';

// Plain white (Victoria's pick, after bright and then pastel purple).
const BG = '#FFFFFF';

/**
 * Photo card: the food photo fills the box from the left and fades into white,
 * where the text sits. Without a photo it is plain white.
 */
export default function FoodCard({ photo, onOpen, children, action, height = 96, vertical = false, fallback }: { photo?: string; fallback?: ReactNode; onOpen: () => void; children: ReactNode; action?: ReactNode; height?: number; vertical?: boolean }) {
  const [failed, setFailed] = useState(false);
  const url = photo && !failed ? photo : null;
  if (vertical) {
    // Tile for a 2-per-row grid: photo across the top, fading down into white where the text sits.
    return (
      <div style={{ position: 'relative', height, borderRadius: 18, overflow: 'hidden', background: BG, border: `1px solid ${C.line}` }}>
        {url ? <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '60%', objectFit: 'cover' }} /> : null}
        {url ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0.9) 52%, ${BG} 62%)` }} /> : null}
        <button type="button" onClick={onOpen} style={{ position: 'absolute', inset: 0, border: 0, background: 'transparent', padding: '0 12px 12px', textAlign: 'left', color: C.ink, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 2 }}>
          {children}
        </button>
      </div>
    );
  }
  return (
    <div style={{ position: 'relative', height, borderRadius: 18, overflow: 'hidden', background: BG, border: `1px solid ${C.line}` }}>
      {url ? <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} style={{ position: 'absolute', left: 0, top: 0, width: '58%', height: '100%', objectFit: 'cover' }} /> : null}
      {url ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,0.88) 42%, ${BG} 56%)` }} /> : null}
      {!url && fallback ? <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '40%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{fallback}</div> : null}
      <button type="button" onClick={onOpen} style={{ position: 'absolute', inset: 0, border: 0, background: 'transparent', padding: `0 ${action ? 56 : 16}px 0 44%`, textAlign: 'left', color: C.ink, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 3 }}>
        {children}
      </button>
      {action ? <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}>{action}</div> : null}
    </div>
  );
}
