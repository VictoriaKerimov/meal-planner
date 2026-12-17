import { useStore } from '../store';
import { BackButton, C, Icon } from '../components/ui';
import { monthKey, monthLongName, today } from '../lib/dates';
import { money } from '../lib/recipes';

const TWO_DAYS = 2 * 86400000;

export default function WentBad() {
  const { wentBad, putBack } = useStore();
  const now = Date.now();
  const month = monthKey(today());
  const monthTotal = wentBad.filter((w) => monthKey(w.date) === month).reduce((s, w) => s + w.cost, 0);
  // Trashed foods stay here for 2 days, then they're gone for good (the money still counts).
  const visible = wentBad.filter((w) => now - w.trashedAt < TWO_DAYS).sort((a, b) => b.trashedAt - a.trashedAt);

  const goneIn = (t: number) => {
    const left = TWO_DAYS - (now - t);
    const days = Math.ceil(left / 86400000);
    return days >= 2 ? `deleted in ${days} days` : left > 86400000 / 2 ? 'deleted tomorrow' : 'deleted soon';
  };

  return (
    <main className="screen">
      <header className="head">
        <BackButton label="Back" />
        <h1 className="title-l grow">Went bad</h1>
        <span aria-hidden="true" className="circle" style={{ borderColor: C.lineStrong, color: C.muted }}>
          {Icon.trash(18)}
        </span>
      </header>

      <div style={{ background: C.redSoft, borderRadius: 20, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: C.redSoftInk }}>{monthLongName(month)} so far</p>
        <p style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 800, color: C.redSoftInk }}>{money(monthTotal)}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {visible.map((w) => (
          <div key={w.id} style={{ background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 18, padding: '10px 10px 10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flexGrow: 1 }}>
              <p style={{ fontSize: 16, fontWeight: 800 }}>{w.item.name}</p>
              <p style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>
                {w.cost ? money(w.cost) : 'no price'} · <span style={{ color: '#C42B38' }}>{goneIn(w.trashedAt)}</span>
              </p>
            </div>
            <button type="button" className="small-btn" onClick={() => putBack(w.id)}>
              Put back
            </button>
          </div>
        ))}
        {visible.length === 0 ? <p style={{ margin: '20px 0', textAlign: 'center', fontSize: 14, fontWeight: 600, color: C.muted }}>Nothing here</p> : null}
      </div>
    </main>
  );
}
