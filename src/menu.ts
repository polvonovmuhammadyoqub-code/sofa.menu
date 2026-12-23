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

export const dishes: Dish[] = [
  {
    "id": "truffle-fettuccine",
    "category": "italian",
    "name": "Truffle Fettuccine",
    "price": 89000,
    "weight": "320 g",
    "kcal": 720,
    "hot": true,
    "text": {
      "uz": "Kremli parmesan sousi va trufel aromati bilan fettuccine.",
      "ru": "Феттучине в сливочно-пармезановом соусе с ароматом трюфеля.",
      "en": "Fettuccine in a parmesan cream sauce scented with truffle."
    },
    "ingredients": {
      "uz": "Fettuccine, qaymoq, parmesan, trufel sousi, qo‘ziqorin",
      "ru": "Феттучине, сливки, пармезан, трюфельный соус, грибы",
      "en": "Fettuccine, cream, parmesan, truffle sauce, mushrooms"
    }
  },
  {
    "id": "spaghetti-carbonara",
    "category": "italian",
    "name": "Spaghetti Carbonara",
    "price": 79000,
    "weight": "330 g",
    "kcal": 690,
    "hot": true,
    "text": {
      "uz": "Klassik italyan uslubidagi qaymoqsiz carbonara.",
      "ru": "Классическая итальянская карбонара без сливок.",
      "en": "Classic Italian carbonara, made without cream."
    },
    "ingredients": {
      "uz": "Spaghetti, tuxum sarig‘i, parmesan, mol go‘shti bekoni, qora murch",
      "ru": "Спагетти, яичный желток, пармезан, говяжий бекон, чёрный перец",
      "en": "Spaghetti, egg yolk, parmesan, beef bacon, black pepper"
    }
  },
  {
    "id": "pizza-margherita",
    "category": "italian",
    "name": "Pizza Margherita",
    "price": 72000,
    "weight": "450 g",
    "kcal": 860,
    "hot": true,
    "text": {
      "uz": "Yupqa xamir, pomidor sousi, mozzarella va yangi bazilik.",
      "ru": "Тонкое тесто, томатный соус, моцарелла и свежий базилик.",
      "en": "Thin crust, tomato sauce, mozzarella and fresh basil."
    },
    "ingredients": {
      "uz": "Pizza xamiri, pomidor, mozzarella, bazilik, zaytun moyi",
      "ru": "Тесто, томаты, моцарелла, базилик, оливковое масло",
      "en": "Pizza dough, tomato, mozzarella, basil, olive oil"
    }
  },
  {
    "id": "pizza-pepperoni",
    "category": "italian",
    "name": "Pizza Pepperoni",
    "price": 86000,
    "weight": "480 g",
    "kcal": 1040,
    "hot": true,
    "text": {
      "uz": "Mozzarella va achchiqroq pepperoni bilan klassik pizza.",
      "ru": "Классическая пицца с моцареллой и острой пепперони.",
      "en": "Classic pizza with mozzarella and spicy pepperoni."
    },
    "ingredients": {
      "uz": "Pizza xamiri, pomidor sousi, mozzarella, pepperoni",
      "ru": "Тесто, томатный соус, моцарелла, пепперони",
      "en": "Pizza dough, tomato sauce, mozzarella, pepperoni"
    }
  },
  {
    "id": "lasagna-bolognese",
    "category": "italian",
    "name": "Lasagna Bolognese",
    "price": 94000,
    "weight": "380 g",
    "kcal": 760,
    "hot": true,
    "text": {
      "uz": "Qatlamli pasta, mol go‘shti ragusi va bechamel sousi.",
      "ru": "Слои пасты, говяжье рагу и соус бешамель.",
      "en": "Layered pasta, beef ragù and béchamel."
    },
    "ingredients": {
      "uz": "Pasta, mol go‘shti, pomidor, bechamel, parmesan",
      "ru": "Паста, говядина, томаты, бешамель, пармезан",
      "en": "Pasta, beef, tomato, béchamel, parmesan"
    }
  },
  {
    "id": "ribeye-steak",
    "category": "steak",
    "name": "Ribeye Steak",
    "price": 219000,
    "weight": "300 g",
    "kcal": 820,
    "hot": true,
    "text": {
      "uz": "Grilda pishirilgan marmar mol go‘shti steyki.",
      "ru": "Стейк из мраморной говядины на гриле.",
      "en": "Marbled beef steak from the grill."
    },
    "ingredients": {
      "uz": "Ribeye, dengiz tuzi, qora murch, sariyog‘, rozmarin",
      "ru": "Рибай, морская соль, чёрный перец, сливочное масло, розмарин",
      "en": "Ribeye, sea salt, black pepper, butter, rosemary"
    }
  },
  {
    "id": "filet-mignon",
    "category": "steak",
    "name": "Filet Mignon",
    "price": 239000,
    "weight": "250 g",
    "kcal": 640,
    "hot": true,
    "text": {
      "uz": "Yumshoq mol filesi, qizdirilgan sariyog‘ bilan.",
      "ru": "Нежная вырезка с растопленным сливочным маслом.",
      "en": "Tender beef fillet finished with hot butter."
    },
    "ingredients": {
      "uz": "Mol tenderloin, sariyog‘, sarimsoq, timyan",
      "ru": "Говяжья вырезка, сливочное масло, чеснок, тимьян",
      "en": "Beef tenderloin, butter, garlic, thyme"
    }
  },
  {
    "id": "pepper-steak",
    "category": "steak",
    "name": "Pepper Steak",
    "price": 198000,
    "weight": "300 g",
    "kcal": 780,
    "hot": true,
    "text": {
      "uz": "Qora murchli krem sousi bilan mol go‘shti steyki.",
      "ru": "Говяжий стейк в сливочно-перечном соусе.",
      "en": "Beef steak in a creamy black pepper sauce."
    },
    "ingredients": {
      "uz": "Mol steyki, qora murch sousi, qaymoq, sariyog‘",
      "ru": "Говяжий стейк, перечный соус, сливки, сливочное масло",
      "en": "Beef steak, pepper sauce, cream, butter"
    }
  },
  {
    "id": "grilled-salmon",
    "category": "steak",
    "name": "Grilled Salmon",
    "price": 179000,
    "weight": "280 g",
    "kcal": 560,
    "hot": true,
    "text": {
      "uz": "Limonli sariyog‘ va sabzavotlar bilan grilda losos.",
      "ru": "Лосось на гриле с лимонным маслом и овощами.",
      "en": "Grilled salmon with lemon butter and vegetables."
    },
    "ingredients": {
      "uz": "Losos, limon, sariyog‘, brokkoli, asparagus",
      "ru": "Лосось, лимон, сливочное масло, брокколи, спаржа",
      "en": "Salmon, lemon, butter, broccoli, asparagus"
    }
  },
  {
    "id": "chicken-teriyaki",
    "category": "asian",
    "name": "Chicken Teriyaki",
    "price": 84000,
    "weight": "360 g",
    "kcal": 610,
    "hot": true,
    "text": {
      "uz": "Shirin-sho‘r teriyaki sousida tovuq va guruch.",
      "ru": "Курица в сладко-солёном соусе терияки с рисом.",
      "en": "Chicken in sweet and salty teriyaki sauce with rice."
    },
    "ingredients": {
      "uz": "Tovuq filesi, teriyaki sousi, guruch, kunjut, ko‘k piyoz",
      "ru": "Куриное филе, соус терияки, рис, кунжут, зелёный лук",
      "en": "Chicken fillet, teriyaki sauce, rice, sesame, spring onion"
    }
  },
  {
    "id": "beef-ramen",
    "category": "asian",
    "name": "Beef Ramen",
    "price": 89000,
    "weight": "500 g",
    "kcal": 690,
    "hot": true,
    "text": {
      "uz": "Mol go‘shti, tuxum va sabzavotlar bilan iliq ramen.",
      "ru": "Горячий рамен с говядиной, яйцом и овощами.",
      "en": "Hot ramen with beef, egg and vegetables."
    },
    "ingredients": {
      "uz": "Ramen lag‘moni, mol go‘shti, bulyon, tuxum, nori, ko‘k piyoz",
      "ru": "Лапша рамен, говядина, бульон, яйцо, нори, зелёный лук",
      "en": "Ramen noodles, beef, broth, egg, nori, spring onion"
    }
  },
  {
    "id": "pad-thai",
    "category": "asian",
    "name": "Pad Thai",
    "price": 82000,
    "weight": "380 g",
    "kcal": 650,
    "hot": true,
    "text": {
      "uz": "Tailandcha guruch lag‘moni, krevetka va yer yong‘oq bilan.",
      "ru": "Рисовая лапша по-тайски с креветками и арахисом.",
      "en": "Thai-style rice noodles with shrimp and peanuts."
    },
    "ingredients": {
      "uz": "Guruch lag‘moni, krevetka, tuxum, tamarind sousi, yer yong‘oq",
      "ru": "Рисовая лапша, креветки, яйцо, соус тамаринд, арахис",
      "en": "Rice noodles, shrimp, egg, tamarind sauce, peanuts"
    }
  },
  {
    "id": "crispy-shrimp",
    "category": "asian",
    "name": "Crispy Shrimp",
    "price": 118000,
    "weight": "220 g",
    "kcal": 520,
    "hot": true,
    "text": {
      "uz": "Qarsildoq krevetkalar, sweet chili sousi bilan.",
      "ru": "Хрустящие креветки с соусом сладкий чили.",
      "en": "Crispy shrimp with sweet chili sauce."
    },
    "ingredients": {
      "uz": "Krevetka, panko, sweet chili, limon",
      "ru": "Креветки, панко, сладкий чили, лимон",
      "en": "Shrimp, panko, sweet chili, lemon"
    }
  },
  {
    "id": "chicken-caesar",
    "category": "salad",
    "name": "Chicken Caesar",
    "price": 69000,
    "weight": "280 g",
    "kcal": 430,
    "hot": false,
    "text": {
      "uz": "Romaine salati, parmesan va grilda tovuq filesi.",
      "ru": "Салат ромэн, пармезан и куриное филе на гриле.",
      "en": "Romaine, parmesan and grilled chicken fillet."
    },
    "ingredients": {
      "uz": "Romaine, tovuq, parmesan, kruton, Caesar sousi",
      "ru": "Ромэн, курица, пармезан, крутоны, соус Цезарь",
      "en": "Romaine, chicken, parmesan, croutons, Caesar dressing"
    }
  },
  {
    "id": "burrata-and-tomato",
    "category": "salad",
    "name": "Burrata & Tomato",
    "price": 92000,
    "weight": "260 g",
    "kcal": 470,
    "hot": false,
    "text": {
      "uz": "Burrata, pomidor va bazilik bilan yengil starter.",
      "ru": "Лёгкая закуска: буррата, томаты и базилик.",
      "en": "A light starter of burrata, tomato and basil."
    },
    "ingredients": {
      "uz": "Burrata, pomidor, bazilik, pesto, zaytun moyi",
      "ru": "Буррата, томаты, базилик, песто, оливковое масло",
      "en": "Burrata, tomato, basil, pesto, olive oil"
    }
  },
  {
    "id": "bruschetta",
    "category": "salad",
    "name": "Bruschetta",
    "price": 49000,
    "weight": "180 g",
    "kcal": 310,
    "hot": false,
    "text": {
      "uz": "Pomidor, bazilik va sarimsoqli qarsildoq non.",
      "ru": "Хрустящий хлеб с томатами, базиликом и чесноком.",
      "en": "Crisp bread with tomato, basil and garlic."
    },
    "ingredients": {
      "uz": "Ciabatta, pomidor, bazilik, sarimsoq, zaytun moyi",
      "ru": "Чиабатта, томаты, базилик, чеснок, оливковое масло",
      "en": "Ciabatta, tomato, basil, garlic, olive oil"
    }
  },
  {
    "id": "beef-carpaccio",
    "category": "salad",
    "name": "Beef Carpaccio",
    "price": 109000,
    "weight": "170 g",
    "kcal": 290,
    "hot": false,
    "text": {
      "uz": "Yupqa kesilgan mol go‘shti, parmesan va rukola bilan.",
      "ru": "Тонко нарезанная говядина с пармезаном и рукколой.",
      "en": "Thinly sliced beef with parmesan and rocket."
    },
    "ingredients": {
      "uz": "Mol go‘shti, parmesan, rukola, kapers, zaytun moyi",
      "ru": "Говядина, пармезан, руккола, каперсы, оливковое масло",
      "en": "Beef, parmesan, rocket, capers, olive oil"
    }
  },
  {
    "id": "tiramisu",
    "category": "dessert",
    "name": "Tiramisu",
    "price": 54000,
    "weight": "180 g",
    "kcal": 430,
    "hot": false,
    "text": {
      "uz": "Mascarpone va espresso bilan klassik italyan deserti.",
      "ru": "Классический итальянский десерт с маскарпоне и эспрессо.",
      "en": "The classic Italian dessert with mascarpone and espresso."
    },
    "ingredients": {
      "uz": "Mascarpone, espresso, savoiardi, kakao",
      "ru": "Маскарпоне, эспрессо, савоярди, какао",
      "en": "Mascarpone, espresso, savoiardi, cocoa"
    }
  },
  {
    "id": "new-york-cheesecake",
    "category": "dessert",
    "name": "New York Cheesecake",
    "price": 59000,
    "weight": "190 g",
    "kcal": 510,
    "hot": false,
    "text": {
      "uz": "Vanilli krem pishloq va berry sousi bilan.",
      "ru": "Ванильный чизкейк с ягодным соусом.",
      "en": "Vanilla cheesecake with berry sauce."
    },
    "ingredients": {
      "uz": "Cream cheese, pechenye, vanil, berry sousi",
      "ru": "Сливочный сыр, печенье, ваниль, ягодный соус",
      "en": "Cream cheese, biscuit, vanilla, berry sauce"
    }
  },
  {
    "id": "chocolate-fondant",
    "category": "dessert",
    "name": "Chocolate Fondant",
    "price": 64000,
    "weight": "170 g",
    "kcal": 560,
    "hot": true,
    "text": {
      "uz": "Ichidan suyuq shokoladli iliq fondant.",
      "ru": "Тёплый фондан с жидким шоколадом внутри.",
      "en": "Warm fondant with a molten chocolate centre."
    },
    "ingredients": {
      "uz": "Qora shokolad, sariyog‘, tuxum, un, vanilli muzqaymoq",
      "ru": "Тёмный шоколад, сливочное масло, яйцо, мука, ванильное мороженое",
      "en": "Dark chocolate, butter, egg, flour, vanilla ice cream"
    }
  },
  {
    "id": "panna-cotta",
    "category": "dessert",
    "name": "Panna Cotta",
    "price": 52000,
    "weight": "180 g",
    "kcal": 360,
    "hot": false,
    "text": {
      "uz": "Vanilli panna cotta va qulupnay sousi.",
      "ru": "Ванильная панна-котта с клубничным соусом.",
      "en": "Vanilla panna cotta with strawberry sauce."
    },
    "ingredients": {
      "uz": "Qaymoq, vanil, jelatin, qulupnay sousi",
      "ru": "Сливки, ваниль, желатин, клубничный соус",
      "en": "Cream, vanilla, gelatine, strawberry sauce"
    }
  },
  {
    "id": "espresso-tonic",
    "category": "drink",
    "name": "Espresso Tonic",
    "price": 36000,
    "weight": "300 ml",
    "kcal": 70,
    "hot": false,
    "text": {
      "uz": "Sovuq tonic va ikki shot espresso.",
      "ru": "Холодный тоник и двойной эспрессо.",
      "en": "Cold tonic with a double shot of espresso."
    },
    "ingredients": {
      "uz": "Espresso, tonic, muz, limon",
      "ru": "Эспрессо, тоник, лёд, лимон",
      "en": "Espresso, tonic, ice, lemon"
    }
  },
  {
    "id": "virgin-mojito",
    "category": "drink",
    "name": "Virgin Mojito",
    "price": 42000,
    "weight": "400 ml",
    "kcal": 120,
    "hot": false,
    "text": {
      "uz": "Alkogolsiz, yalpiz va laym bilan tetiklantiruvchi ichimlik.",
      "ru": "Освежающий безалкогольный напиток с мятой и лаймом.",
      "en": "A refreshing alcohol-free drink with mint and lime."
    },
    "ingredients": {
      "uz": "Laym, yalpiz, soda, shakar siropi, muz",
      "ru": "Лайм, мята, содовая, сахарный сироп, лёд",
      "en": "Lime, mint, soda, sugar syrup, ice"
    }
  },
  {
    "id": "passion-fruit-lemonade",
    "category": "drink",
    "name": "Passion Fruit Lemonade",
    "price": 46000,
    "weight": "400 ml",
    "kcal": 150,
    "hot": false,
    "text": {
      "uz": "Marakuya va limon bilan tropik limonad.",
      "ru": "Тропический лимонад с маракуйей и лимоном.",
      "en": "Tropical lemonade with passion fruit and lemon."
    },
    "ingredients": {
      "uz": "Marakuya, limon, soda, sirop, muz",
      "ru": "Маракуйя, лимон, содовая, сироп, лёд",
      "en": "Passion fruit, lemon, soda, syrup, ice"
    }
  },
  {
    "id": "flat-white",
    "category": "drink",
    "name": "Flat White",
    "price": 32000,
    "weight": "220 ml",
    "kcal": 130,
    "hot": true,
    "text": {
      "uz": "Ikki shot espresso va ipakdek ko‘pirtirilgan sut.",
      "ru": "Двойной эспрессо и шелковистое молоко.",
      "en": "A double espresso with silky steamed milk."
    },
    "ingredients": {
      "uz": "Espresso, sut",
      "ru": "Эспрессо, молоко",
      "en": "Espresso, milk"
    }
  }
];

export const dishById = new Map(dishes.map((d) => [d.id, d]));
