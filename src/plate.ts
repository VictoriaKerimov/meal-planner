// The connection to Yum! - Calorie Tracker, called Plate in the code (repo `plate`). Yum! sends the planned meals with their nutrition, and reads
// the calorie and macro goals, allergies, disliked foods and which planned meals were logged in Plate.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DayMeals, Recipe } from './store';
import { useStore } from './store';
import { MEAL_TYPES } from './theme';
import { addDays, today } from './lib/dates';
import { recipeNutrition } from './lib/recipes';
import { cleanCode, leave, openRoom, pull, push, type Room } from './lib/sync';

/** The sync server's address (see server/README.md in the plate repo). Empty: connecting to Plate is off and hidden. */
export const SYNC_URL = (import.meta.env.VITE_SYNC_URL as string | undefined) || 'https://yum-sync.vkerimov.workers.dev';

const ME = 'yum';
const DAYS_BACK = 1;
const DAYS_AHEAD = 21;
const PUSH_WAIT = 1500;
const PULL_EVERY = 120000;

export interface PlateDoc {
  v: number;
  goals: { kcal: number; p: number; c: number; f: number };
  diet: string;
  allergies: string[];
  dislikes: string[];
  eaten: Record<string, { slot: string; id: string }[]>;
}

export interface PlannedMeal {
  id: string;
  slot: string;
  name: string;
  kcal: number | null; // null when no ingredient could be counted
  p?: number;
  c?: number;
  f?: number;
  fiber?: number;
  sodium?: number;
  est?: boolean;
}

interface PlateState {
  code: string;
  at: number;
  failed: boolean;
  plate: PlateDoc | null;
}

export const usePlate = create<PlateState>()(
  persist((): PlateState => ({ code: '', at: 0, failed: false, plate: null }), {
    name: 'meal-planner-sync',
    version: 1,
    partialize: ({ code, at, plate }) => ({ code, at, plate })
  })
);

const round1 = (n: number) => Math.round(n * 10) / 10;

/** The planned meals Plate needs: yesterday to three weeks ahead, one serving each. */
export function planDoc(calendar: Record<string, DayMeals>, recipes: Recipe[], now = today()) {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const days: Record<string, PlannedMeal[]> = {};
  for (let i = -DAYS_BACK; i <= DAYS_AHEAD; i++) {
    const date = addDays(now, i);
    const list: PlannedMeal[] = [];
    MEAL_TYPES.forEach((slot, si) =>
      (calendar[date]?.[si] ?? []).forEach((id) => {
        const r = byId.get(id);
        if (!r) return;
        const n = recipeNutrition(r);
        if (!n.any) {
          list.push({ id, slot, name: r.name, kcal: null });
          return;
        }
        const t = n.totals;
        list.push({ id, slot, name: r.name, kcal: Math.round(t.calories), p: round1(t.protein), c: round1(t.carbs), f: round1(t.fat), fiber: round1(t.fiber), sodium: Math.round(t.sodium), est: !n.complete || n.estimated.length > 0 });
      })
    );
    if (list.length) days[date] = list;
  }
  return { v: 1, days };
}

/** Which of a day's meals were logged in Plate. The same meal planned twice needs logging twice. */
export function eatenFlags(meals: { slot: number; id: string }[], logged: { slot: string; id: string }[] = []): boolean[] {
  const left = [...logged];
  return meals.map((m) => {
    const i = left.findIndex((x) => x.id === m.id && x.slot === MEAL_TYPES[m.slot]);
    if (i < 0) return false;
    left.splice(i, 1);
    return true;
  });
}

const words = (s: string) => s.toLowerCase().match(/[a-z]+/g)?.map((w) => w.replace(/(?<=..)(es|s)$/, '')) ?? [];

/** Foods on Plate's disliked list that are in this recipe ("Mushrooms" matches "Sliced mushroom"). */
export function dislikedIn(r: Pick<Recipe, 'ingredients'>, dislikes: string[]): string[] {
  return dislikes.filter((d) => {
    const want = words(d);
    return want.length > 0 && r.ingredients.some((i) => {
      const have = words(i.name);
      return want.every((w) => have.includes(w));
    });
  });
}

let room: Room | null = null;
let roomCode = '';
let lastSent = '';
let running: Promise<void> | null = null;
let again = false;
let timer: ReturnType<typeof setTimeout> | undefined;

export const plateConnected = () => !!SYNC_URL && !!usePlate.getState().code;

async function getRoom(code: string): Promise<Room> {
  if (!room || roomCode !== code) {
    room = await openRoom(code);
    roomCode = code;
    lastSent = '';
  }
  return room;
}

async function syncOnce() {
  const { code } = usePlate.getState();
  const r = await getRoom(code);
  const { calendar, recipes } = useStore.getState();
  const mine = planDoc(calendar, recipes);
  const text = JSON.stringify(mine);
  if (text !== lastSent) {
    await push(SYNC_URL, r, ME, mine);
    lastSent = text;
  }
  const others = await pull(SYNC_URL, r, ME);
  if (usePlate.getState().code !== code) return; // disconnected while waiting
  usePlate.setState({ plate: (others.plate as PlateDoc | undefined) ?? null, at: Date.now(), failed: false });
}

/** One sync at a time; a change made during one starts another straight after it. */
export function syncPlate(): Promise<void> {
  if (!plateConnected()) return Promise.resolve();
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    do {
      again = false;
      try {
        await syncOnce();
      } catch {
        usePlate.setState({ failed: true });
      }
    } while (again && !usePlate.getState().failed && plateConnected());
    running = null;
  })();
  return running;
}

/** False when the text isn't a sync code. */
export function connectPlate(text: string): boolean {
  const code = cleanCode(text);
  if (!code) return false;
  usePlate.setState({ code, at: 0, failed: false, plate: null });
  void syncPlate();
  return true;
}

export async function disconnectPlate() {
  const { code } = usePlate.getState();
  if (!code) return;
  usePlate.setState({ code: '', at: 0, failed: false, plate: null });
  clearTimeout(timer);
  try {
    if (running) await running;
    await leave(SYNC_URL, await getRoom(code), ME);
  } catch {
    /* offline: the old copy stays on the server, still encrypted */
  }
  room = null;
}

/** Keep the two apps in step while Yum! is open. Called once at start. */
export function startPlateSync() {
  if (!SYNC_URL) return;
  useStore.subscribe((s, prev) => {
    if (!plateConnected() || (s.calendar === prev.calendar && s.recipes === prev.recipes)) return;
    clearTimeout(timer);
    timer = setTimeout(() => void syncPlate(), PUSH_WAIT);
  });
  const now = () => void syncPlate();
  document.addEventListener('visibilitychange', now);
  window.addEventListener('pageshow', now);
  window.addEventListener('online', now);
  setInterval(() => !document.hidden && now(), PULL_EVERY);
  now();
}
