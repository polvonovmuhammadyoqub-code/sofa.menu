import booking from './booking.json';
import type { Text } from './menu';

export type HallId = 'main' | 'vip' | 'banquet';

/** Restoran sozlamalari. Yangi mijoz uchun shu faylni o'zgartiring. */
export const config = {
  name: 'SOFA',
  /** Xalqaro ko'rinishda. null bo'lsa telefon va SMS tugmalari ko'rinmaydi. */
  phone: '+998921985099' as string | null,
  /** To'liq https havola yoki null. */
  instagram: 'https://www.instagram.com/menu.yarat' as string | null,
  address: null as string | null,
  /** Yetkazib berishda namoyish uchun "To'lash" tugmasi. Pul yechilmaydi. Haqiqiy restoranga topshirishda false qiling. */
  demoPayment: true,
  /** Bosh sahifadagi 3D aylanada ko'rinadigan taomlar (dishes.json dagi id). */
  heroDishes: ['ribeye-steak', 'pizza-margherita', 'beef-ramen', 'grilled-salmon', 'burrata-and-tomato', 'crispy-shrimp', 'chocolate-fondant'],
  /** Band qilish vaqtlari (Toshkent vaqti) va cheklovlar src/booking.json da: server ham shu fayldan o'qiydi. */
  booking,
};

export const halls: { id: HallId; name: Text; text: Text }[] = [
  { id: 'main', name: { uz: 'Asosiy zal', ru: 'Основной зал', en: 'Main hall' }, text: { uz: 'Ochiq oshxona ro‘parasida, har kungi uchrashuv va kechki ovqat uchun.', ru: 'Напротив открытой кухни, для встреч и ужинов каждый день.', en: 'Facing the open kitchen, for everyday meetings and dinners.' } },
  { id: 'vip', name: { uz: 'VIP xona', ru: 'VIP-комната', en: 'VIP room' }, text: { uz: 'Bitta katta davra stoli, yopiq eshik va xotirjam suhbat.', ru: 'Один большой круглый стол, закрытая дверь и спокойный разговор.', en: 'One large round table, a closed door and quiet conversation.' } },
  { id: 'banquet', name: { uz: 'Banket zali', ru: 'Банкетный зал', en: 'Banquet hall' }, text: { uz: 'Uzun dasturxon: tug‘ilgan kun, to‘y va katta davralar uchun.', ru: 'Длинный стол для дней рождения, свадеб и больших компаний.', en: 'A long table for birthdays, weddings and big groups.' } },
];
