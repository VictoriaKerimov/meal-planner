import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MealType, Method } from './theme';
import { MEAL_TYPES } from './theme';
import type { Category, Location } from './lib/food';
import { guessCategory, guessLocation, guessShelfDays, isHousehold, isLongLasting, looksPrepared, PREPARED_DAYS, shoppingName } from './lib/food';
import { relabelOldLine } from './lib/packs';
import { addDays, today } from './lib/dates';

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export interface Nutrients {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
}

export type Unit = 'g' | 'oz' | 'ml' | 'cup' | 'tbsp' | 'tsp' | 'serving' | 'each';

export interface Ingredient {
  id: string;
  name: string;
  qty: number;
  unit: Unit;
  grams?: number; // weight used for nutrition math
  cost?: number; // cost of this amount, for cost per serving
  source?: 'USDA' | 'LABEL';
  per100g?: Nutrients;
}

export interface Recipe {
  id: string;
  name: string;
  types: MealType[];
  method: Method;
  mins: number;
  ingredients: Ingredient[];
  steps?: string[];
}

export type SortKey = 'az' | 'cal' | 'protein' | 'time' | 'cost' | 'recent';
export interface ListFilter {
  types: MealType[];
  methods: Method[];
  sort: SortKey;
}

export interface PantryItem {
  id: string;
  name: string;
  qty: string;
  location: Location;
  expires: string | null;
  price: number | null;
  addedOn: string;
  /** Already cooked or made (leftovers, meal prep). */
  prepared?: boolean;
  /** Nutrition from the package's barcode or a USDA search. Missing when nobody looked it up. */
  food?: PantryNutrition;
}

export interface PantryNutrition {
  per100g: Nutrients;
  servingGrams?: number;
  source: 'USDA' | 'LABEL';
}

export interface WasteEntry {
  id: string;
  item: PantryItem;
  cost: number;
  trashedAt: number; // ms timestamp
  date: string; // day it went bad, for monthly totals
}

export interface ReceiptLine {
  name: string;
  price: number;
  category: Category;
}

export interface Receipt {
  id: string;
  store: string;
  date: string;
  total: number;
  items: ReceiptLine[];
}

export interface ShopItem {
  id: string;
  name: string;
  checked: boolean;
  forMeals: boolean;
}

export type SlotKey = `${number}-${number}`; // dayIndex-slotIndex

export interface DraftPlan {
  start: string;
  days: number;
  counts: Record<string, number>;
  placed: Record<string, string[]>;
  prep: number[];
}

export interface DayMeals {
  // index = MEAL_TYPES index
  [slot: number]: string[];
}

export interface Profile {
  name: string;
  photo: string | null;
}

interface State {
  profile: Profile;
  pantry: PantryItem[];
  wentBad: WasteEntry[];
  receipts: Receipt[];
  recipes: Recipe[];
  shop: ShopItem[];
  nextTrip: string | null;
  budget: number | null; // per week
  draft: DraftPlan | null;
  calendar: Record<string, DayMeals>; // date -> meals
  prepDates: string[];
  prepPicks: Record<string, string[]>; // prep date -> meal keys 'date|slot|idx' chosen to prep
  prepDone: Record<string, string[]>; // prep date -> recipe ids checked off
  listFilters: Record<string, ListFilter>; // per recipe list: filters + sort, kept until she clears them

  setProfile: (p: Partial<Profile>) => void;

  addPantry: (items: Omit<PantryItem, 'id'>[]) => void;
  updatePantry: (id: string, patch: Partial<PantryItem>) => void;
  loseIt: (id: string) => void;
  putBack: (wasteId: string) => void;
  undoLose: (itemId: string) => void;

