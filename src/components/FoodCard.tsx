import { useState, type ReactNode } from 'react';
import { C } from './ui';

// Pastel purple (Victoria found the bright one too strong).
const PURPLE = '#E2D9FF';

/**
 * Photo card: the food photo fills the box from the left and fades into pastel purple,
 * where the text sits. Without a photo it is plain pastel purple.
 */
export default function FoodCard({ photo, onOpen, children, action, height = 96 }: { photo?: string; onOpen: () => void; children: ReactNode; action?: ReactNode; height?: number }) {
  const [failed, setFailed] = useState(false);
  const url = photo && !failed ? photo : null;
  return (
    <div style={{ position: 'relative', height, borderRadius: 20, overflow: 'hidden', background: url ? PURPLE : `linear-gradient(90deg, #F4F0FF 0%, ${PURPLE} 55%)` }}>
      {url ? <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} style={{ position: 'absolute', left: 0, top: 0, width: '58%', height: '100%', objectFit: 'cover' }} /> : null}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(226,217,255,0) 0%, rgba(226,217,255,0) 22%, rgba(226,217,255,0.88) 42%, ${PURPLE} 56%)` }} />
      <button type="button" onClick={onOpen} style={{ position: 'absolute', inset: 0, border: 0, background: 'transparent', padding: `0 ${action ? 56 : 16}px 0 44%`, textAlign: 'left', color: C.ink, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 3 }}>
        {children}
      </button>
      {action ? <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}>{action}</div> : null}
    </div>
  );
}
