import type { Dish } from './menu';

export type Taste = 'meat' | 'chicken' | 'fish' | 'meatless';
export type Extra = 'drink' | 'salad' | 'dessert';
export interface PickOptions { people: number; tastes: Taste[]; extras: Extra[]; budget: number }
export type PickedLine = { id: string; n: number };

/** Taomning asosiy turi. Bu yerda yo'q taom faqat "farqi yo'q" tanlanganda chiqadi. */
const TASTE: Record<string, Taste | 'gelatin'> = {
  'truffle-fettuccine': 'meatless', 'pizza-margherita': 'meatless', 'burrata-and-tomato': 'meatless', bruschetta: 'meatless',
  tiramisu: 'meatless', 'new-york-cheesecake': 'meatless', 'chocolate-fondant': 'meatless', 'panna-cotta': 'gelatin',
  'espresso-tonic': 'meatless', 'virgin-mojito': 'meatless', 'passion-fruit-lemonade': 'meatless', 'flat-white': 'meatless',
  'spaghetti-carbonara': 'meat', 'pizza-pepperoni': 'meat', 'lasagna-bolognese': 'meat', 'ribeye-steak': 'meat', 'filet-mignon': 'meat', 'pepper-steak': 'meat', 'beef-ramen': 'meat', 'beef-carpaccio': 'meat',
  'chicken-teriyaki': 'chicken', 'chicken-caesar': 'chicken',
  'grilled-salmon': 'fish', 'pad-thai': 'fish', 'crispy-shrimp': 'fish',
};
const isMain = (d: Dish) => d.category === 'steak' || d.category === 'italian' || d.category === 'asian';
const roleOf = (d: Dish) => (isMain(d) ? 'main' : d.category);

/** Tanlangan ta'mga mos taomlar. Go'shtsiz qo'shimchalar hammaga mos keladi. */
export function allowed(dishes: Dish[], tastes: Taste[]) {
  if (!tastes.length) return dishes;
  const onlyMeatless = tastes.every((t) => t === 'meatless');
  return dishes.filter((d) => {
    const t = TASTE[d.id];
    if (!t) return false;
    if (t === 'gelatin') return !onlyMeatless;
    return tastes.includes(t) || (t === 'meatless' && !isMain(d));
  });
}

/** Har kishiga bitta asosiy taom uchun eng kam summa */
export function minBudget(dishes: Dish[], people: number, tastes: Taste[]) {
  return Math.min(...allowed(dishes, tastes).filter(isMain).map((d) => d.price)) * people;
}

export const totalOf = (dishes: Dish[], lines: PickedLine[]) => lines.reduce((s, l) => s + (dishes.find((d) => d.id === l.id)?.price ?? 0) * l.n, 0);

/** Byudjetdan oshmaydigan eng yaxshi to'plam; byudjet yetmasa null. */
export function pickSet(dishes: Dish[], o: PickOptions, avoid: PickedLine[] = [], random: () => number = Math.random): PickedLine[] | null {
  const pool = allowed(dishes, o.tastes), mains = pool.filter(isMain);
  const cheapest = Math.min(...mains.map((d) => d.price));
  if (!mains.length || cheapest * o.people > o.budget) return null;
  const old = new Set(avoid.map((l) => l.id));
  const any = <T,>(a: T[]) => a[Math.floor(random() * a.length)];
  const wanted = o.extras.flatMap((e) => Array<Extra>(e === 'drink' ? o.people : Math.ceil(o.people / 2)).fill(e));

  let best: PickedLine[] = [], bestScore = -Infinity;
  for (let trial = 0; trial < 500; trial++) {
    const got = new Map<string, number>();
    let left = o.budget, filled = 0;
    const take = (d: Dish) => { got.set(d.id, (got.get(d.id) ?? 0) + 1); left -= d.price; };
    // Ba'zi urinishlarda qo'shimchalarga ham pul qoldiriladi
    const save = (trial % 4) / 3 * wanted.reduce((s, e) => s + Math.min(...pool.filter((d) => d.category === e).map((d) => d.price)), 0);
    for (let i = 0; i < o.people; i++) {
      const need = cheapest * (o.people - i - 1);
      const ok = mains.filter((d) => d.price <= left - need), thrifty = ok.filter((d) => d.price <= left - need - save);
      take(any(thrifty.length ? thrifty : ok));
    }
    for (const e of wanted) {
      const ok = pool.filter((d) => d.category === e && d.price <= left);
      if (ok.length) { take(any(ok)); filled++; }
    }
    const ids = [...got.keys()];
    const score = (wanted.length ? filled / wanted.length : 0) * 10 + (ids.length / (o.people + wanted.length)) * 3
      + (1 - left / o.budget) * 4 - (ids.filter((id) => old.has(id)).length / ids.length) * 3 + random();
    if (score > bestScore) { bestScore = score; best = [...got].map(([id, n]) => ({ id, n })); }
  }
  const order = dishes.map((d) => d.id);
  return best.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

/** Bitta qatorni shu turdagi boshqa taomga almashtiradi; mosi bo'lmasa null. */
export function swapLine(dishes: Dish[], lines: PickedLine[], id: string, o: PickOptions, random: () => number = Math.random): PickedLine[] | null {
  const line = lines.find((l) => l.id === id), from = dishes.find((d) => d.id === id);
  if (!line || !from) return null;
  const room = o.budget - totalOf(dishes, lines) + from.price * line.n;
  const options = allowed(dishes, o.tastes).filter((d) => roleOf(d) === roleOf(from) && d.price * line.n <= room && !lines.some((l) => l.id === d.id));
  if (!options.length) return null;
  const next = options[Math.floor(random() * options.length)];
  return lines.map((l) => (l.id === id ? { id: next.id, n: l.n } : l));
}
