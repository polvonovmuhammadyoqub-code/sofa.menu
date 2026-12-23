/** Restoran sozlamalari. Yangi mijoz uchun shu faylni o'zgartiring. */
export const config = {
  name: 'SOFA',
  /** Masalan '+998901234567'. null bo'lsa telefon tugmasi ko'rinmaydi. */
  phone: null as string | null,
  /** To'liq https havola yoki null. */
  instagram: null as string | null,
  /** Bosh sahifadagi 3D aylanada ko'rinadigan taomlar (menu.ts dagi id). */
  heroDishes: ['ribeye-steak', 'pizza-margherita', 'beef-ramen', 'grilled-salmon', 'burrata-and-tomato', 'crispy-shrimp', 'chocolate-fondant'],
};
