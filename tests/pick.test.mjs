import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { allowed, minBudget, pickSet, swapLine, totalOf } from '../src/pick.ts';

const dishes = JSON.parse(readFileSync(new URL('../src/dishes.json', import.meta.url), 'utf8'));
const cat = (id) => dishes.find((d) => d.id === id).category;
const mains = (lines) => lines.filter((l) => ['steak', 'italian', 'asian'].includes(cat(l.id))).reduce((s, l) => s + l.n, 0);
const tastes = [[], ['meat'], ['chicken'], ['fish'], ['meatless'], ['meat', 'fish']];

test('byudjetdan oshmaydi va har kishiga asosiy taom beradi', () => {
  for (const people of [1, 2, 5, 12]) for (const t of tastes) for (const k of [1, 1.4, 3]) {
    const o = { people, tastes: t, extras: ['drink', 'salad', 'dessert'], budget: Math.round(minBudget(dishes, people, t) * k) };
    const set = pickSet(dishes, o), ok = new Set(allowed(dishes, t).map((d) => d.id));
    assert.ok(set && totalOf(dishes, set) <= o.budget); assert.equal(mains(set), people); assert.ok(set.every((l) => ok.has(l.id)));
  }
});
test('byudjet yetmasa null', () => assert.equal(pickSet(dishes, { people: 4, tastes: [], extras: [], budget: 100000 }), null));
test('go‘shtsiz tanlovda go‘sht ham, jelatin ham yo‘q', () => {
  const ids = allowed(dishes, ['meatless']).map((d) => d.id);
  for (const id of ['pizza-pepperoni', 'beef-carpaccio', 'chicken-caesar', 'panna-cotta']) assert.ok(!ids.includes(id));
});
test('so‘ralmagan qo‘shimcha chiqmaydi', () => {
  const set = pickSet(dishes, { people: 3, tastes: [], extras: ['drink'], budget: 2000000 });
  assert.ok(set.every((l) => !['salad', 'dessert'].includes(cat(l.id)))); assert.equal(set.filter((l) => cat(l.id) === 'drink').reduce((s, l) => s + l.n, 0), 3);
});
test('almashtirish byudjet ichida qoladi', () => {
  const o = { people: 2, tastes: [], extras: ['drink'], budget: 400000 };
  const set = pickSet(dishes, o), next = swapLine(dishes, set, set[0].id, o);
  assert.ok(next && next[0].id !== set[0].id && totalOf(dishes, next) <= o.budget);
});
