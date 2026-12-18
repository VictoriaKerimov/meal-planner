import { useMemo, useState } from 'react';
import { uid, useStore, type Recipe } from '../store';
import { C, Icon, Sheet, Toast } from './ui';
import { METHOD_STYLE } from '../theme';
import { formatAmount } from '../lib/recipes';
import { LIBRARY, fromLibrary, type LibRecipe } from '../data/library';
import RecipeFilter, { useRecipeFilter } from './RecipeFilter';

const norm = (s: string) => s.trim().toLowerCase();

/** Browse the built-in recipe library and copy recipes into My recipes. */
export default function RecipeLibrary() {
  const { recipes, addRecipe } = useStore();
  const f = useRecipeFilter();
  const [open, setOpen] = useState<LibRecipe | null>(null);
  const [toast, setToast] = useState('');

  // Library entries shaped like recipes so the shared filter + search work on them.
  const items = useMemo(() => LIBRARY.map((l) => ({ l, asRecipe: { ...fromLibrary(l, () => ''), id: l.key } as Recipe })), []);
  const mine = new Set(recipes.map((r) => norm(r.name)));
  const shown = items.filter((x) => f.match(x.asRecipe) || (norm(f.q) === 'dessert' && x.l.dessert && f.match({ ...x.asRecipe, name: 'dessert' })));

  const add = (l: LibRecipe) => {
    if (mine.has(norm(l.name))) return;
    addRecipe(fromLibrary(l, uid));
    setToast(`${l.name} added to My recipes`);
  };

  const pill = (text: string, bg: string, ink: string) => (
    <span style={{ background: bg, color: ink, borderRadius: 8, padding: '1px 7px', fontSize: 11, fontWeight: 800 }}>{text}</span>
  );

  return (
    <>
      <RecipeFilter f={f} count={shown.length} />
      <p style={{ fontSize: 13, fontWeight: 600, color: C.muted, marginTop: -4 }}>{shown.length} recipes · each makes 1 serving</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {shown.map(({ l }) => {
          const st = METHOD_STYLE[l.method];
          const have = mine.has(norm(l.name));
          return (
            <div key={l.key} style={{ background: st.bg, border: `1.5px solid ${l.method === 'Microwave' ? C.lineStrong : 'transparent'}`, borderRadius: 18, padding: '8px 8px 8px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <button type="button" onClick={() => setOpen(l)} style={{ flexGrow: 1, minWidth: 0, border: 0, background: 'transparent', padding: '2px 0', textAlign: 'left' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: C.ink }}>{l.name}</span>
                  {l.dessert ? pill('Dessert', C.pink, C.pinkInk) : null}
                </span>
                <span style={{ display: 'block', fontSize: 12, fontWeight: 500, color: C.muted }}>
                  {l.dessert ? null : <span style={{ color: C.skyInk, fontWeight: 700 }}>{l.types.join(', ')} · </span>}
                  {l.method} · <span style={{ fontWeight: 700, color: C.ink }}>{l.mins} min</span>
                </span>
              </button>
              {have ? (
                <span aria-label={`${l.name} is in My recipes`} style={{ flexShrink: 0, height: 34, padding: '0 10px', borderRadius: 17, background: 'rgba(255,255,255,0.7)', color: C.muted, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                  Added ✓
                </span>
              ) : (
                <button type="button" aria-label={`Add ${l.name} to My recipes`} onClick={() => add(l)} style={{ flexShrink: 0, width: 34, height: 34, border: 0, borderRadius: 17, background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                  {Icon.plus(18)}
                </button>
              )}
            </div>
          );
        })}
        {shown.length === 0 ? <p style={{ textAlign: 'center', color: C.muted, fontWeight: 600, marginTop: 10 }}>No matches</p> : null}
      </div>

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.name}>
        {open ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '64vh', overflowY: 'auto' }}>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {open.dessert ? pill('Dessert', C.pink, C.pinkInk) : open.types.map((t) => <span key={t}>{pill(t, C.sky, C.skyInk)}</span>)}
              {pill(open.method === 'Chopping' ? 'Chopping board' : open.method, METHOD_STYLE[open.method].tint, C.ink)}
              {pill(`${open.mins} min`, C.track, C.ink)}
            </div>
            <div>
              <p className="label muted" style={{ marginBottom: 6 }}>INGREDIENTS · 1 SERVING</p>
              {open.ing.map((i) => (
                <div key={i.name} className="between" style={{ padding: '6px 0', borderBottom: `1px solid ${C.line}`, fontSize: 15, gap: 10 }}>
                  <span style={{ fontWeight: 700 }}>{i.name}</span>
                  <span style={{ fontWeight: 600, color: C.muted, whiteSpace: 'nowrap' }}>{formatAmount(i)}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="label muted" style={{ marginBottom: 6 }}>STEPS</p>
              <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {open.steps.map((s, i) => (
                  <li key={i} style={{ display: 'flex', gap: 10, fontSize: 15, lineHeight: 1.35 }}>
                    <span style={{ flexShrink: 0, width: 24, height: 24, borderRadius: 12, background: C.lilac, color: C.primaryDark, fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
            {mine.has(norm(open.name)) ? (
              <p style={{ textAlign: 'center', fontWeight: 700, color: C.muted }}>Already in My recipes ✓</p>
            ) : (
              <button type="button" className="big-btn" onClick={() => { add(open); setOpen(null); }}>
                Add to My recipes
              </button>
            )}
          </div>
        ) : null}
      </Sheet>

      {toast ? <Toast text={toast} onDone={() => setToast('')} /> : null}
    </>
  );
}
