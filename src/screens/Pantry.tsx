import { useCallback, useMemo, useRef, useState, type DragEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore, type PantryItem } from '../store';
import { C, Icon, Toast } from '../components/ui';
import PantryItemSheet from '../components/PantryItemSheet';
import { METHOD_STYLE } from '../theme';
import { leftLabel, today } from '../lib/dates';
import { sameFood, type Location } from '../lib/food';
import { colorMap, isUrgent, sortPantry, stackPantry, tileDetail } from '../lib/pantryView';
import { AISLES, aisleFor } from '../lib/food';

type Filter = 'All' | Location;

export default function Pantry() {
  const nav = useNavigate();
  const { pantry, recipes, loseIt, undoLose } = useStore();
  const [filter, setFilter] = useState<Filter>('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [hover, setHover] = useState(false);
  const [toast, setToast] = useState<PantryItem | null>(null);
  const [editing, setEditing] = useState<PantryItem | null | 'new'>(null);
  const dragging = useRef<string | null>(null);
  const now = today();

  const sorted = useMemo(() => sortPantry(pantry), [pantry]);
  // Matching items (same name, same spot) stack into one tile with a count.
  const stacks = useMemo(() => stackPantry(sorted), [sorted]);
  const counts = useMemo(() => new Map(stacks.map((s) => [s.item.id, s.count])), [stacks]);
  const inFilter = stacks.map((s) => s.item).filter((p) => filter === 'All' || p.location === filter);
  const urgent = inFilter.filter((p) => isUrgent(p, now));
  // Tiles grouped by store section (Produce, Meat & fish, ...), soonest first inside each.
  const sections = AISLES.map((a) => ({ aisle: a, items: inFilter.filter((p) => !isUrgent(p, now) && aisleFor(p.name) === a) })).filter((g) => g.items.length);
  const colors = useMemo(() => colorMap([...urgent, ...sections.flatMap((g) => g.items)]), [urgent, sections]);
  const times = (id: string) => ((counts.get(id) ?? 1) > 1 ? ` ×${counts.get(id)}` : '');
  const firstUrgent = urgent[0]?.id ?? null;
  const expanded = openId ?? firstUrgent;

  const lose = (id: string | null) => {
    if (!id) return;
    const item = pantry.find((p) => p.id === id);
    if (!item) return;
    loseIt(id);
    setPicked(null);
    setHover(false);
    setToast(item);
  };

  const clearToast = useCallback(() => setToast(null), []);

  const onTrash = () => {
    if (picked) lose(picked);
    else nav('/went-bad');
  };

  const dropProps = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      if (!hover) setHover(true);
    },
    onDragLeave: () => setHover(false),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      lose(dragging.current);
      dragging.current = null;
    }
  };
  const dragStart = (id: string) => (e: DragEvent) => {
    dragging.current = id;
    try {
      e.dataTransfer.setData('text/plain', id);
    } catch {
      /* some browsers block this; the ref still works */
    }
  };

  const active = !!picked || hover;
  const trashLabel = picked ? `Lose ${pantry.find((p) => p.id === picked)?.name}` : 'Trash: see what went bad';
  const pickedItem = pantry.find((p) => p.id === picked) ?? null;

  return (
    <main className="screen">
      <header className="head">
        <h1 className="title-xl grow" style={{ whiteSpace: 'nowrap' }}>
          My pantry
        </h1>
        <button type="button" className="circle" aria-label="Add an item" onClick={() => setEditing('new')} style={{ background: C.lilac, borderColor: 'transparent', color: C.primaryDark }}>
          {Icon.plus()}
        </button>
      </header>

      <div className="row" style={{ overflowX: 'auto' }}>
        {(['All', 'Fridge', 'Freezer', 'Shelf'] as Filter[]).map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)} style={{ height: 40, ...(filter === f ? { background: C.primary, color: '#fff', borderColor: C.primary } : { background: 'transparent' }) }}>
            {f}
          </button>
        ))}
      </div>

      <div className="row" style={{ justifyContent: 'space-between', minHeight: 44 }}>
        <p style={{ fontSize: 14, fontWeight: 700 }}>
          {pantry.length} item{pantry.length === 1 ? '' : 's'}
        </p>
        {urgent.length === 0 ? (
          <button type="button" className="circle" aria-label={trashLabel} onClick={onTrash} {...dropProps} style={{ color: C.muted, borderColor: C.lineStrong, background: active ? C.track : '#fff' }}>
            {Icon.trash()}
          </button>
        ) : null}
      </div>

      {urgent.length ? (
        <section aria-label="Use it or lose it" style={{ position: 'relative', background: C.redMedium, color: C.redMediumInk, borderRadius: 26, padding: 14, display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
          <p style={{ margin: '4px 4px 6px', fontSize: 13, fontWeight: 800, letterSpacing: 0.3 }}>USE IT OR LOSE IT</p>
          <button
            type="button"
            aria-label={trashLabel}
            onClick={onTrash}
            {...dropProps}
            style={{ position: 'absolute', top: -12, right: -8, width: 58, height: 58, borderRadius: 29, border: `4px solid ${C.bg}`, background: C.redStrong, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(214,56,69,0.45)', transform: `scale(${active ? 1.15 : 1})`, transition: 'transform .15s', padding: 0 }}
          >
            {Icon.trash(26)}
          </button>
          {urgent.map((f) => {
            const on = expanded === f.id;
            const uses = recipes.filter((r) => r.ingredients.some((i) => sameFood(i.name, f.name)));
            return (
              <div key={f.id} draggable onDragStart={dragStart(f.id)} style={{ background: '#fff', color: C.ink, borderRadius: 16, overflow: 'hidden', boxShadow: picked === f.id ? `0 0 0 3px ${C.redStrong}` : 'none' }}>
                <button type="button" onClick={() => setOpenId(on ? '' : f.id)} aria-expanded={on} style={{ width: '100%', border: 0, background: 'transparent', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left' }}>
                  <span style={{ flexGrow: 1, fontSize: 16, fontWeight: 800 }}>{f.name}{times(f.id)}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#C42B38' }}>{leftLabel(f.expires, now)}</span>
                  {Icon.chevronDown(18, on ? 180 : 0)}
                </button>
                {on ? (
                  <div style={{ padding: '0 10px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {uses.map((r) => (
                      <Link key={r.id} to={`/recipe/${r.id}`} style={{ background: METHOD_STYLE[r.method].bg, border: `1.5px solid ${r.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 12, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, fontWeight: 700 }}>
                        {r.name}
                        <span style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>{r.method}</span>
                      </Link>
                    ))}
                    {uses.length === 0 ? <p style={{ margin: '2px 4px', fontSize: 13, fontWeight: 500, color: C.muted }}>None of your recipes use this yet</p> : null}
                    <div className="row" style={{ justifyContent: 'flex-end' }}>
                      <button type="button" className="small-btn" onClick={() => setEditing(f)}>
                        Edit
                      </button>
                      <button type="button" className="small-btn" onClick={() => lose(f.id)} style={{ borderColor: C.redSoft, color: '#C42B38', display: 'flex', alignItems: 'center', gap: 6 }}>
                        {Icon.trash(15)}Lose it
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </section>
      ) : null}

      {pantry.length === 0 ? (
        <Link to="/scan" className="empty" style={{ display: 'block' }}>
          Scan a receipt to stock your pantry
        </Link>
      ) : null}

      {sections.map((g) => (
        <div key={g.aisle} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.6, textTransform: 'uppercase', color: C.muted }}>{g.aisle}</p>
          <div className="grid2">
            {g.items.map((t) => {
          const c = colors.get(t.id)!;
          const on = picked === t.id;
          return (
            <button
              key={t.id}
              type="button"
              draggable
              onDragStart={dragStart(t.id)}
              onClick={() => setPicked(on ? null : t.id)}
              aria-pressed={on}
              aria-label={`${t.name}${times(t.id)}, ${tileDetail(t, now)}${on ? ', selected' : ''}`}
              style={{ background: c.bg, border: `1.5px solid ${c.key === 'white' ? C.lineStrong : 'transparent'}`, boxShadow: on ? `0 0 0 3px ${C.redStrong}` : 'none', borderRadius: 22, padding: 14, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, textAlign: 'left' }}
            >
              <span style={{ fontFamily: 'var(--display)', fontSize: 18, fontWeight: 800, lineHeight: 1.15 }}>
                {t.name}
                {times(t.id) ? <span style={{ marginLeft: 6, fontSize: 14, background: c.key === 'white' ? C.lilac : 'rgba(255,255,255,0.75)', borderRadius: 10, padding: '1px 7px', verticalAlign: 'middle' }}>{times(t.id).trim()}</span> : null}
              </span>
              <span style={{ fontSize: 13, fontWeight: 700 }}>{tileDetail(t, now)}</span>
            </button>
          );
        })}
      </div>
        </div>
      ))}

      {pickedItem && !toast ? (
        <div className="toast" style={{ background: '#fff', color: C.ink, border: `1.5px solid ${C.line}` }}>
          <span style={{ flexGrow: 1 }}>{pickedItem.name}</span>
          <button type="button" onClick={() => setEditing(pickedItem)} style={{ background: C.lilac, color: C.primaryDark }}>
            Edit
          </button>
          <button type="button" onClick={() => lose(pickedItem.id)} style={{ background: C.redStrong, color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
            {Icon.trash(15)}Lose it
          </button>
        </div>
      ) : null}

      {toast ? (
        <Toast
          text={`${toast.name} added to Went bad`}
          onUndo={() => {
            undoLose(toast.id);
            setToast(null);
          }}
          onDone={clearToast}
        />
      ) : null}

      <PantryItemSheet
        open={editing !== null}
        item={editing === 'new' ? null : editing}
        onClose={() => {
          setEditing(null);
          setPicked(null);
        }}
      />
    </main>
  );
}
