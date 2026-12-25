import { describe, expect, it } from 'vitest';
import { cleanCode, newCode, openRoom, seal, unseal } from './lib/sync';
import { dislikedIn, eatenFlags, pantryDoc, planDoc } from './plate';
import type { PantryItem, Recipe } from './store';

// The same code and document are checked in Plate's tests/sync.test.js, so the two apps can't drift apart.
const CODE = '01234-56789-ABCDE-FGHJK-MNPQR-S';
const ROOM = '39dde48952ccf47a8f98555c7a190f2391193fd139d7c8372601236a77cd1f98';
const SEALED = '5lzoJGDh6s6g/u1W.A5iYVWe131Z+TZ33v85HjLL4laeMQjYfABVS8Kqshw3HpE5GAul3ZZw79A==';

const ing = (name: string, extra = {}) => ({ id: name, name, qty: 1, unit: 'g' as const, ...extra });
const per100g = { calories: 200, protein: 10, carbs: 20, fat: 5, fiber: 2, sodium: 100 };
const recipe = (id: string, ingredients: Recipe['ingredients']): Recipe => ({ id, name: id, types: ['Lunch'], method: 'Stove', mins: 10, ingredients });

describe('sync code', () => {
  it('makes the same room as Plate and opens its documents', async () => {
    const room = await openRoom(CODE.toLowerCase());
    expect(room.id).toBe(ROOM);
    expect(await unseal(room, 'yum', SEALED)).toEqual({ hello: 'Crème brûlée' });
    expect(await unseal(room, 'yum', await seal(room, 'yum', { a: 1 }))).toEqual({ a: 1 });
  });
  it('tidies typed codes and refuses other text', () => {
    const c = newCode();
    expect(cleanCode(c.toLowerCase().replace(/-/g, ' '))).toBe(c);
    expect(cleanCode('nope')).toBe('');
  });
});

describe('planDoc', () => {
  it('sends each planned meal with one serving of nutrition', () => {
    const r = recipe('bowl', [ing('Test food', { grams: 150, per100g })]);
    const doc = planDoc({ '2026-12-21': { 1: ['bowl', 'deleted'] }, '2026-11-01': { 1: ['bowl'] } }, [r], '2026-12-21');
    expect(doc.days).toEqual({ '2026-12-21': [{ id: 'bowl', slot: 'Lunch', name: 'bowl', kcal: 300, p: 15, c: 30, f: 7.5, fiber: 3, sodium: 150, est: false }] });
  });
  it('leaves calories empty when nothing could be counted', () => {
    const doc = planDoc({ '2026-12-21': { 0: ['mystery'] } }, [recipe('mystery', [])], '2026-12-21');
    expect(doc.days['2026-12-21']).toEqual([{ id: 'mystery', slot: 'Breakfast', name: 'mystery', kcal: null }]);
  });
});

describe('pantryDoc', () => {
  const item = (name: string, food?: PantryItem['food']): PantryItem => ({ id: name, name, qty: '', location: 'Shelf', expires: null, price: null, addedOn: '2026-12-21', food });
  const label = { per100g, servingGrams: 30, source: 'LABEL' as const };
  const sent = { kcal: 200, p: 10, c: 20, f: 5, fiber: 2, sodium: 100 };

  it('sends each food with known nutrition once and leaves the rest out', () => {
    expect(pantryDoc([item('Granola', label), item('granola '), item('Mystery')], [], [])).toEqual([{ name: 'granola', ...sent, g: 30 }]);
  });
  it('borrows from the same food bought before or used in a recipe, never from a similar name', () => {
    const old = { id: 'w', item: item('Oat milk', label), cost: 0, trashedAt: 0, date: '2026-12-01' };
    const r = recipe('x', [ing('Chicken broth', { per100g })]);
    expect(pantryDoc([item('Oat milk'), item('Chicken broth'), item('Chicken')], [old], [r])).toEqual([{ name: 'Chicken broth', ...sent }, { name: 'Oat milk', ...sent, g: 30 }]);
  });
  it('stays under the server limit with a huge pantry', () => {
    const many = Array.from({ length: 900 }, (_, i) => item(`${i} ${'x'.repeat(90)}`, label));
    expect(JSON.stringify(pantryDoc(many, [], [])).length).toBeLessThan(60000);
  });
});

describe('what Plate sends back', () => {
  it('marks each logged meal once', () => {
    const meals = [{ slot: 1, id: 'a' }, { slot: 1, id: 'a' }, { slot: 2, id: 'a' }];
    expect(eatenFlags(meals, [{ slot: 'Lunch', id: 'a' }])).toEqual([true, false, false]);
    expect(eatenFlags(meals)).toEqual([false, false, false]);
  });
  it('finds disliked foods by whole words', () => {
    const r = recipe('x', [ing('Sliced mushrooms'), ing('Eggplant')]);
    expect(dislikedIn(r, ['Mushroom', 'Egg', 'Tomatoes'])).toEqual(['Mushroom']);
  });
});
