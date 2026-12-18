import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import RecipeLibrary from '../components/RecipeLibrary';
import { uid, useStore, type Ingredient } from '../store';
import { BackButton, C } from '../components/ui';
import { MEAL_TYPES, METHODS, METHOD_INK, METHOD_STYLE, type MealType } from '../theme';
import { importFromUrl, parseIngredient, parseRecipeText, type Draft } from '../lib/importRecipe';
import { formatAmount } from '../lib/recipes';

type Mode = 'library' | 'link' | 'text';

const ingLine = (i: Omit<Ingredient, 'id'>) => (i.unit === 'each' && i.qty === 1 ? i.name : `${formatAmount(i)} ${i.name}`);

export default function ImportRecipe() {
  const nav = useNavigate();
  const addRecipe = useStore((s) => s.addRecipe);
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get('from') === 'library' ? 'library' : 'link');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [ingText, setIngText] = useState('');
  const [stepText, setStepText] = useState('');

  const show = (d: Draft) => {
    setDraft(d);
    setIngText(d.ingredients.map(ingLine).join('\n'));
    setStepText((d.steps ?? []).join('\n'));
  };

  const read = async () => {
    setError('');
    if (mode === 'text') {
      if (!text.trim()) return;
      show(parseRecipeText(text));
      return;
    }
    let u = url.trim();
    if (!u) return;
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    setBusy(true);
    try {
      show(await importFromUrl(u));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const pasteClipboard = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (mode === 'link') setUrl(t.trim());
      else setText(t);
    } catch {
      /* clipboard not allowed; she can long-press and paste */
    }
  };

  const set = (patch: Partial<Draft>) => draft && setDraft({ ...draft, ...patch });
  const toggleType = (t: MealType) => draft && set({ types: draft.types.includes(t) ? draft.types.filter((x) => x !== t) : MEAL_TYPES.filter((x) => x === t || draft.types.includes(x)) });
  const canSave = !!draft && draft.name.trim().length > 0 && draft.types.length > 0;

  const save = () => {
    if (!draft || !canSave) return;
    const ingredients = ingText
      .split('\n')
      .map(parseIngredient)
      .filter((x): x is Omit<Ingredient, 'id'> => !!x)
      .map((x) => ({ ...x, id: uid() }));
    const steps = stepText.split('\n').map((s) => s.trim()).filter(Boolean);
    const id = addRecipe({ ...draft, name: draft.name.trim(), ingredients, steps });
    nav(`/recipe/${id}`, { replace: true });
  };

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === m}
      onClick={() => {
        setMode(m);
        setError('');
      }}
      style={{ flex: 1, height: 38, border: 0, borderRadius: 19, background: mode === m ? C.primary : 'transparent', color: mode === m ? '#fff' : C.ink, fontSize: 14, fontWeight: 700 }}
    >
      {label}
    </button>
  );

  return (
    <main className="screen no-nav">
      <header className="head">
        <BackButton label="Back" />
        <h1 className="title-l grow">Import recipe</h1>
      </header>

      {!draft ? (
        <>
          <div style={{ display: 'flex', gap: 6, background: C.lilac, borderRadius: 22, padding: 4 }}>
            {tab('library', 'Library')}
            {tab('link', 'Paste a link')}
            {tab('text', 'Paste text')}
          </div>

          {mode === 'library' ? (
            <RecipeLibrary />
          ) : (
            <>
            {mode === 'link' ? (
              <label className="stack">
                Recipe link
                <input className="field" type="url" inputMode="url" autoCapitalize="off" autoCorrect="off" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && read()} placeholder="https://…" />
              </label>
            ) : (
              <label className="stack">
                Recipe
                <textarea className="field" value={text} onChange={(e) => setText(e.target.value)} placeholder={'Name\nIngredients\n1 cup …\nSteps\n…'} style={{ height: 260, padding: 14, lineHeight: 1.45, resize: 'vertical' }} />
              </label>
            )}

            <button type="button" className="link" style={{ alignSelf: 'flex-start', color: C.primaryDark }} onClick={pasteClipboard}>
              Paste from clipboard
            </button>

            {error ? <p style={{ fontSize: 13, fontWeight: 600, color: C.redSoftInk, background: C.redSoft, borderRadius: 12, padding: '8px 12px' }}>{error}</p> : null}

            <button type="button" className="big-btn" onClick={read} disabled={busy || (mode === 'link' ? !url.trim() : !text.trim())}>
              {busy ? <div className="spinner" style={{ borderColor: 'rgba(255,255,255,.4)', borderTopColor: '#fff' }} /> : null}
              {busy ? 'Reading…' : 'Read recipe'}
            </button>
            </>
          )}
        </>
      ) : (
        <>
          <label className="stack">
            Name
            <input className="field" value={draft.name} onChange={(e) => set({ name: e.target.value })} />
          </label>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--body)' }}>Type of meal</h2>
            <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
              {MEAL_TYPES.map((t) => {
                const on = draft.types.includes(t);
                return (
                  <button key={t} type="button" aria-pressed={on} onClick={() => toggleType(t)} className="chip" style={on ? { background: C.butter, color: C.butterInk, borderColor: 'transparent' } : undefined}>
                    {on ? '✓ ' : ''}
                    {t}
                  </button>
                );
              })}
            </div>
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--body)' }}>Cooking method</h2>
            <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
              {METHODS.map((m) => {
                const on = draft.method === m;
                return (
                  <button key={m} type="button" aria-pressed={on} onClick={() => set({ method: m })} className="chip" style={on ? { background: METHOD_STYLE[m].bg, color: METHOD_INK[m], borderColor: m === 'Microwave' ? C.lineStrong : 'transparent' } : undefined}>
                    {on ? '✓ ' : ''}
                    {m}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="row" style={{ justifyContent: 'space-between', background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 20, padding: '10px 10px 10px 16px' }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--body)' }}>Time to make</h2>
            <div className="row">
              <button type="button" aria-label="Less time" onClick={() => set({ mins: Math.max(0, draft.mins - 5) })} style={{ width: 34, height: 34, border: 0, borderRadius: 17, background: C.track, fontSize: 18, fontWeight: 700 }}>
                −
              </button>
              <span style={{ minWidth: 64, textAlign: 'center', fontWeight: 800 }}>{draft.mins} min</span>
              <button type="button" aria-label="More time" onClick={() => set({ mins: Math.min(60, draft.mins + 5) })} style={{ width: 34, height: 34, border: 0, borderRadius: 17, background: C.primary, color: '#fff', fontSize: 18, fontWeight: 700 }}>
                +
              </button>
            </div>
          </section>

          <label className="stack">
            Ingredients
            <textarea className="field" value={ingText} onChange={(e) => setIngText(e.target.value)} style={{ height: 180, padding: 14, lineHeight: 1.5, resize: 'vertical' }} />
          </label>

          <label className="stack">
            Steps
            <textarea className="field" value={stepText} onChange={(e) => setStepText(e.target.value)} style={{ height: 160, padding: 14, lineHeight: 1.45, resize: 'vertical' }} />
          </label>

          <button type="button" className="big-btn" onClick={save} disabled={!canSave}>
            Save recipe
          </button>
          {!canSave ? <p style={{ textAlign: 'center', fontSize: 13, color: C.muted, marginTop: -6 }}>Pick at least one type of meal</p> : null}
          <button type="button" className="link" style={{ alignSelf: 'center', color: C.muted }} onClick={() => setDraft(null)}>
            Start over
          </button>
        </>
      )}
    </main>
  );
}
