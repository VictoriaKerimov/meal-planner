import { useRef, type KeyboardEvent, type PointerEvent } from 'react';

const TICKS = Array.from({ length: 60 }, (_, i) => {
  const a = (i * 6 * Math.PI) / 180;
  const major = i % 10 === 0;
  const r1 = 66;
  const r2 = major ? 58 : 62;
  return {
    x1: 80 + r1 * Math.sin(a),
    y1: 80 - r1 * Math.cos(a),
    x2: 80 + r2 * Math.sin(a),
    y2: 80 - r2 * Math.cos(a),
    major
  };
});

const LABELS = [0, 10, 20, 30, 40, 50].map((m) => {
  const a = (m * 6 * Math.PI) / 180;
  return { m, x: 80 + 48 * Math.sin(a), y: 80 - 48 * Math.cos(a) + 4 };
});

/** Kitchen-timer dial: drag the arrow to set 0–60 minutes. */
export default function TimerDial({ value, onChange }: { value: number; onChange: (m: number) => void }) {
  const dragging = useRef(false);
  const mins = Math.max(0, Math.min(60, value));

  const setFrom = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    let m = Math.round(deg / 6);
    if (m >= 60) m = 60;
    if (m === 0 && mins > 30) m = 60;
    if (mins === 60 && m < 30) m = 60;
    if (mins === 0 && m > 45) m = 0;
    if (m !== mins) onChange(m);
  };

  const a = mins * 6;
  let wedge = '';
  if (mins >= 60) wedge = 'M80 18 A62 62 0 1 1 79.99 18 Z';
  else if (mins > 0) {
    const r = (a * Math.PI) / 180;
    wedge = `M80 80 L80 18 A62 62 0 ${a > 180 ? 1 : 0} 1 ${(80 + 62 * Math.sin(r)).toFixed(2)} ${(80 - 62 * Math.cos(r)).toFixed(2)} Z`;
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(60, mins + 1));
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(0, mins - 1));
    }
  };

  return (
    <div style={{ position: 'relative', width: 168, height: 178, flexShrink: 0 }}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 68, top: 0, width: 32, height: 16, borderRadius: '8px 8px 3px 3px', background: '#1A1426' }} />
      <svg
        role="slider"
        tabIndex={0}
        aria-label="Time to make it"
        aria-valuemin={0}
        aria-valuemax={60}
        aria-valuenow={mins}
        aria-valuetext={`${mins} minutes`}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFrom(e);
        }}
        onPointerMove={(e) => dragging.current && setFrom(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onKeyDown={onKey}
        width={168}
        height={168}
        viewBox="-4 -4 168 168"
        style={{ position: 'absolute', left: 0, top: 10, touchAction: 'none', cursor: 'grab', outline: 'none' }}
      >
        <circle cx="80" cy="80" r="80" fill="#1A1426" />
        <circle cx="80" cy="80" r="70" fill="#FFFFFF" />
        {wedge ? <path d={wedge} fill="#EDEDED" /> : null}
        {TICKS.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.major ? '#1A1426' : '#9A9A9A'} strokeWidth={t.major ? 2.2 : 1.2} strokeLinecap="round" />
        ))}
        {LABELS.map((l) => (
          <text key={l.m} x={l.x} y={l.y} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1A1426" fontFamily="DM Sans, sans-serif">
            {l.m}
          </text>
        ))}
        <g transform={`rotate(${a} 80 80)`}>
          <line x1="80" y1="80" x2="80" y2="22" stroke="#6B4EE6" strokeWidth="4" strokeLinecap="round" />
          <path d="M80 12 L87 26 L73 26 Z" fill="#6B4EE6" />
        </g>
        <circle cx="80" cy="80" r="13" fill="#6B4EE6" />
        <circle cx="80" cy="80" r="5" fill="#FFFFFF" />
      </svg>
    </div>
  );
}
