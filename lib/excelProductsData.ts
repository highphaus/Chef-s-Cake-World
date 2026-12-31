import type { ProductItem } from './productsData';

type PlumWeights = {
  p400g: number;
  p800g: number;
  p1kg: number;
  piece: number;
};

type ExcelRow =
  | [category: string, name: string, price500g: number | null, price1kg: number | null, image?: string]
  | [category: string, name: string, plumPrices: PlumWeights, _unused: null, image?: string];

const EXCEL_ROWS: ExcelRow[] = [
  // Special Cakes (Sheet 2)
  ["Special Cakes", "Vancho", 515, 930, "/Cakes/Vancho.webp"],
  ["Special Cakes", "Red Bee", 560, 1020],
  ["Special Cakes", "Fudge Nut", 560, 1020],
  ["Special Cakes", "Boost & Honey", 535, 970],
  ["Special Cakes", "Dates & Almond", 515, 930],
  ["Special Cakes", "Kifaya", 510, 1040],
  ["Special Cakes", "Gulab Jamun Cake", 675, 1250],
  ["Special Cakes", "Rasagulla Cake", 675, 1250],
  ["Special Cakes", "Nutty Bubby", 560, 1020, "/Cakes/Nutty Bubble.webp"],
  ["Special Cakes", "Carrot Magic Cake", 600, 1100],
  ["Special Cakes", "Tender Coconut Cake", 640, 1180, "/Cakes/WhatsApp Image 2026-12-23 at 9.29.50 PM.webp"],
  ["Special Cakes", "Raffafellow", 750, 1400],
  ["Special Cakes", "Fresh Fruit Cake", 650, 1200],
  ["Special Cakes", "Eclairs Cake", 650, 1100],
  ["Special Cakes", "Ferrero Rocher", 750, 1400, "/Cakes/WhatsApp Image 2026-12-23 at 9.22.21 PM.webp"],
  ["Special Cakes", "Raffaello Chocolate", 750, 1400],

  // Premium Cakes (Sheet 4)
  ["Premium Cakes", "Milk Belgium", 625, 1150, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.webp"],
  ["Premium Cakes", "Lotus Biscoff", 775, 1450],
  ["Premium Cakes", "Peanut Butter", 760, 1420],
  ["Premium Cakes", "Ice-Cream Cake", 950, 1800],
  ["Premium Cakes", "Snickers Cake", 625, 1150],
  ["Premium Cakes", "Spanish Delight", 625, 1150],
  ["Premium Cakes", "Milky Nut Cake", 560, 1020, "/Cakes/12.webp"],
  ["Premium Cakes", "Mexican Coffee Cake", 625, 1150, "/Cakes/Mexican coffee.webp"],
  ["Premium Cakes", "French Nut", 615, 1130],
  ["Premium Cakes", "Pista Red Velvet", 550, 1000],
  ["Premium Cakes", "Nutty Fantasy", 600, 1100],
  ["Premium Cakes", "Ghee Butter Nut Crunchy", 615, 1130],
  ["Premium Cakes", "Butterscotch Crunchy", 555, 1010, "/Cakes/WhatsApp Image 2026-12-23 at 8.05.34 PM.webp"],
  ["Premium Cakes", "Hammer Cake", null, 1370],
  ["Premium Cakes", "Pista Nutty", 600, 1100, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM (1).webp"],
  ["Premium Cakes", "Choco Pista Nutty", 600, 1100, "/Cakes/6.webp"],
  ["Premium Cakes", "Rainbow Cake", 675, 1250, "/Cakes/9.jpg.webp"],
  ["Premium Cakes", "Rich Almond Cake", 570, 1040, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM.webp"],
  ["Premium Cakes", "Chocochip", 600, 1000, "/Cakes/WhatsApp Image 2026-12-23 at 9.01.25 PM.webp"],
  ["Premium Cakes", "Milk Chip", 600, 1000],
  ["Premium Cakes", "Laggera", 675, 1250],
  ["Premium Cakes", "Choco French Magic", 675, 1250],
  ["Premium Cakes", "Caramel Honey", 570, 1040],

  // Chocolate Cakes (Sheet 5)
  ["Chocolate Cakes", "Choco Velvet", 625, 1150],
  ["Chocolate Cakes", "Choco Strawberry", 500, 900],
  ["Chocolate Cakes", "Choco Orange", 545, 990],
  ["Chocolate Cakes", "Choco Cashew", 560, 1020],
  ["Chocolate Cakes", "Choco Forest", 545, 990],
  ["Chocolate Cakes", "Choco Delight", 435, 770],
  ["Chocolate Cakes", "Choco Walnut", 550, 1000],
  ["Chocolate Cakes", "Choco Almond", 525, 950],
  ["Chocolate Cakes", "Choco Oreo", 515, 930],
  ["Chocolate Cakes", "Choco Dragon Truffle", 515, 930],
  ["Chocolate Cakes", "Swiss Chocolate", 500, 900],
  ["Chocolate Cakes", "Magic Chocolate", 570, 1040],
  ["Chocolate Cakes", "Galaxy Chocolate", 625, 1150],
  ["Chocolate Cakes", "Chocolate Truffle", 515, 930],
  ["Chocolate Cakes", "Chocolate Dutch Truffle", 565, 1030, "/Cakes/10.jpg.webp"],
  ["Chocolate Cakes", "Choco Malai", 650, 1200],
  ["Chocolate Cakes", "Milk Chocolate Truffle", 570, 1040, "/Cakes/WhatsApp Image 2026-12-23 at 9.12.19 PM.webp"],

  // Fruit Flavoured (Sheet 6)
  ["Fruit Flavoured", "Mango", 460, 820, "/Cakes/Mango.webp"],
  ["Fruit Flavoured", "Pineapple", 460, 820, "/Cakes/WhatsApp Image 2026-12-23 at 9.18.19 PM.webp"],
  ["Fruit Flavoured", "Kiwi", 460, 820],
  ["Fruit Flavoured", "Green Apple", 460, 820],
  ["Fruit Flavoured", "Litchi", 460, 820],
  ["Fruit Flavoured", "Blue Berry", 460, 820],
  ["Fruit Flavoured", "Passion Fruit", 460, 820],
  ["Fruit Flavoured", "Orange", 460, 820],
  ["Fruit Flavoured", "Strawberry", 460, 820, "/Cakes/11.jpg.webp"],
  ["Fruit Flavoured", "Black Berry", 460, 820],

  // Fresh Cream (Sheet 7)
  ["Fresh Cream", "Black Forest", 370, 640, "/Cakes/black forest.webp"],
  ["Fresh Cream", "White Forest", 385, 670, "/Cakes/White Forest.webp"],
  ["Fresh Cream", "Butter Scotch", 405, 710],
  ["Fresh Cream", "Royal Butter Scotch", 435, 770],
  ["Fresh Cream", "Choco Butter Scotch", 450, 800, "/Cakes/WhatsApp Image 2026-12-23 at 8.57.43 PM.webp"],
  ["Fresh Cream", "Red Velvet", 560, 1040, "/Cakes/Red Velvet.webp"],
  ["Fresh Cream", "Choco Red Velvet", 600, 1100],
  ["Fresh Cream", "German Black Forest", 435, 770],
  ["Fresh Cream", "Honey Almond", 425, 750],
  ["Fresh Cream", "Classic Vanilla", 405, 710],
  ["Fresh Cream", "White Truffle", 475, 850],

  // New Cakes (Sheet 8)
  ["New Cakes", "Choco Pistachio Kunafa", 775, 1450],
  ["New Cakes", "Choco Crunchy", 625, 1150],
  ["New Cakes", "Choco Rocks", 775, 1450],
  ["New Cakes", "Italian French", 625, 1150],
  ["New Cakes", "Caramel Toffee", 575, 1050],
  ["New Cakes", "Italian Fudge", 625, 1150, "/Cakes/Italian fudge.webp"],
  ["New Cakes", "Hazelnut", 675, 1250],
  ["New Cakes", "Mexican Coffee", 625, 1150],
  ["New Cakes", "Arabian Delight", 675, 1250],
  ["New Cakes", "Payasam Cake", 600, 1100],
  ["New Cakes", "Ghee Choco Nut", 650, 1200],
  ["New Cakes", "Choco Caramel Feuilletine", 660, 1200],
  ["New Cakes", "Choco Nutella Oreo", 660, 1150],
  ["New Cakes", "Honey Nut", 600, 1150],
  ["New Cakes", "Choco Fudge", 650, 1200],

  // French Cheesecake (Sheet 9)
  ["French Cheesecake", "Mango Cheese Cake", null, 1700],
  ["French Cheesecake", "Strawberry Cheese Cake", null, 1700],
  ["French Cheesecake", "Blueberry Cheesecake", null, 1700],
  ["French Cheesecake", "Chocolate Cheese Cake", null, 1700],
  ["French Cheesecake", "Pineapple Cheese Cake", null, 1700],
  ["French Cheesecake", "Oreo Cheese Cake", null, 1700],
  ["French Cheesecake", "Velvet Cheese Cake", null, 1800],
  ["French Cheesecake", "Dubai Viral Cheese", null, 2500],

  // Plum Cakes (Sheet 10: 1kg, 800g, 400g, Piece)
  ["Plum Cakes", "Plum Cake", { p400g: 200, p800g: 400, p1kg: 500, piece: 25 }, null, "/Cakes/Plum cake/Plum cake.webp"],
  ["Plum Cakes", "Rich Plum", { p400g: 360, p800g: 720, p1kg: 900, piece: 45 }, null, "/Cakes/Plum cake/Rich Plum.webp"],
  ["Plum Cakes", "Exotic Plum", { p400g: 400, p800g: 800, p1kg: 1000, piece: 50 }, null, "/Cakes/Plum cake/Exotic plum cake.webp"],
  ["Plum Cakes", "Plum Jealousy", { p400g: 440, p800g: 880, p1kg: 1100, piece: 55 }, null, "/Cakes/Plum cake/Jealousy.webp"],
  ["Plum Cakes", "Dates & Carrot", { p400g: 225, p800g: 450, p1kg: 560, piece: 28 }, null, "/Cakes/Plum cake/Carrot & Dates.webp"],
  ["Plum Cakes", "Rum Cake", { p400g: 240, p800g: 480, p1kg: 600, piece: 30 }, null, "/Cakes/Plum cake/Rum.webp"],
  ["Plum Cakes", "Rum & Raisins", { p400g: 280, p800g: 560, p1kg: 700, piece: 35 }, null, "/Cakes/Plum cake/Rum & Raisins.webp"],
  ["Plum Cakes", "Banana Cake", { p400g: 240, p800g: 480, p1kg: 600, piece: 30 }, null, "/Cakes/Plum cake/banana.webp"],
  ["Plum Cakes", "Pineapple Cake", { p400g: 240, p800g: 480, p1kg: 600, piece: 30 }, null, "/Cakes/Plum cake/Pineapple plum.webp"],

  // Eggless Cakes (Sheet 11)
  ["Eggless Cakes", "White Forest", 435, 770],
  ["Eggless Cakes", "Black Forest", 420, 740],
  ["Eggless Cakes", "Butterscotch", 455, 810],
  ["Eggless Cakes", "Royal Butter Scotch", 485, 870],
  ["Eggless Cakes", "Chocolate Truffle", 565, 1030],
  ["Eggless Cakes", "Fruit Flavour Cake", 510, 920],
  ["Eggless Cakes", "Rich Chocolate", 675, 1250],
  ["Eggless Cakes", "Milky Nut Cake", 625, 1150],
  ["Eggless Cakes", "Mexican Coffee", 675, 1250],
  ["Eggless Cakes", "Spanish Delight", 675, 1250],
  ["Eggless Cakes", "Tender Coconut Cake", 675, 1250],
  ["Eggless Cakes", "Milk Belgium", 675, 1250],
  ["Eggless Cakes", "Chocolate Dutch Truffle", 615, 1130],
  ["Eggless Cakes", "Choco Almond", 600, 1100],
  ["Eggless Cakes", "Magic Chocolate", 600, 1100],
  ["Eggless Cakes", "Choco Dragon Truffle", 675, 1250],
  ["Eggless Cakes", "Choco Crunchy", 675, 1250],
  ["Eggless Cakes", "Classic Vanilla", 455, 810],
  ["Eggless Cakes", "Payasam Cake", 600, 1100],
  ["Eggless Cakes", "Rich Almond", 620, 1140]
];

const CAT_META: Record<string, [slug: string, defaultSub: string, itemType: 'cake' | 'pastry']> = {
  'Premium Cakes': ['premium-cakes', 'premium-cakes', 'cake'],
  'Special Cakes': ['special-cakes', 'designer-cakes', 'cake'],
  'French Pastries': ['pastries', 'french-pastries', 'pastry'],
  'Chocolate Cakes': ['chocolate-cakes', 'chocolate-cakes', 'cake'],
  'Fresh Cream': ['fresh-cream', 'fresh-cream', 'cake'],
  'Fruit Flavoured': ['fruit-cakes', 'fruit-cakes', 'cake'],
  'Eggless Cakes': ['eggless-cakes', 'eggless-cakes', 'cake'],
  'French Cheesecake': ['cheesecakes', 'cheesecakes', 'cake'],
  'New Cakes': ['new-cakes', 'new-cakes', 'cake'],
  'Plum Cakes': ['plum-cakes', 'plum-cakes', 'cake'],
};

const FRUIT_KEYWORDS: [string, string][] = [
  ['mango', 'Mango Compote'],
  ['pineapple', 'Pineapple Compote'],
  ['kiwi', 'Kiwi Compote'],
  ['green apple', 'Green Apple Compote'],
  ['litchi', 'Litchi Compote'],
  ['blueberry', 'Blueberry Compote'],
  ['blue berry', 'Blueberry Compote'],
  ['passion fruit', 'Passion Fruit Compote'],
  ['orange', 'Orange Compote'],
  ['strawberry', 'Strawberry Compote'],
  ['blackberry', 'Blackberry Compote'],
  ['black berry', 'Blackberry Compote'],
  ['mixfruit', 'Mixed Fruit Compote'],
  ['fresh fruit', 'Seasonal Fresh Fruits Compote'],
  ['fruit', 'Seasonal Fruit Compote'],
  ['banana', 'Ripe Banana Compote'],
  ['rainbow', 'Rainbow Confetti Sponge'],
];

const FRUIT_EGGLESS_FLAVOURS = [
  'Mango Cream',
  'Pineapple Cream',
  'Kiwi Cream',
  'Green Apple Cream',
  'Litchi Cream',
  'Blueberry Cream',
  'Passion Fruit Cream',
  'Orange Cream',
  'Strawberry Cream',
  'Blackberry Cream',
];

// Separate prices for cakes available in Eggless (from official Eggless Cakes menu)
const EGGLESS_MENU_PRICES: Record<string, { p500: number; p1k: number }> = {
  'white forest': { p500: 435, p1k: 770 },
  'black forest': { p500: 420, p1k: 740 },
  butterscotch: { p500: 455, p1k: 810 },
  'butter scotch': { p500: 455, p1k: 810 },
  'royal butter scotch': { p500: 485, p1k: 870 },
  'chocolate truffle': { p500: 565, p1k: 1030 },
  'fruit flavour cake': { p500: 510, p1k: 920 },
  'rich chocolate': { p500: 675, p1k: 1250 },
  'milky nut cake': { p500: 625, p1k: 1150 },
  'mexican coffee': { p500: 675, p1k: 1250 },
  'mexican coffee cake': { p500: 675, p1k: 1250 },
  'spanish delight': { p500: 675, p1k: 1250 },
  'tender coconut cake': { p500: 675, p1k: 1250 },
  'milk belgium': { p500: 675, p1k: 1250 },
  'chocolate dutch truffle': { p500: 615, p1k: 1130 },
  'choco almond': { p500: 600, p1k: 1100 },
  'magic chocolate': { p500: 600, p1k: 1100 },
  'choco dragon truffle': { p500: 675, p1k: 1250 },
  'choco crunchy': { p500: 675, p1k: 1250 },
  'classic vanilla': { p500: 455, p1k: 810 },
  'payasam cake': { p500: 600, p1k: 1100 },
  'rich almond': { p500: 620, p1k: 1140 },
  'rich almond cake': { p500: 620, p1k: 1140 },
};

function getEgglessMenuPricing(cat: string, name: string): { p500: number; p1k: number } | null {
  if (cat === 'French Pastries' || cat === 'Plum Cakes' || cat === 'French Cheesecake') {
    return null;
  }
  if (cat === 'Fruit Flavoured') {
    return EGGLESS_MENU_PRICES['fruit flavour cake'];
  }
  const normalized = name.toLowerCase().trim().replace(/\s+/g, ' ');
  return EGGLESS_MENU_PRICES[normalized] || null;
}

const slugify = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function buildProductDetails(cat: string, name: string, p500: number | null, p1k: number | null, isPlum = false) {
  const low = name.toLowerCase();
  let sub = CAT_META[cat]?.[1] || '';
  if (cat === 'Fresh Cream') {
    if (low.includes('forest')) sub = 'black-forest-cakes';
    else if (low.includes('velvet')) sub = 'red-velvet-cakes';
    else if (low.includes('vanilla')) sub = 'vanilla-cakes';
  }

  const ingredients: string[] = [];
  const allergens: string[] = ['Dairy', 'Gluten'];
  const addAllergen = (a: string) => {
    if (!allergens.includes(a)) allergens.push(a);
  };

  if (low.includes('white forest')) {
    ingredients.push('White Chocolate Shavings', 'Sweet Cherries', 'Vanilla Sponge');
  } else if (low.includes('black forest')) {
    ingredients.push('Dark Chocolate Shavings', 'Red Cherries', 'Rich Cocoa Sponge');
  } else if (low.includes('white truffle')) {
    ingredients.push('White Chocolate Couverture', 'Whipped Ganache');
  } else if (low.includes('vancho')) {
    ingredients.push('White & Dark Chocolate Ganache', 'Vanilla & Cocoa Marble Sponge');
  } else if (['chocolate', 'choco', 'truffle', 'fudge', 'oreo', 'fantasy', 'galaxy', 'eclairs', 'nutella', 'ferrero', 'snickers', 'irish coffee', 'overload', 'hammer', 'laggera', 'kifaya'].some((k) => low.includes(k))) {
    ingredients.push('Belgian Chocolate Ganache & Cocoa Sponge');
  }

  if (['belgium', 'milk chip', 'milkchip'].some((k) => low.includes(k))) ingredients.push('Belgian Milk Couverture');
  if (low.includes('biscoff')) {
    ingredients.push('Lotus Biscoff Spread & Biscuit Crunch');
    addAllergen('Soy');
  }
  if (low.includes('peanut') || low.includes('snickers')) {
    ingredients.push('Roasted Peanuts & Caramel');
    addAllergen('Peanuts');
  }
  if (['nut', 'almond', 'pista', 'pistachio', 'cashew', 'walnut', 'hazelnut', 'ferrero', 'praline', 'nutella', 'kunafa', 'arabian', 'kifaya', 'raffa', 'spanish'].some((k) => low.includes(k))) {
    if (low.includes('pistachio') || low.includes('pista')) ingredients.push('Roasted Pistachios');
    if (low.includes('almond') || low.includes('raffa')) ingredients.push('Toasted Almonds');
    if (low.includes('cashew')) ingredients.push('Roasted Cashews');
    if (low.includes('walnut')) ingredients.push('California Walnuts');
    if (low.includes('hazelnut') || low.includes('ferrero') || low.includes('nutella') || low.includes('praline')) ingredients.push('Roasted Hazelnut Praline');
    addAllergen('Tree Nuts');
  }
  if (low.includes('red velvet') || low.includes('red bee') || low.includes('velvet')) ingredients.push('Crimson Cocoa Sponge & Cream Cheese');
  if (low.includes('cheese') || cat === 'French Cheesecake') ingredients.push('Whipped Cream Cheese & Butter Biscuit Crust');
  if (low.includes('coffee') || low.includes('tiramisu')) ingredients.push('Roasted Espresso Coffee');
  if (low.includes('coconut') || low.includes('raffa') || low.includes('pinacolodda')) ingredients.push('Tender Coconut & Shredded Coconut');
  if (['butterscotch', 'butter scotch', 'caramel', 'toffee', 'flan'].some((k) => low.includes(k))) ingredients.push('Golden Caramel & Butterscotch Praline');
  if (low.includes('honey')) ingredients.push('Pure Golden Honey');
  if (low.includes('boost')) ingredients.push('Malted Cocoa & Honey Glaze');
  if (low.includes('dates')) ingredients.push('Arabian Dates');
  if (low.includes('plum') || low.includes('rum') || low.includes('raisins')) {
    ingredients.push('Candied Citrus Peel, Soaked Raisins & Warm Spices');
    addAllergen('Tree Nuts');
  }
  if (isPlum) {
    addAllergen('Egg');
  }
  if (low.includes('gulab jamun') || low.includes('rasagulla') || low.includes('payasam')) ingredients.push('Traditional Indian Mithai & Cardamom');
  if (low.includes('carrot')) ingredients.push('Fresh Grated Carrot & Warm Spices');
  if (low.includes('ghee')) ingredients.push('Pure Clarified Ghee');
  if (low.includes('kunafa')) ingredients.push('Crispy Kataifi Kunafa & Pistachio Cream');
  if (low.includes('ice-cream') || low.includes('ice cream')) ingredients.push('Chilled Dessert Ice-Cream Layer');
  for (const [kw, label] of FRUIT_KEYWORDS) {
    if (low.includes(kw) && !ingredients.includes(label)) ingredients.push(label);
  }

  if (ingredients.length === 0) ingredients.push('Fresh Whipped Dairy Cream', 'Artisanal Bakery Sponge');
  else if (!isPlum) ingredients.push('Fresh Dairy Cream');

  const sizeNote = isPlum
    ? '1 Piece, 400g, 800g, and 1 kg celebration sizes'
    : p500 !== null && p1k !== null
    ? '500g and 1 kg celebration sizes'
    : '1 kg celebration size';

  let description = `Premium celebration ${name} baked fresh to order with gourmet layers and decadent frosting in ${sizeNote}.`;
  if (cat === 'French Pastries') description = `Signature ${name} crafted in our French Pastries kitchen with rich layered cream and couverture finish, available in ${sizeNote}.`;
  else if (cat === 'French Cheesecake') description = `Velvety French-style ${name} set on a crisp butter biscuit base with smooth cream cheese richness (${sizeNote}).`;
  else if (cat === 'Plum Cakes') description = `Rich, slow-baked ${name} studded with steeped dried fruits, nuts, and aromatic spices, available in ${sizeNote}.`;
  else if (cat === 'Eggless Cakes') description = `100% pure vegetarian Eggless ${name} baked fresh with soft sponge and creamy frosting in ${sizeNote}.`;
  else if (cat === 'Fruit Flavoured') description = `Light, refreshing ${name} fruit-flavoured fresh cream cake layered over soft vanilla sponge in ${sizeNote}.`;
  else if (cat === 'Fresh Cream') description = `Classic bakery-fresh ${name} layered with airy whipped dairy cream and delicate sponge in ${sizeNote}.`;
  else if (cat === 'Chocolate Cakes') description = `Indulgent ${name} crafted with rich cocoa sponge and smooth chocolate ganache in ${sizeNote}.`;
  else if (cat === 'New Cakes') description = `Chef-curated new creation: ${name}, blending gourmet textures and rich cream layers in ${sizeNote}.`;
  else if (cat === 'Special Cakes') description = `Specialty handcrafted ${name} finished with signature gourmet toppings and balanced sweetness in ${sizeNote}.`;

  return { sub, ingredients, allergens, description };
}

const seenSlugs = new Set<string>();

export const EXCEL_PRODUCTS: ProductItem[] = EXCEL_ROWS.map((row, i) => {
  const idx = i + 1;
  const cat = row[0];
  const name = row[1];
  const priceCol1 = row[2];
  const priceCol2 = row[3];
  const customImage = row[4];

  const isPlum = typeof priceCol1 === 'object' && priceCol1 !== null;
  const p500 = isPlum ? null : priceCol1;
  const p1k = isPlum ? priceCol1.p1kg : priceCol2;

  const [catSlug, , itemType] = CAT_META[cat] || ['premium-cakes', 'premium-cakes', 'cake'];
  const { sub, ingredients, allergens, description } = buildProductDetails(cat, name, p500, p1k, isPlum);

  const baseSlug = slugify(name);
  let slug = baseSlug;
  if (cat === 'Eggless Cakes') {
    slug = baseSlug.startsWith('eggless-') ? baseSlug : `eggless-${baseSlug}`;
  } else if (cat === 'French Pastries' && seenSlugs.has(baseSlug)) {
    slug = `${baseSlug}-french-pastry`;
  } else if (seenSlugs.has(baseSlug)) {
    slug = `${baseSlug}-${catSlug}`;
  }
  seenSlugs.add(slug);

  const availableWeights: string[] = [];
  const weightPrices: Record<string, number> = {};
  let basePrice = 0;

  if (isPlum) {
    availableWeights.push('400g', '800g', '1 kg', '1 Piece');
    weightPrices['400g'] = priceCol1.p400g;
    weightPrices['800g'] = priceCol1.p800g;
    weightPrices['1 kg'] = priceCol1.p1kg;
    weightPrices['1 Piece'] = priceCol1.piece;
    basePrice = priceCol1.p400g;
  } else {
    if (p500 !== null) {
      availableWeights.push('500g');
      weightPrices['500g'] = p500;
    }
    if (p1k !== null) {
      availableWeights.push('1 kg');
      weightPrices['1 kg'] = p1k;
    }
    basePrice = p500 !== null ? p500 : (p1k || 0);
  }

  const flavour = cat === 'Fruit Flavoured' && !name.toLowerCase().includes('cake') ? `${name} Cream` : name;
  const egglessMenu = getEgglessMenuPricing(cat, name);
  const isDedicatedEggless = cat === 'Eggless Cakes';
  const hasEgglessOption = isDedicatedEggless || Boolean(egglessMenu);
  const finalAllergens = hasEgglessOption ? allergens : allergens.includes('Egg') ? allergens : [...allergens, 'Egg'];
  const egglessWeightPrices = egglessMenu
    ? { '500g': egglessMenu.p500, '1 kg': egglessMenu.p1k }
    : undefined;
  const flavoursList =
    isDedicatedEggless && name.toLowerCase().includes('fruit flavour')
      ? FRUIT_EGGLESS_FLAVOURS
      : [flavour];

  return {
    _id: `excel-${String(idx).padStart(3, '0')}`,
    name,
    slug,
    description,
    category: { slug: catSlug, name: cat },
    subcategorySlug: sub,
    basePrice,
    weightPrices,
    ...(egglessMenu ? { egglessBasePrice: egglessMenu.p500, egglessWeightPrices } : {}),
    images: customImage ? [customImage] : [],
    availableWeights,
    availableFlavours: flavoursList,
    egglessAvailable: isPlum ? false : hasEgglessOption,
    eggOptionAvailable: !isDedicatedEggless,
    ingredients,
    allergens: finalAllergens,
    preparationTimeHours: cat === 'French Pastries' ? 2 : 3,
    isBestSeller: Boolean(customImage) || idx <= 12 || ((cat === 'Premium Cakes' || cat === 'New Cakes') && idx % 3 === 0) || (cat === 'French Pastries' && idx <= 24),
    isFeatured: Boolean(customImage) || idx % 2 === 1,
    averageRating: customImage ? 4.95 : idx <= 16 ? 4.9 : 4.8,
    reviewCount: customImage ? 95 - (idx % 15) : Math.max(20, 80 - Math.floor(idx / 3)),
    itemType,
  };
});
