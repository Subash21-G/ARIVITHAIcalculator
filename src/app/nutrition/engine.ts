import Decimal from 'decimal.js';
export type Values = Record<string, number>;
export interface Food {
  barcode?: string;
  survey?: boolean;
  id: string;
  name: string;
  category: string;
  state: string;
  aliases: string;
  units: Values;
  n: Values;
  source?: string;
}
export interface Entry {
  food: Food;
  q: number;
  unit: string;
  edible: number;
  price?: number;
  pack?: number;
}
export interface Catalog {
  date: string;
  defs: Record<string, [string, string]>;
  foods: Food[];
}
export const mass: Values = { g: 1, kg: 1000, mg: 0.001, oz: 28.349523125, lb: 453.59237 };
export const macros = ['1008', '1003', '1005', '1004', '1079'];
export const valid = (x: unknown): x is number =>
  typeof x === 'number' && Number.isFinite(x) && x > 0 && x <= 1e12;
export function grams(e: Entry) {
  const factor = mass[e.unit] ?? e.food.units[e.unit];
  if (!valid(e.q) || !valid(factor) || !valid(e.edible) || e.edible > 100) return NaN;
  return new Decimal(e.q).times(factor).times(e.edible).div(100).toNumber();
}
export function totals(items: Entry[], factor = 1) {
  if (!valid(factor)) throw Error('Invalid portion');
  const sums: Record<string, Decimal> = {},
    counts: Values = {};
  let weight = new Decimal(0),
    cost = new Decimal(0),
    priced = 0;
  for (const e of items) {
    const g = grams(e);
    if (!valid(g)) throw Error('Invalid weight');
    weight = weight.plus(g);
    if (valid(e.pack) && valid(e.price)) {
      cost = cost.plus(new Decimal(g).times(100).div(e.edible).times(e.price).div(e.pack));
      priced++;
    }
    for (const [k, v] of Object.entries(e.food.n)) {
      if (!Number.isFinite(v) || v < 0) continue;
      sums[k] = (sums[k] ?? new Decimal(0)).plus(new Decimal(v).times(g).div(100));
      counts[k] = (counts[k] ?? 0) + 1;
    }
  }
  const n: Values = {};
  for (const k of Object.keys(sums)) n[k] = sums[k].times(factor).toNumber();
  return {
    n,
    weight: weight.times(factor).toNumber(),
    cost: priced ? cost.times(factor).toNumber() : undefined,
    partial: (k: string) => counts[k] !== items.length,
    partialCost: priced !== items.length,
  };
}
function near(word: string, q: string) {
  if (Math.abs(word.length - q.length) > 1) return false;
  let i = 0;
  while (i < q.length && word[i] === q[i]) i++;
  if (word.length === q.length)
    return (
      word.slice(i + 1) === q.slice(i + 1) ||
      (word[i] === q[i + 1] && word[i + 1] === q[i] && word.slice(i + 2) === q.slice(i + 2))
    );
  return word.length > q.length
    ? word.slice(i + 1) === q.slice(i)
    : q.slice(i + 1) === word.slice(i);
}
export function search(foods: Food[], query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  const hits: Food[] = [],
    fallback: Food[] = [];
  for (const f of foods) {
    const name = (f.name + ' ' + f.aliases + ' ' + (f.barcode || '') + ' ' + f.state).toLowerCase();
    if (terms.every((t) => name.includes(t))) hits.push(f);
    else if (
      !hits.length &&
      terms.every(
        (t) =>
          name.includes(t) || (t.length >= 4 && name.split(/[ ,()-]+/).some((w) => near(w, t))),
      )
    )
      fallback.push(f);
  }
  return hits.length ? hits : fallback;
}
export function portion(yieldG: number, size: number) {
  return valid(yieldG) && valid(size) && size <= yieldG ? size / yieldG : NaN;
}
