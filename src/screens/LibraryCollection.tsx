import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { uid, useStore, type Recipe } from '../store';
import { BackButton, C, Icon, Sheet, Toast } from '../components/ui';
import { METHOD_INK, METHOD_STYLE } from '../theme';
import { formatAmount } from '../lib/recipes';
import { COLLECTIONS } from '../data/collections';
import { fromLibrary, type LibRecipe } from '../data/library';
import { LIB_PHOTOS } from '../data/libraryImages';
import RecipeFilter, { useRecipeFilter } from '../components/RecipeFilter';
import { MethodIcon } from '../components/Thumb';
import FoodCard from '../components/FoodCard';

const norm = (s: string) => s.trim().toLowerCase();

/** One recipe library: browse, add one at a time, or add everything shown (after a confirm list). */
export default function LibraryCollection() {
  const { id } = useParams();
  const col = COLLECTIONS.find((c) => c.id === id) ?? COLLECTIONS[0];
  const { recipes, addRecipe } = useStore();
  const f = useRecipeFilter('library');
  const [open, setOpen] = useState<LibRecipe | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null); // keys picked in the confirm list
  const [toast, setToast] = useState('');

  const items = useMemo(() => col.recipes.map((l) => ({ l, asRecipe: { ...fromLibrary(l, () => ''), id: l.key } as Recipe })), [col]);
  const mine = new Set(recipes.map((r) => norm(r.name)));
  const shown = f.sorted(items.filter((x) => f.match(x.asRecipe)), (x) => x.asRecipe).map((x) => x.l);
  const notYet = shown.filter((l) => !mine.has(norm(l.name)));
  const filtered = shown.length !== col.recipes.length;

  const addOne = (l: LibRecipe) => {
    if (mine.has(norm(l.name))) return;
    addRecipe(fromLibrary(l, uid));
    setToast(`${l.name} added to My recipes`);
  };
  const addMany = (keys: string[]) => {
    const pick = col.recipes.filter((l) => keys.includes(l.key) && !mine.has(norm(l.name)));
    pick.forEach((l) => addRecipe(fromLibrary(l, uid)));
    setConfirm(null);
    setToast(`${pick.length} recipe${pick.length === 1 ? '' : 's'} added to My recipes`);
  };

  const chip = (text: string, bg: string, ink: string) => (
    <span style={{ background: bg, color: ink, borderRadius: 8, padding: '2px 7px', fontSize: 11, fontWeight: 700 }}>{text}</span>
  );

  return (
    <main className="screen no-nav" style={{ gap: 12 }}>
      <header className="head">
        <BackButton label="Back to libraries" />
        <div className="grow" style={{ lineHeight: 1.1 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: C.primary }}>{col.cuisine} · {col.recipes.length} recipes</p>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>{col.name}</h1>
        </div>
      </header>

      <RecipeFilter f={f} count={shown.length} />

      <div className="between" style={{ alignItems: 'center' }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>
          {shown.length} {filtered ? 'shown' : 'recipes'} · 1 serving each
        </p>
        <button type="button" disabled={notYet.length === 0} onClick={() => setConfirm(notYet.map((l) => l.key))} style={{ height: 38, padding: '0 16px', border: 0, borderRadius: 19, background: notYet.length ? C.primary : C.track, color: notYet.length ? '#fff' : C.muted, fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', flexShrink: 0 }}>
          {Icon.plus(16)}
          {notYet.length === 0 ? 'All added' : filtered ? `Add these ${notYet.length}` : `Add all ${notYet.length}`}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {shown.map((l) => {
          const have = mine.has(norm(l.name));
          return (
            <FoodCard
              key={l.key}
              photo={LIB_PHOTOS[l.key]}
              fallback={<MethodIcon method={l.method} />}
              onOpen={() => setOpen(l)}
              action={
                have ? (
                  <span aria-label={`${l.name} is in My recipes`} style={{ height: 34, padding: '0 10px', borderRadius: 17, background: C.lilac, color: C.primaryDark, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                    ✓
                  </span>
                ) : (
                  <button type="button" aria-label={`Add ${l.name} to My recipes`} onClick={() => addOne(l)} style={{ width: 36, height: 36, border: 0, borderRadius: 18, background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    {Icon.plus(18)}
                  </button>
                )
              }
            >
              <span style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.15 }}>{l.name}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.skyInk }}>{l.types.join(', ')}</span>
              <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                {chip(l.method, METHOD_STYLE[l.method].bg, METHOD_INK[l.method])}
                <span style={{ fontSize: 12, fontWeight: 700 }}>{l.mins} min</span>
              </span>
            </FoodCard>
          );
        })}
        {shown.length === 0 ? <p style={{ textAlign: 'center', color: C.muted, fontWeight: 600, marginTop: 10 }}>No matches</p> : null}
        <p style={{ textAlign: 'center', fontSize: 11, fontWeight: 500, color: C.muted, marginTop: 6 }}>Photos from Wikipedia / Wikimedia Commons</p>
      </div>

      {/* One recipe's details */}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.name}>
        {open ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '64vh', overflowY: 'auto' }}>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {open.types.map((t) => (
                <span key={t}>{chip(t, C.sky, C.skyInk)}</span>
              ))}
              {chip(open.method === 'Chopping' ? 'Chopping board' : open.method, METHOD_STYLE[open.method].tint, C.ink)}
              {chip(`${open.mins} min`, C.track, C.ink)}
            </div>
            <div>
              <p className="label muted" style={{ marginBottom: 6 }}>Ingredients · 1 serving</p>
              {open.ing.map((i) => (
                <div key={i.name} className="between" style={{ padding: '6px 0', borderBottom: `1px solid ${C.line}`, fontSize: 15, gap: 10 }}>
                  <span style={{ fontWeight: 700 }}>{i.name}</span>
                  <span style={{ fontWeight: 600, color: C.muted, whiteSpace: 'nowrap' }}>{formatAmount(i)}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="label muted" style={{ marginBottom: 6 }}>Steps</p>
              <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {open.steps.map((s, i) => (
                  <li key={i} style={{ display: 'flex', gap: 10, fontSize: 15, lineHeight: 1.35 }}>
                    <span style={{ flexShrink: 0, width: 24, height: 24, borderRadius: 12, background: C.lilac, color: C.primaryDark, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
            {mine.has(norm(open.name)) ? (
              <p style={{ textAlign: 'center', fontWeight: 700, color: C.muted }}>Already in My recipes ✓</p>
            ) : (
              <button type="button" className="big-btn" onClick={() => { addOne(open); setOpen(null); }}>
                Add to My recipes
              </button>
            )}
          </div>
        ) : null}
      </Sheet>

      {/* Confirm before adding many: everything starts checked, uncheck what you don't want */}
      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title={`Add ${confirm?.length ?? 0} recipes?`}>
        {confirm ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="between" style={{ alignItems: 'center' }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>Uncheck any you don't want</p>
              <button type="button" onClick={() => setConfirm(confirm.length === notYet.length ? [] : notYet.map((l) => l.key))} style={{ border: 0, background: 'transparent', color: C.primaryDark, fontSize: 13, fontWeight: 700, padding: 0 }}>
                {confirm.length === notYet.length ? 'Uncheck all' : 'Check all'}
              </button>
            </div>
            <div style={{ maxHeight: '48vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2, margin: '0 -4px', padding: '0 4px' }}>
              {notYet.map((l) => {
                const on = confirm.includes(l.key);
                return (
                  <button key={l.key} type="button" role="checkbox" aria-checked={on} onClick={() => setConfirm(on ? confirm.filter((k) => k !== l.key) : [...confirm, l.key])} style={{ border: 0, background: 'transparent', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 2px', borderBottom: `1px solid ${C.line}`, textAlign: 'left' }}>
                    <span style={{ width: 24, height: 24, flexShrink: 0, borderRadius: 7, border: `2px solid ${on ? C.primary : C.lineStrong}`, background: on ? C.primary : '#fff', color: '#fff', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{on ? '✓' : ''}</span>
                    <span style={{ flexGrow: 1, fontSize: 15, fontWeight: 700, color: on ? C.ink : C.muted }}>{l.name}</span>
                    <span style={{ width: 10, height: 10, borderRadius: 5, background: METHOD_STYLE[l.method].edge }} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <button type="button" className="big-btn" disabled={confirm.length === 0} onClick={() => addMany(confirm)}>
              Add {confirm.length} recipe{confirm.length === 1 ? '' : 's'}
            </button>
          </div>
        ) : null}
      </Sheet>

      {toast ? <Toast text={toast} onDone={() => setToast('')} /> : null}
    </main>
  );
}