  addRecipe: (r: Omit<Recipe, 'id'>) => string;
  setListFilter: (key: string, patch: Partial<ListFilter>) => void;
  updateRecipe: (id: string, r: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;

  addShop: (name: string, forMeals?: boolean) => void;
  toggleShop: (id: string) => void;
  removeShop: (id: string) => void;
  /** Finished shopping: clear the list and move the next trip out. Returns what was cleared, for Undo. */
  doneShopping: () => { shop: ShopItem[]; nextTrip: string | null };
  restoreShop: (saved: { shop: ShopItem[]; nextTrip: string | null }) => void;
  renameShop: (id: string, name: string) => void;
  setNextTrip: (d: string) => void;

  setBudget: (n: number | null) => void;

  saveReceipt: (r: Omit<Receipt, 'id'>, toPantry: { name: string; price: number }[]) => void;

  setDraft: (d: DraftPlan | null) => void;
  commitDraft: (mealItems: string[]) => void;

  addMealToDay: (date: string, slot: number, recipeId: string) => void;
  removeMealFromDay: (date: string, slot: number, index: number) => void;

  setPrepPicks: (prepDate: string, keys: string[]) => void;
  togglePrepDone: (prepDate: string, recipeId: string) => void;
}

/** A fresh pantry item built from a bought food name. */
export function pantryFromName(name: string, price: number | null, bought = today(), prepared = looksPrepared(name)): Omit<PantryItem, 'id'> {
  if (prepared) return { name, qty: '', location: 'Fridge', expires: addDays(bought, PREPARED_DAYS), price, addedOn: bought, prepared: true };
  return {
    name,
    qty: '',
    location: guessLocation(name),
    expires: isLongLasting(name) ? null : addDays(bought, guessShelfDays(name)),
    price,
    addedOn: bought
  };
}

const OLD_STARTERS = new Set(['Yogurt berry bowl', 'Overnight oats', 'Chicken & rice bowl', 'Chicken Caesar wrap', 'Crunchy spinach salad', 'Crispy chickpea bowl', 'Rice & beans', 'Apple & peanut butter', 'Egg fried rice']);

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      profile: { name: '', photo: null },
      pantry: [],
      wentBad: [],
      receipts: [],
      recipes: [],
      shop: [],
      nextTrip: null,
      budget: null,
      draft: null,
      calendar: {},
      prepDates: [],
      prepPicks: {},
      prepDone: {},
      listFilters: {},

      setProfile: (p) => set({ profile: { ...get().profile, ...p } }),

      addPantry: (items) => set({ pantry: [...get().pantry, ...items.map((i) => ({ ...i, id: uid() }))] }),
      updatePantry: (id, patch) => set({ pantry: get().pantry.map((p) => (p.id === id ? { ...p, ...patch } : p)) }),
      loseIt: (id) => {
        const item = get().pantry.find((p) => p.id === id);
        if (!item) return;
        set({
          pantry: get().pantry.filter((p) => p.id !== id),
          wentBad: [...get().wentBad, { id: uid(), item, cost: item.price ?? 0, trashedAt: Date.now(), date: today() }]
        });
      },
      putBack: (wasteId) => {
        const w = get().wentBad.find((x) => x.id === wasteId);
        if (!w) return;
        set({ wentBad: get().wentBad.filter((x) => x.id !== wasteId), pantry: [...get().pantry, w.item] });
      },
      undoLose: (itemId) => {
        const w = [...get().wentBad].reverse().find((x) => x.item.id === itemId);
        if (w) get().putBack(w.id);
      },

      addRecipe: (r) => {
        const id = uid();
        set({ recipes: [...get().recipes, { ...r, id }] });
        return id;
      },
      setListFilter: (key, patch) => {
        const cur = get().listFilters[key] ?? { types: [], methods: [], sort: 'az' };
        set({ listFilters: { ...get().listFilters, [key]: { ...cur, ...patch } } });
      },
      updateRecipe: (id, r) => set({ recipes: get().recipes.map((x) => (x.id === id ? { ...x, ...r } : x)) }),
      deleteRecipe: (id) => set({ recipes: get().recipes.filter((x) => x.id !== id) }),

