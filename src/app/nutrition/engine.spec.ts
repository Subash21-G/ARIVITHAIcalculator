import { it, expect } from 'vitest';
import { grams, totals, search, portion, Entry } from './engine';
const item: Entry = {
  food: {
    id: 'test',
    name: 'Rice',
    aliases: 'அரிசி arisi',
    state: 'cooked',
    category: 'grain',
    units: { cup: 158 },
    n: { 1003: 25, 1004: 0 },
  },
  q: 1,
  unit: 'g',
  edible: 100,
};
it.each([0.125, 1, 10, 50, 100, 250, 1000])('scales %s grams', (q) =>
  expect(totals([{ ...item, q }]).n[1003]).toBe(q / 4),
);
it('converts and validates', () => {
  expect(grams({ ...item, unit: 'kg' })).toBe(1000);
  expect(grams({ ...item, unit: 'cup', edible: 50 })).toBe(79);
  for (const q of [-1, 0, NaN, Infinity]) expect(() => totals([{ ...item, q }])).toThrow();
  expect(grams({ ...item, unit: 'ml' })).toBeNaN();
});
it('tracks unknown and zero separately', () => {
  const t = totals([item, { ...item, food: { ...item.food, n: {} } }]);
  expect(t.partial('1004')).toBe(true);
  expect(t.n[1004]).toBe(0);
  expect(t.n[1005]).toBeUndefined();
});
it('recipe portions', () => {
  expect(totals([item, item], portion(900, 225)).n[1003]).toBe(0.125);
  expect(portion(0, 100)).toBeNaN();
});
it.each(['அரிசி', 'arisi', 'rice', 'rcie'])('search %s', (q) =>
  expect(search([item.food], q)).toHaveLength(1),
);
