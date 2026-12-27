import { useEffect, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { C, METHOD_STYLE, NUTRIENT_BARS, type Method } from '../theme';
import type { Nutrients } from '../store';

const svg = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const Icon = {
  back: (s = 20) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.2}><path d="M15 6l-6 6 6 6" /></svg>
  ),
  chevronRight: (s = 20) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.2}><path d="M9 6l6 6-6 6" /></svg>
  ),
  chevronDown: (s = 18, rotate = 0) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.4} style={{ transform: `rotate(${rotate}deg)`, transition: 'transform .15s' }}><path d="M6 9l6 6 6-6" /></svg>
  ),
  close: (s = 20) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.2}><path d="M6 6l12 12M18 6L6 18" /></svg>
  ),
  cart: (s = 24) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><path d="M4 5h2l2 11h10l2-8H7" /><circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></svg>
  ),
  home: (s = 22) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
  ),
  pantry: (s = 22) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><path d="M4 9h16l-1.5 10.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5z" /><path d="M8 9l4-5 4 5" /></svg>
  ),
  camera: (s = 24) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
  ),
  calendar: (s = 22) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>
  ),
  chart: (s = 22) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><path d="M5 20V10M12 20V4M19 20v-7" /></svg>
  ),
  trash: (s = 20) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.2}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
  ),
  pencil: (s = 20) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
  ),
  share: (s = 18) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.2}><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
  ),
  filter: (s = 16) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.2}><path d="M4 6h16M7 12h10M10 18h4" /></svg>
  ),
  barcode: (s = 18) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><path d="M4 6v12M7 6v12M11 6v12M14 6v12M17 6v12M20 6v12" /></svg>
  ),
  flag: (s = 13, color = '#000') => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" style={{ color }}><path d="M5 22V3h13l-3 4.5 3 4.5H7" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /></svg>
  ),
  book: (s = 22) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2}><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h11" /><path d="M9 8h6" /></svg>
  ),
  check: (s = 16) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  ),
  plus: (s = 20) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.4}><path d="M12 5v14M5 12h14" /></svg>
  ),
  search: (s = 18) => (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" {...svg} strokeWidth={2.2}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></svg>
  )
};

export function BackButton({ to, label = 'Back' }: { to?: string; label?: string }) {
  const nav = useNavigate();
  return (
    <button type="button" className="circle" aria-label={label} onClick={() => (to ? nav(to) : nav(-1))}>
      {Icon.back()}
    </button>
  );
}

export function BottomNav() {
  const item = (to: string, label: string, icon: ReactNode, end = false) => (
    <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
      {icon}
      {label}
    </NavLink>
  );
  return (
    <nav className="nav no-print" aria-label="Main">
      {item('/', 'Home', Icon.home(), true)}
      {item('/pantry', 'Pantry', Icon.pantry())}
      <NavLink to="/scan" aria-label="Scan receipt" >
        <span className="scan-dot">{Icon.camera(20)}</span>
        Scan
      </NavLink>
      {item('/recipes', 'My recipes', Icon.book())}
      {item('/money', 'Money', Icon.chart())}
    </nav>
  );
}

export function Sheet({ open, onClose, title, children, tall }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; tall?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-wrap">
      <button type="button" className="scrim" aria-label="Close" onClick={onClose} />
      {/* tall: keeps its full height while you search, so results stay up top, above the keyboard */}
      <div className="sheet" role="dialog" aria-label={title} style={tall ? { height: '88dvh' } : undefined}>
        <div className="grab" />
        {title ? <h2 style={{ fontSize: 22, fontWeight: 700 }}>{title}</h2> : null}
        {children}
      </div>
    </div>
  );
}

export function Toast({ text, onUndo, onDone }: { text: string; onUndo?: () => void; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 5000);
    return () => clearTimeout(t);
  }, [text, onDone]);
  return (
    <div className="toast" role="status">
      <span style={{ flexGrow: 1 }}>{text}</span>
      {onUndo ? (
        <button type="button" onClick={onUndo}>
          Undo
        </button>
      ) : null}
    </div>
  );
}

export function MethodTag({ method }: { method: Method }) {
  return <>{METHOD_STYLE[method].label}</>;
}

export function NutritionBars({ totals }: { totals: Nutrients }) {
  return (
    <>
      {NUTRIENT_BARS.map((b) => {
        const v = totals[b.key];
        const pct = Math.round((v / b.dv) * 100);
        return (
          <div key={b.key}>
            <div className="between" style={{ fontSize: 14, fontWeight: 700 }}>
              <span>{b.label}</span>
              <span>
                {Math.round(v)}
                {b.unit} <span className="muted" style={{ fontWeight: 500 }}>· {pct}%</span>
              </span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${Math.min(100, pct)}%`, background: b.color }} />
            </div>
          </div>
        );
      })}
    </>
  );
}

/** Toggle chip used for multi-select options. */
export function OptionChip({ on, onClick, bg, ink, children, label }: { on: boolean; onClick: () => void; bg: string; ink: string; children: ReactNode; label?: string }) {
  return (
    <button type="button" aria-pressed={on} aria-label={label} onClick={onClick} className="chip" style={on ? { background: bg, color: ink, borderColor: 'transparent' } : undefined}>
      {on ? '✓ ' : ''}
      {children}
    </button>
  );
}

export const softShadow = '0 10px 24px rgba(42,31,77,0.10)';
export { C };