      addShop: (name, forMeals = false) => {
        const n = name.trim();
        if (!n) return;
        set({ shop: [...get().shop, { id: uid(), name: n, checked: false, forMeals }] });
      },
      toggleShop: (id) => set({ shop: get().shop.map((s) => (s.id === id ? { ...s, checked: !s.checked } : s)) }),
      removeShop: (id) => set({ shop: get().shop.filter((s) => s.id !== id) }),
      doneShopping: () => {
        const saved = { shop: get().shop, nextTrip: get().nextTrip };
        const draft = get().draft;
        set({ shop: [], nextTrip: addDays(today(), draft ? draft.days : 7) });
        return saved;
      },
      restoreShop: (saved) => set({ shop: saved.shop, nextTrip: saved.nextTrip }),
      renameShop: (id, name) => set({ shop: get().shop.map((s) => (s.id === id ? { ...s, name } : s)) }),
      setNextTrip: (d) => set({ nextTrip: d }),

      setBudget: (n) => set({ budget: n }),

      saveReceipt: (r, toPantry) => {
        const receipt: Receipt = { ...r, id: uid() };
        const fresh = toPantry.filter((i) => !isHousehold(i.name)).map((i) => ({ ...pantryFromName(i.name, i.price, r.date), id: uid() }));
        // The shopping list clears after every shop. The next trip moves out by the
        // length of the plan that started this trip, or a week if there is none.
        const draft = get().draft;
        const tripLen = draft ? draft.days : 7;
        set({
          receipts: [...get().receipts, receipt],
          pantry: [...get().pantry, ...fresh],
          shop: [],
          nextTrip: addDays(r.date, tripLen)
        });
      },

      setDraft: (d) => set({ draft: d }),
      commitDraft: (mealItems) => {
        const d = get().draft;
        if (!d) return;
        const calendar = { ...get().calendar };
        for (let i = 0; i < d.days; i++) {
          const date = addDays(d.start, i);
          const day: DayMeals = {};
          MEAL_TYPES.forEach((_, si) => {
            const ids = d.placed[`${i}-${si}`];
            if (ids?.length) day[si] = [...ids];
          });
          calendar[date] = day;
        }
        const prepDates = Array.from(new Set([...get().prepDates.filter((p) => p < d.start || p >= addDays(d.start, d.days)), ...d.prep.map((i) => addDays(d.start, i))]));
        const shop = get().shop.filter((s) => !s.forMeals);
        set({
          calendar,
          prepDates,
          shop: [...shop, ...mealItems.map((name) => ({ id: uid(), name, checked: false, forMeals: true }))]
        });
      },

      addMealToDay: (date, slot, recipeId) => {
        const day = { ...(get().calendar[date] ?? {}) };
        day[slot] = [...(day[slot] ?? []), recipeId];
        set({ calendar: { ...get().calendar, [date]: day } });
      },
      removeMealFromDay: (date, slot, index) => {
        const day = { ...(get().calendar[date] ?? {}) };
        day[slot] = (day[slot] ?? []).filter((_, i) => i !== index);
        set({ calendar: { ...get().calendar, [date]: day } });
      },

      setPrepPicks: (prepDate, keys) => set({ prepPicks: { ...get().prepPicks, [prepDate]: keys } }),
      togglePrepDone: (prepDate, recipeId) => {
        const cur = get().prepDone[prepDate] ?? [];
        set({ prepDone: { ...get().prepDone, [prepDate]: cur.includes(recipeId) ? cur.filter((x) => x !== recipeId) : [...cur, recipeId] } });
      }
    }),
    {
      name: 'meal-planner',
      version: 3,
      // v2: the app no longer ships starter recipes; remove them from phones that got them.
      // v3: rewrite meal lines already on the shopping list in store sizes ("Tomatoes, 2 (you'll use 1½)").
      migrate: (persisted, version) => {
        const state = persisted as State;
        if (version < 2 && state?.recipes) state.recipes = state.recipes.filter((r) => !OLD_STARTERS.has(r.name));
        if (version < 3 && state?.shop) {
          state.shop = state.shop.flatMap((s) => {
            if (!s.forMeals) return [s];
            const name = relabelOldLine(s.name, shoppingName);
            return name === null ? [] : [{ ...s, name }];
          });
        }
        return state;
      }
    }
  )
);

export const recipeById = (id: string) => useStore.getState().recipes.find((r) => r.id === id);

export { guessCategory };
