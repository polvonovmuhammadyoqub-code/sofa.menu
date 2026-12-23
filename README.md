# SOFA: 3D restoran menyusi

Taomlar WebGL'da haqiqiy hajm bilan ko'rinadi, oshxona videolari, qidiruv, uch til (uz, ru, en) va buyurtma ro'yxati bor.

```sh
npm install
npm run dev
npm run build
```

## Nimani qayerdan o'zgartirish

- Restoran nomi, telefon, Instagram, bosh sahnadagi taomlar: `src/config.ts`
- Taomlar, narxlar, tarkib, kategoriyalar: `src/menu.ts`
- Matnlar va tarjima: `src/i18n.ts`
- Ranglar: `src/styles.css` boshidagi `:root`

Stol uchun QR havola: `https://saytingiz/?table=12`. Mehmon taomlarni tanlaydi va tayyor ro'yxatni ofitsiantga ko'rsatadi. Buyurtma serverga yuborilmaydi.

## Yangi taom qo'shish

1. Suratni `tools/depth.py` orqali o'tkazing (yo'riqnoma fayl ichida). U `public/dishes` va `public/depth` ga kerakli fayllarni yozadi.
2. `src/menu.ts` ga shu nomdagi `id` bilan yozuv qo'shing.

## Videolar

- `plov.mp4`: "Cooking Plov", Lokk1y, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Cooking_Plov.webm), kesilgan va qayta kodlangan. Muallif sayt pastida ko'rsatilgan, uni olib tashlamang.
- `pasta.mp4`, `pizza.mp4`, `plating.mp4`: [Mixkit Free License](https://mixkit.co/license/modal/videoFree/)
