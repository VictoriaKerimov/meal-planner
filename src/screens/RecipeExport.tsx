import { useParams } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C, Icon, NutritionBars } from '../components/ui';
import { NUTRIENT_BARS } from '../theme';
import { formatAmount, recipeNutrition } from '../lib/recipes';

export default function RecipeExport() {
  const { id } = useParams();
  const recipe = useStore((s) => s.recipes.find((r) => r.id === id));
  if (!recipe) return <main className="screen">Recipe not found.</main>;
  const { totals, estimated } = recipeNutrition(recipe);

  const share = async () => {
    const text = [
      recipe.name,
      '1 serving',
      '',
      'Ingredients',
      ...recipe.ingredients.map((i) => `- ${i.name}: ${formatAmount(i)}`),
      '',
      'Nutrition (per serving, % daily value)',
      ...NUTRIENT_BARS.map((b) => `- ${b.label}: ${Math.round(totals[b.key])}${b.unit} (${Math.round((totals[b.key] / b.dv) * 100)}%)`)
    ].join('\n');
    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.name, text });
      } catch {
        /* user closed the share sheet */
      }
    } else {
      await navigator.clipboard?.writeText(text);
      alert('Copied to clipboard');
    }
  };

  return (
    <main className="screen no-nav print-bg" style={{ background: C.lilac, minHeight: '100dvh', gap: 16 }}>
      <header className="head no-print" style={{ gap: 8 }}>
        <BackButton label="Back to recipe" />
        <p style={{ flexGrow: 1, fontSize: 16, fontWeight: 700 }}>Export</p>
        <button type="button" onClick={() => window.print()} style={{ height: 44, padding: '0 16px', border: 0, borderRadius: 22, fontSize: 14, fontWeight: 700, background: '#fff' }}>
          Save PDF
        </button>
        <button type="button" onClick={share} className="pill-btn" style={{ padding: '0 16px', fontSize: 14 }}>
          {Icon.share(16)}Share
        </button>
      </header>

      <article className="print-card" style={{ background: '#fff', borderRadius: 20, padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 18, boxShadow: '0 10px 30px rgba(42,31,77,0.12)' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>{recipe.name}</h1>
          <p style={{ marginTop: 2, fontSize: 13, fontWeight: 500, color: C.muted }}>1 serving</p>
        </div>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, color: C.primaryDark }}>Ingredients</h2>
          {recipe.ingredients.map((i, idx) => (
            <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, paddingBottom: 8, borderBottom: idx < recipe.ingredients.length - 1 ? '1px solid #EEEAF8' : 0 }}>
              <span style={{ fontWeight: 700 }}>{i.name}</span>
              <span style={{ color: C.muted }}>{formatAmount(i)}</span>
            </div>
          ))}
        </section>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="between">
            <h2 style={{ fontSize: 15, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, color: C.primaryDark }}>Nutrition</h2>
            <p style={{ fontSize: 12, fontWeight: 700, color: C.muted }}>% daily value</p>
          </div>
          <NutritionBars totals={totals} />
        </section>
        <p style={{ fontSize: 11, fontWeight: 500, color: C.muted }}>Nutrition from package labels and USDA FoodData Central{estimated.length ? ', with estimates for some ingredients' : ''}.</p>
      </article>
    </main>
  );
}
