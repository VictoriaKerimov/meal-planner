import type { Nutrients } from '../store';

// USDA FoodData Central. DEMO_KEY works without signing up but is rate limited
// (about 30 searches an hour). A free personal key from https://fdc.nal.usda.gov/api-key-signup
// can be set as VITE_FDC_API_KEY when building.
const FDC_KEY = (import.meta.env.VITE_FDC_API_KEY as string | undefined) || 'DEMO_KEY';

export interface FoodHit {
  id: string;
  name: string;
  brand?: string;
  per100g: Nutrients;
  servingGrams?: number;
  /** Package size from the label, like "32 oz" (barcode lookups only). */
  packSize?: string;
  /** False when the package is known but nobody entered its Nutrition Facts, so the zeros mean "unknown". */
  hasFacts?: boolean;
  source: 'USDA' | 'LABEL';
}

const NUTRIENT_IDS: Record<keyof Nutrients, number[]> = {
  calories: [1008, 2047, 2048],
  protein: [1003],
  carbs: [1005],
  fat: [1004],
  fiber: [1079],
  sodium: [1093]
};

interface FdcNutrient {
  nutrientId: number;
  value: number;
}

interface FdcFood {
  fdcId: number;
  description: string;
  brandName?: string;
  brandOwner?: string;
  dataType: string;
  servingSize?: number;
  servingSizeUnit?: string;
  foodNutrients: FdcNutrient[];
}

function pick(list: FdcNutrient[], ids: number[]): number {
  for (const id of ids) {
    const n = list.find((x) => x.nutrientId === id);
    if (n && typeof n.value === 'number') return n.value;
  }
  return 0;
}

export async function searchUSDA(query: string): Promise<FoodHit[]> {
  const url = new URL('https://api.nal.usda.gov/fdc/v1/foods/search');
  url.searchParams.set('api_key', FDC_KEY);
  url.searchParams.set('query', query);
  url.searchParams.set('pageSize', '12');
  url.searchParams.set('dataType', 'Foundation,SR Legacy,Branded');
  const res = await fetch(url);
  if (res.status === 429) throw new Error('The nutrition database is busy. Try again in a bit.');
  if (!res.ok) throw new Error('Could not reach the nutrition database.');
  const data = (await res.json()) as { foods: FdcFood[] };
  return data.foods.map((f) => ({
    id: String(f.fdcId),
    name: f.description.charAt(0) + f.description.slice(1).toLowerCase(),
    brand: f.brandName || f.brandOwner,
    servingGrams: f.servingSize && /^(g|grm|ml|mlt)$/i.test(f.servingSizeUnit ?? '') ? f.servingSize : undefined,
    source: 'USDA' as const,
    per100g: {
      calories: pick(f.foodNutrients, NUTRIENT_IDS.calories),
      protein: pick(f.foodNutrients, NUTRIENT_IDS.protein),
      carbs: pick(f.foodNutrients, NUTRIENT_IDS.carbs),
      fat: pick(f.foodNutrients, NUTRIENT_IDS.fat),
      fiber: pick(f.foodNutrients, NUTRIENT_IDS.fiber),
      sodium: pick(f.foodNutrients, NUTRIENT_IDS.sodium)
    }
  }));
}

/** Look up a package's Nutrition Facts by barcode (Open Food Facts, free, no key). */
export async function lookupBarcode(code: string): Promise<FoodHit | null> {
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,nutriments,serving_quantity,quantity`);
  if (!res.ok) return null;
  const data = await res.json();
  if (data.status !== 1 || !data.product) return null;
  const p = data.product;
  const nm = p.nutriments ?? {};
  const num = (v: unknown) => (typeof v === 'number' ? v : Number(v) || 0);
  const kcal = nm['energy-kcal_100g'] ?? (nm['energy-kj_100g'] != null ? num(nm['energy-kj_100g']) / 4.184 : undefined);
  return {
    id: code,
    name: p.product_name || 'Scanned item',
    brand: p.brands,
    servingGrams: num(p.serving_quantity) || undefined,
    packSize: typeof p.quantity === 'string' && p.quantity.trim() ? p.quantity.trim() : undefined,
    hasFacts: kcal != null,
    source: 'LABEL',
    per100g: {
      calories: num(kcal),
      protein: num(nm.proteins_100g),
      carbs: num(nm.carbohydrates_100g),
      fat: num(nm.fat_100g),
      fiber: num(nm.fiber_100g),
      // Open Food Facts stores sodium in grams.
      sodium: num(nm.sodium_100g) * 1000
    }
  };
}
