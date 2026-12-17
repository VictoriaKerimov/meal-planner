import { describe, expect, it } from 'vitest';
import { parseReceipt } from './receipt';
import { sameFood, guessLocation, guessShelfDays, isHousehold } from './food';

const SAMPLE = `ShopRite of Greenbelt
12/17/26 14:32
BABY SPINACH 5OZ        3.99 F
ROTISSERIE CHICKEN      7.99 F
JASMINE RICE 2LB        3.49 F
PRICE PLUS SAVINGS     -0.50
GREEK YOGURT 32OZ       5.29 F
PAPER TOWELS            4.99 T
SUBTOTAL               25.25
TAX                     0.33
TOTAL                  25.58
VISA                   25.58`;

describe('parseReceipt', () => {
  it('finds store, date, total and items', () => {
    const r = parseReceipt(SAMPLE);
    expect(r.store).toBe('ShopRite');
    expect(r.date).toBe('2026-12-17');
    expect(r.total).toBe(25.58);
    expect(r.items.map((i) => i.name)).toEqual(['Baby spinach 5oz', 'Rotisserie chicken', 'Jasmine rice 2lb', 'Greek yogurt 32oz', 'Paper towels']);
  });

  it('applies a savings line to the item above', () => {
    const r = parseReceipt(SAMPLE);
    expect(r.items[2].price).toBe(2.99);
  });
});

describe('food helpers', () => {
  it('matches loose names', () => {
    expect(sameFood('Baby spinach 5oz', 'Spinach')).toBe(true);
    expect(sameFood('Rotisserie chicken', 'Chicken')).toBe(true);
    expect(sameFood('Chickpeas', 'Chicken')).toBe(false);
    expect(sameFood('Cucumbers', 'Cucumber')).toBe(true);
    expect(sameFood('Berries', 'Strawberries')).toBe(false);
  });

  it('guesses storage', () => {
    expect(guessLocation('Frozen peas')).toBe('Freezer');
    expect(guessShelfDays('Baby spinach')).toBe(5);
    expect(isHousehold('Paper towels')).toBe(true);
    expect(isHousehold('Candy bar')).toBe(false);
  });
});
