import type { Lang } from './menu';

const uz = {
  menu: 'Menyu', table: 'Stol', order: 'Buyurtma', add: 'Qo‘shish', drag: 'Aylantirib ko‘ring', open: 'Batafsil',
  prev: 'Oldingi', next: 'Keyingi', videoTitle: 'Oshxonadan jonli lavhalar', videoText: 'Xamirdan qozongacha: taom qanday tug‘ilishini ko‘ring.',
  play: 'Ijro etish', pause: 'To‘xtatish', search: 'Taom yoki masalliq qidiring', nothing: 'Bunday taom topilmadi. Boshqa so‘z bilan qidirib ko‘ring.',
  ingredients: 'Tarkibi', weight: 'Miqdori', energy: 'Quvvati', close: 'Yopish', less: 'Kamaytirish', more: 'Ko‘paytirish',
  empty: 'Hali hech narsa tanlanmadi.', emptyCta: 'Menyuga qaytish', total: 'Jami', yourOrder: 'Buyurtmangiz', show: 'Ofitsiantga ko‘rsatish',
  tableNo: 'Stol raqami', ticketHint: 'Shu ekranni ofitsiantga ko‘rsating.', done: 'Buyurtma qabul qilindi, tozalash', back: 'Tahrirlash',
  language: 'Til', credits: 'Video mualliflari', call: 'Qo‘ng‘iroq qilish', sum: 'so‘m', added: 'qo‘shildi',
};
export type Strings = typeof uz;

export const strings: Record<Lang, Strings> = {
  uz,
  ru: {
    menu: 'Меню', table: 'Стол', order: 'Заказ', add: 'Добавить', drag: 'Покрутите блюдо', open: 'Подробнее',
    prev: 'Назад', next: 'Вперёд', videoTitle: 'Живые кадры с кухни', videoText: 'От теста до казана: посмотрите, как рождается блюдо.',
    play: 'Воспроизвести', pause: 'Пауза', search: 'Найти блюдо или ингредиент', nothing: 'Такого блюда нет. Попробуйте другое слово.',
    ingredients: 'Состав', weight: 'Порция', energy: 'Калорийность', close: 'Закрыть', less: 'Меньше', more: 'Больше',
    empty: 'Вы пока ничего не выбрали.', emptyCta: 'Вернуться в меню', total: 'Итого', yourOrder: 'Ваш заказ', show: 'Показать официанту',
    tableNo: 'Номер стола', ticketHint: 'Покажите этот экран официанту.', done: 'Заказ принят, очистить', back: 'Изменить',
    language: 'Язык', credits: 'Авторы видео', call: 'Позвонить', sum: 'сум', added: 'добавлено',
  },
  en: {
    menu: 'Menu', table: 'Table', order: 'Order', add: 'Add', drag: 'Drag to turn', open: 'Details',
    prev: 'Previous', next: 'Next', videoTitle: 'Live from the kitchen', videoText: 'From dough to cauldron: watch a dish come to life.',
    play: 'Play', pause: 'Pause', search: 'Search a dish or ingredient', nothing: 'No dish matches. Try another word.',
    ingredients: 'Ingredients', weight: 'Portion', energy: 'Energy', close: 'Close', less: 'Less', more: 'More',
    empty: 'Nothing chosen yet.', emptyCta: 'Back to the menu', total: 'Total', yourOrder: 'Your order', show: 'Show to the waiter',
    tableNo: 'Table number', ticketHint: 'Show this screen to your waiter.', done: 'Order taken, clear it', back: 'Edit',
    language: 'Language', credits: 'Video credits', call: 'Call', sum: 'soʻm', added: 'added',
  },
};

export const formatPrice = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
