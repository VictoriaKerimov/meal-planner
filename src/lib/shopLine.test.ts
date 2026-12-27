import { expect, test } from 'vitest';
import { shopLine } from './shopLine';

test('splits the store size and the amount used from the food', () => {
  expect(shopLine("Eggs, 1 dozen (you'll use 4)")).toEqual({ name: 'Eggs', detail: "1 dozen · you'll use 4" });
  expect(shopLine("Raspberries (you'll use ½ cup)")).toEqual({ name: 'Raspberries', detail: "you'll use ½ cup" });
  expect(shopLine('Strawberries, 1 lb')).toEqual({ name: 'Strawberries', detail: '1 lb' });
});

test('leaves everything else as typed', () => {
  expect(shopLine('Rice cakes')).toEqual({ name: 'Rice cakes', detail: '' });
  expect(shopLine('Soap, the blue one')).toEqual({ name: 'Soap, the blue one', detail: '' });
  expect(shopLine('Lean beef (93/7)')).toEqual({ name: 'Lean beef (93/7)', detail: '' });
});
