# SOFA: 3D restoran menyusi

Taomlar WebGL'da haqiqiy hajm bilan ko'rinadi, oshxona videolari, qidiruv, uch til (uz, ru, en) va buyurtma ro'yxati bor.

```sh
npm install
npm run dev
npm run build
```

## Nimani qayerdan o'zgartirish

- Restoran nomi, telefon, Instagram, bosh sahnadagi taomlar: `src/config.ts`
- Taomlar, narxlar, tarkib: `src/dishes.json`, kategoriyalar: `src/menu.ts`
- Band qilish vaqtlari, har zalga eng ko'p mehmon, bitta raqamdan kuniga nechta bron: `src/booking.json` (`days`: 2 = bugun va ertaga, `leadMinutes`: necha daqiqa oldin band qilish kerak, 0 = cheklov yo'q)
- Zallar: `src/config.ts`
- "To'lash" tugmasi hozir namoyish (pul yechilmaydi). Haqiqiy restoranga topshirishda `src/config.ts` da `demoPayment: false` qiling
- 3D zal va kirish animatsiyasi: `src/hall.ts`
- Pick me tanlovchisi (taom turlari va tanlash qoidasi): `src/pick.ts`. Yangi taomni `TASTE` ro'yxatiga ham qo'shing.
- Matnlar va tarjima: `src/i18n.ts`
- Ranglar: `src/styles.css` boshidagi `:root`

Stol uchun QR havola: `https://saytingiz/?table=12`. Stolda o'tirgan mehmon tayyor ro'yxatni ofitsiantga ko'rsatadi.

## Band qilish va yetkazib berish Telegramga borishi uchun

1. Telegramda @BotFather orqali bot oching va tokenni oling.
2. So'rovlar boradigan odam botga /start yozsin. `chat.id` raqamini `https://api.telegram.org/bot<TOKEN>/getUpdates` dan oling.
3. Vercel loyihasida Settings, Environment Variables ga `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni qo'shing va qayta deploy qiling. Kompyuterda ular `.env` faylida turadi (gitga tushmaydi).

Bu sozlanmaguncha sayt mehmonga qo'ng'iroq, SMS va matnni nusxalash tugmalarini ko'rsatadi. Tekshirish: `npm test`.

## Yangi taom qo'shish

1. Suratni `tools/depth.py` orqali o'tkazing (yo'riqnoma fayl ichida). U `public/dishes` va `public/depth` ga kerakli fayllarni yozadi.
2. `src/dishes.json` ga shu nomdagi `id` bilan yozuv qo'shing.

## Videolar

- `plov.mp4`: "Cooking Plov", Lokk1y, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Cooking_Plov.webm), kesilgan va qayta kodlangan. Muallif sayt pastida ko'rsatilgan, uni olib tashlamang.
- `pasta.mp4`, `pizza.mp4`, `plating.mp4`: [Mixkit Free License](https://mixkit.co/license/modal/videoFree/)
