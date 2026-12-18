import { describe, expect, it } from 'vitest';
import { parseIngredient, parseRecipeHtml, parseRecipeText, isoMinutes, guessMethod } from './importRecipe';

const id = (s: string) => s.replace(/&amp;/g, '&');

describe('parseIngredient', () => {
  it('reads amounts and units', () => {
    expect(parseIngredient('1 1/2 cups rolled oats, divided')).toMatchObject({ qty: 1.5, unit: 'cup', name: 'Rolled oats' });
    expect(parseIngredient('½ cup Greek yogurt')).toMatchObject({ qty: 0.5, unit: 'cup', name: 'Greek yogurt' });
    expect(parseIngredient('2 tbsp olive oil')).toMatchObject({ qty: 2, unit: 'tbsp', name: 'Olive oil' });
    expect(parseIngredient('1 lb chicken breast (boneless)')).toMatchObject({ qty: 16, unit: 'oz', name: 'Chicken breast' });
    expect(parseIngredient('3 eggs')).toMatchObject({ qty: 3, unit: 'each', name: 'Eggs' });
    expect(parseIngredient('- Salt and pepper')).toMatchObject({ qty: 1, unit: 'each', name: 'Salt and pepper' });
  });
});

describe('parseRecipeText', () => {
  it('splits a pasted recipe into parts', () => {
    const r = parseRecipeText(`Crunchy Cucumber Salad
Total time: 10 min
Ingredients
2 cucumbers, sliced
1/4 cup feta
1 tbsp olive oil
Instructions
1. Chop the cucumbers.
2. Toss everything together.`);
    expect(r.name).toBe('Crunchy Cucumber Salad');
    expect(r.mins).toBe(10);
    expect(r.ingredients.map((i) => i.name)).toEqual(['Cucumbers', 'Feta', 'Olive oil']);
    expect(r.steps).toEqual(['Chop the cucumbers.', 'Toss everything together.']);
    expect(r.method).toBe('Chopping');
  });

  it('works without headings', () => {
    const r = parseRecipeText('Overnight oats\n1/2 cup oats\n1/2 cup milk\nMix and chill overnight.');
    expect(r.ingredients).toHaveLength(2);
    expect(r.steps).toEqual(['Mix and chill overnight.']);
    expect(r.types).toEqual(['Breakfast']);
  });
});

describe('parseRecipeHtml', () => {
  it('reads schema.org Recipe data', () => {
    const html = `<html><head><script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage"},{"@type":"Recipe","name":"Air Fryer Chickpeas &amp; Rice","recipeIngredient":["1 can chickpeas","1 tsp oil"],"recipeInstructions":[{"@type":"HowToStep","text":"Air fry at 400F for 12 minutes."}],"totalTime":"PT15M","recipeCategory":"Snack"}]}</script></head></html>`;
    const r = parseRecipeHtml(html, id)!;
    expect(r.name).toBe('Air Fryer Chickpeas & Rice');
    expect(r.mins).toBe(15);
    expect(r.method).toBe('Air fryer');
    expect(r.types).toEqual(['Snack']);
    expect(r.ingredients).toHaveLength(2);
    expect(r.steps).toEqual(['Air fry at 400F for 12 minutes.']);
  });
});

describe('helpers', () => {
  it('reads durations and guesses methods', () => {
    expect(isoMinutes('PT1H15M')).toBe(75);
    expect(guessMethod('Microwave for 2 minutes')).toBe('Microwave');
    expect(guessMethod('Mix yogurt and berries')).toBe('No cook');
  });
});
