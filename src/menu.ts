import data from './dishes.json';

export type Lang = 'uz' | 'ru' | 'en';
export type Text = Record<Lang, string>;

export interface Dish {
  /** public/dishes/<id>.webp, <id>-sm.webp va public/depth/<id>.webp fayllari bilan bir xil nom. */
  id: string;
  category: string;
  name: string;
  /** so'm */
  price: number;
  weight: string;
  kcal: number;
  /** true bo'lsa 3D ko'rinishda bug' chiqadi */
  hot: boolean;
  text: Text;
  ingredients: Text;
}

export const categories: { id: string; name: Text }[] = [
  { id: 'steak', name: { uz: 'Steyklar', ru: 'Стейки', en: 'Steaks' } },
  { id: 'italian', name: { uz: 'Italiya', ru: 'Италия', en: 'Italian' } },
  { id: 'asian', name: { uz: 'Osiyo', ru: 'Азия', en: 'Asian' } },
  { id: 'salad', name: { uz: 'Salat va gazaklar', ru: 'Салаты и закуски', en: 'Salads & starters' } },
  { id: 'dessert', name: { uz: 'Desertlar', ru: 'Десерты', en: 'Desserts' } },
  { id: 'drink', name: { uz: 'Ichimliklar', ru: 'Напитки', en: 'Drinks' } },
];

/** Taomlar src/dishes.json da: server ham narxni shu fayldan oladi. */
export const dishes: Dish[] = data;

export const dishById = new Map(dishes.map((d) => [d.id, d]));
