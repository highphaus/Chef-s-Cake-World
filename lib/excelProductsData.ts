import type { ProductItem } from './productsData';

type ExcelRow = [category: string, name: string, price500g: number | null, price1kg: number | null, image?: string];

const EXCEL_ROWS: ExcelRow[] = [
  ["Premium Cakes", "Milk Belgium", 625, 1150, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.jpeg"],
  ["Premium Cakes", "Lotus Biscoff", 775, 1450],
  ["Premium Cakes", "Peanut Butter", 760, 1420],
  ["Premium Cakes", "Ice-Cream Cake", 950, 1800],
  ["Premium Cakes", "Snickers Cake", 625, 1150],
  ["Premium Cakes", "Spanish Delight", 625, 1150, "/Cakes/Nutty Bubble.jpeg"],
  ["Premium Cakes", "Milky Nut Cake", 560, 1020, "/Cakes/12.jpg"],
  ["Premium Cakes", "Mexican Coffee Cake", 625, 1150, "/Cakes/Mexican coffee.jpg"],
  ["Premium Cakes", "French Nut", 615, 1130, "/Cakes/Nutty Bubble.jpeg"],
  ["Premium Cakes", "Pista Red Velvet", 550, 1000],
  ["Premium Cakes", "Nutty Fantasy", 600, 1100],
  ["Premium Cakes", "Ghee Butter Nut Crunchy", 615, 1130, "/Cakes/WhatsApp Image 2026-12-23 at 8.57.43 PM.jpeg"],
  ["Premium Cakes", "Butterscotch Crunchy", 555, 1010, "/Cakes/WhatsApp Image 2026-12-23 at 8.05.34 PM.jpeg"],
  ["Premium Cakes", "Hammer Cake", null, 1370],
  ["Premium Cakes", "Pista Nutty", 600, 1100, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM (1).jpeg"],
  ["Premium Cakes", "Choco Pista Nutty", 600, 1100, "/Cakes/6.jpg"],
  ["Premium Cakes", "Rainbow Cake", 675, 1250, "/Cakes/9.jpg.jpeg"],
  ["Premium Cakes", "Rich Almond Cake", 570, 1040, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM.jpeg"],
  ["Premium Cakes", "Chocochip", 600, 1000, "/Cakes/WhatsApp Image 2026-12-23 at 9.01.25 PM.jpeg"],
  ["Premium Cakes", "Milk Chip", 600, 1000, "/Cakes/WhatsApp Image 2026-12-23 at 9.12.19 PM.jpeg"],
  ["Premium Cakes", "Laggera", 675, 1250],
  ["Premium Cakes", "Choco French Magic", 675, 1250],
  ["Premium Cakes", "Caramel Honey", 570, 1040],
  ["Special Cakes", "Vancho", 515, 930, "/Cakes/Vancho.webp"],
  ["Special Cakes", "Red Bee", 560, 1020],
  ["Special Cakes", "Fudge Nut", 560, 1020],
  ["Special Cakes", "Boost & Honey", 535, 970],
  ["Special Cakes", "Dates & Almond", 515, 930],
  ["Special Cakes", "Kifaya", 510, 1040],
  ["Special Cakes", "Gulab Jamun Cake", 675, 1250],
  ["Special Cakes", "Rasagulla Cake", 675, 1250],
  ["Special Cakes", "Nutty Bubby", 560, 1020, "/Cakes/Nutty Bubble.jpeg"],
  ["Special Cakes", "Carrot Magic Cake", 600, 1100],
  ["Special Cakes", "Tender Coconut Cake", 640, 1180, "/Cakes/WhatsApp Image 2026-12-23 at 9.29.50 PM.jpeg"],
  ["Special Cakes", "Raffafellow", 750, 1400],
  ["Special Cakes", "Fresh Fruit Cake", 650, 1200],
  ["Special Cakes", "Eclairs Cake", 650, 1100],
  ["Special Cakes", "Ferrero Rocher", 750, 1400, "/Cakes/WhatsApp Image 2026-12-23 at 9.22.21 PM.jpeg"],
  ["Special Cakes", "Raffaello Chocolate", 750, 1400, "/Cakes/WhatsApp Image 2026-12-23 at 9.29.50 PM.jpeg"],
  ["French Pastries", "Nutella Praline", 1050, 2000],
  ["French Pastries", "Tender Coconut Mousse", 950, 1800],
  ["French Pastries", "Belgium Chocolate", 1050, 2000],
  ["French Pastries", "Dark Fantasy", 900, 1700],
  ["French Pastries", "Choco Red Velvet Cheese", 750, 1400],
  ["French Pastries", "Almond Butterscotch", 1000, 1900],
  ["French Pastries", "Fresh Mango", 900, 1700],
  ["French Pastries", "Fresh Blueberry", 900, 1700],
  ["French Pastries", "Fresh Strawberry", 900, 1700],
  ["French Pastries", "Pistachio Nut", 1050, 2000],
  ["French Pastries", "Irish Coffee", 700, 1300],
  ["French Pastries", "Ferrero Rocher", 1050, 2000],
  ["French Pastries", "German Chocolate", 1200, 2300],
  ["French Pastries", "Dark Chocolate Tiramisu", 1050, 2000],
  ["French Pastries", "Nutella Baked Cheese", 1050, 2000],
  ["French Pastries", "Russian Honey", 1050, 2000],
  ["French Pastries", "Choco Nutty Mousse", 1050, 2000],
  ["French Pastries", "Hazelnut Praline", 1050, 2000],
  ["French Pastries", "Mont Blanc", 950, 1800],
  ["French Pastries", "Pinacolada", 950, 1800],
  ["French Pastries", "Mixfruit Pastry", 950, 1800],
  ["French Pastries", "Nutella Pistachio Nut", 1300, 2500],
  ["French Pastries", "Chocolate Overload", 1300, 2500],
  ["Chocolate Cakes", "Choco Velvet", 625, 1150, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.jpeg"],
  ["Chocolate Cakes", "Choco Strawberry", 500, 900],
  ["Chocolate Cakes", "Choco Orange", 545, 990],
  ["Chocolate Cakes", "Choco Cashew", 560, 1020, "/Cakes/WhatsApp Image 2026-12-23 at 9.22.21 PM.jpeg"],
  ["Chocolate Cakes", "Choco Forest", 545, 990],
  ["Chocolate Cakes", "Choco Delight", 435, 770],
  ["Chocolate Cakes", "Choco Walnut", 550, 1000],
  ["Chocolate Cakes", "Choco Almond", 525, 950],
  ["Chocolate Cakes", "Choco Oreo", 515, 930],
  ["Chocolate Cakes", "Choco Dragon Truffle", 515, 930],
  ["Chocolate Cakes", "Swiss Chocolate", 500, 900],
  ["Chocolate Cakes", "Magic Chocolate", 570, 1040, "/Cakes/10.jpg.jpeg"],
  ["Chocolate Cakes", "Galaxy Chocolate", 625, 1150],
  ["Chocolate Cakes", "Chocolate Truffle", 515, 930, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.jpeg"],
  ["Chocolate Cakes", "Chocolate Dutch Truffle", 565, 1030, "/Cakes/10.jpg.jpeg"],
  ["Chocolate Cakes", "Choco Malai", 650, 1200],
  ["Chocolate Cakes", "Milk Chocolate Truffle", 570, 1040, "/Cakes/WhatsApp Image 2026-12-23 at 9.12.19 PM.jpeg"],
  ["Fresh Cream", "Black Forest", 370, 640, "/Cakes/black forest.jpg"],
  ["Fresh Cream", "White Forest", 385, 670, "/Cakes/White Forest.jpeg"],
  ["Fresh Cream", "Butter Scotch", 405, 710, "/Cakes/WhatsApp Image 2026-12-23 at 8.05.34 PM.jpeg"],
  ["Fresh Cream", "Royal Butter Scotch", 435, 770],
  ["Fresh Cream", "Choco Butter Scotch", 450, 800, "/Cakes/WhatsApp Image 2026-12-23 at 8.57.43 PM.jpeg"],
  ["Fresh Cream", "Red Velvet", 560, 1040, "/Cakes/11.jpg.jpeg"],
  ["Fresh Cream", "Choco Red Velvet", 600, 1100, "/Cakes/11.jpg.jpeg"],
  ["Fresh Cream", "German Black Forest", 435, 770],
  ["Fresh Cream", "Honey Almond", 425, 750],
  ["Fresh Cream", "Classic Vanilla", 405, 710, "/Cakes/WhatsApp Image 2026-12-23 at 9.29.50 PM.jpeg"],
  ["Fresh Cream", "White Truffle", 475, 850, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM.jpeg"],
  ["Fruit Flavoured", "Mango", 460, 820, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.43 PM (3).jpeg"],
  ["Fruit Flavoured", "Pineapple", 460, 820, "/Cakes/WhatsApp Image 2026-12-23 at 9.18.19 PM.jpeg"],
  ["Fruit Flavoured", "Kiwi", 460, 820],
  ["Fruit Flavoured", "Green Apple", 460, 820],
  ["Fruit Flavoured", "Litchi", 460, 820, "/Cakes/11.jpg.jpeg"],
  ["Fruit Flavoured", "Blue Berry", 460, 820],
  ["Fruit Flavoured", "Passion Fruit", 460, 820],
  ["Fruit Flavoured", "Orange", 460, 820],
  ["Fruit Flavoured", "Strawberry", 460, 820, "/Cakes/11.jpg.jpeg"],
  ["Fruit Flavoured", "Black Berry", 460, 820],
  ["Eggless Cakes", "White Forest", 435, 770, "/Cakes/White Forest.jpeg"],
  ["Eggless Cakes", "Black Forest", 420, 740, "/Cakes/black forest.jpg"],
  ["Eggless Cakes", "Butterscotch", 455, 810],
  ["Eggless Cakes", "Royal Butter Scotch", 485, 870],
  ["Eggless Cakes", "Chocolate Truffle", 565, 1030, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.jpeg"],
  ["Eggless Cakes", "Fruit Flavour Cake", 510, 920, "/Cakes/9.jpg.jpeg"],
  ["Eggless Cakes", "Rich Chocolate", 675, 1250],
  ["Eggless Cakes", "Milky Nut Cake", 625, 1150, "/Cakes/12.jpg"],
  ["Eggless Cakes", "Mexican Coffee", 675, 1250, "/Cakes/Mexican coffee.jpg"],
  ["Eggless Cakes", "Spanish Delight", 675, 1250, "/Cakes/Nutty Bubble.jpeg"],
  ["Eggless Cakes", "Tender Coconut Cake", 675, 1250, "/Cakes/WhatsApp Image 2026-12-23 at 9.29.50 PM.jpeg"],
  ["Eggless Cakes", "Milk Belgium", 675, 1250, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.jpeg"],
  ["Eggless Cakes", "Chocolate Dutch Truffle", 615, 1130, "/Cakes/10.jpg.jpeg"],
  ["Eggless Cakes", "Choco Almond", 600, 1100],
  ["Eggless Cakes", "Magic Chocolate", 600, 1100],
  ["Eggless Cakes", "Choco Dragon Truffle", 675, 1250],
  ["Eggless Cakes", "Choco Crunchy", 675, 1250],
  ["Eggless Cakes", "Classic Vanilla", 455, 810],
  ["Eggless Cakes", "Payasam Cake", 600, 1100],
  ["Eggless Cakes", "Rich Almond", 620, 1140, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM.jpeg"],
  ["French Cheesecake", "Mango Cheese Cake", null, 1700, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.43 PM (3).jpeg"],
  ["French Cheesecake", "Strawberry Cheese Cake", null, 1700, "/Cakes/11.jpg.jpeg"],
  ["French Cheesecake", "Blueberry Cheesecake", null, 1700],
  ["French Cheesecake", "Chocolate Cheese Cake", null, 1700, "/Cakes/10.jpg.jpeg"],
  ["French Cheesecake", "Pineapple Cheese Cake", null, 1700, "/Cakes/WhatsApp Image 2026-12-23 at 9.18.19 PM.jpeg"],
  ["French Cheesecake", "Oreo Cheese Cake", null, 1700],
  ["French Cheesecake", "Velvet Cheese Cake", null, 1800, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM.jpeg"],
  ["French Cheesecake", "Dubai Viral Cheese", null, 2500],
  ["New Cakes", "Choco Pistachio Kunafa", 775, 1450, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM (1).jpeg"],
  ["New Cakes", "Choco Crunchy", 625, 1150],
  ["New Cakes", "Choco Rocks", 775, 1450],
  ["New Cakes", "Italian French", 625, 1150],
  ["New Cakes", "Caramel Toffee", 575, 1050],
  ["New Cakes", "Italian Fudge", 625, 1150, "/Cakes/Italian fudge.jpeg"],
  ["New Cakes", "Hazelnut", 675, 1250, "/Cakes/10.jpg.jpeg"],
  ["New Cakes", "Mexican Coffee", 625, 1150, "/Cakes/Mexican coffee.jpg"],
  ["New Cakes", "Arabian Delight", 675, 1250],
  ["New Cakes", "Payasam Cake", 600, 1100],
  ["New Cakes", "Ghee Choco Nut", 650, 1200],
  ["New Cakes", "Choco Caramel Feuilletine", 660, 1200, "/Cakes/WhatsApp Image 2026-12-23 at 8.57.43 PM.jpeg"],
  ["New Cakes", "Choco Nutella Oreo", 660, 1150],
  ["New Cakes", "Honey Nut", 600, 1150],
  ["New Cakes", "Choco Fudge", 650, 1200, "/Cakes/10.jpg.jpeg"],
  ["Pies", "Butterscotch Flan", null, 1200],
  ["Pies", "Dates Pie", null, 1300],
  ["Pies", "Walnut Pie", null, 1500],
  ["Pies", "Cashewnut Pie", null, 1200],
  ["Pies", "Choco Banana Pie", null, 1300],
  ["Pies", "Pistachio Pie", null, 1500],
  ["Pies", "Chocochip Pie", null, 1300, "/Cakes/WhatsApp Image 2026-12-23 at 9.01.25 PM.jpeg"],
  ["Pies", "Milkchip Pie", null, 1300],
  ["New Cakes", "Glossy Caramel Peanut Crunch Cake", 675, 1250, "/Cakes/4.jpg"],
  ["New Cakes", "Glossy Caramel Chocolate Cake", 650, 1200, "/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.jpeg"],
  ["New Cakes", "Glossy Marbled Cake with Floral Garnish", 675, 1250, "/Cakes/3.jpg"]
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
  'Pies': ['pies', 'pies', 'cake'],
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

const slugify = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function buildProductDetails(cat: string, name: string, p500: number | null, p1k: number | null) {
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
  if (low.includes('coconut') || low.includes('raffa') || low.includes('pinacolada')) ingredients.push('Tender Coconut & Shredded Coconut');
  if (['butterscotch', 'butter scotch', 'caramel', 'toffee', 'flan'].some((k) => low.includes(k))) ingredients.push('Golden Caramel & Butterscotch Praline');
  if (low.includes('honey')) ingredients.push('Pure Golden Honey');
  if (low.includes('boost')) ingredients.push('Malted Cocoa & Honey Glaze');
  if (low.includes('dates')) ingredients.push('Arabian Dates');
  if (low.includes('gulab jamun') || low.includes('rasagulla') || low.includes('payasam')) ingredients.push('Traditional Indian Mithai & Cardamom');
  if (low.includes('carrot')) ingredients.push('Fresh Grated Carrot & Warm Spices');
  if (low.includes('ghee')) ingredients.push('Pure Clarified Ghee');
  if (low.includes('kunafa')) ingredients.push('Crispy Kataifi Kunafa & Pistachio Cream');
  if (low.includes('ice-cream') || low.includes('ice cream')) ingredients.push('Chilled Dessert Ice-Cream Layer');
  for (const [kw, label] of FRUIT_KEYWORDS) {
    if (low.includes(kw) && !ingredients.includes(label)) ingredients.push(label);
  }

  if (ingredients.length === 0) ingredients.push('Fresh Whipped Dairy Cream', 'Artisanal Bakery Sponge');
  else ingredients.push('Fresh Dairy Cream');

  const sizeNote = p500 !== null && p1k !== null ? '500g and 1 kg celebration sizes' : '1 kg celebration size';
  let description = `Premium celebration ${name} baked fresh to order with gourmet layers and decadent frosting in ${sizeNote}.`;
  if (cat === 'French Pastries') description = `Signature ${name} crafted in our French Pastries kitchen with rich layered cream and couverture finish, available in ${sizeNote}.`;
  else if (cat === 'French Cheesecake') description = `Velvety French-style ${name} set on a crisp butter biscuit base with smooth cream cheese richness (${sizeNote}).`;
  else if (cat === 'Pies') description = `Golden baked ${name} filled with rich house-prepared filling and crisp pastry crust (${sizeNote}).`;
  else if (cat === 'Eggless Cakes') description = `100% pure vegetarian Eggless ${name} baked fresh with soft sponge and creamy frosting in ${sizeNote}.`;
  else if (cat === 'Fruit Flavoured') description = `Light, refreshing ${name} fruit-flavoured fresh cream cake layered over soft vanilla sponge in ${sizeNote}.`;
  else if (cat === 'Fresh Cream') description = `Classic bakery-fresh ${name} layered with airy whipped dairy cream and delicate sponge in ${sizeNote}.`;
  else if (cat === 'Chocolate Cakes') description = `Indulgent ${name} crafted with rich cocoa sponge and smooth chocolate ganache in ${sizeNote}.`;
  else if (cat === 'New Cakes') description = `Chef-curated new creation: ${name}, blending gourmet textures and rich cream layers in ${sizeNote}.`;
  else if (cat === 'Special Cakes') description = `Specialty handcrafted ${name} finished with signature gourmet toppings and balanced sweetness in ${sizeNote}.`;

  return { sub, ingredients, allergens, description };
}

const seenSlugs = new Set<string>();

export const EXCEL_PRODUCTS: ProductItem[] = EXCEL_ROWS.map(([cat, name, p500, p1k, customImage], i) => {
  const idx = i + 1;
  const [catSlug, , itemType] = CAT_META[cat] || ['premium-cakes', 'premium-cakes', 'cake'];
  const { sub, ingredients, allergens, description } = buildProductDetails(cat, name, p500, p1k);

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
  if (p500 !== null) {
    availableWeights.push('500g');
    weightPrices['500g'] = p500;
  }
  if (p1k !== null) {
    availableWeights.push('1 kg');
    weightPrices['1 kg'] = p1k;
  }

  const flavour = cat === 'Fruit Flavoured' && !name.toLowerCase().includes('cake') ? `${name} Cream` : name;

  return {
    _id: `excel-${String(idx).padStart(3, '0')}`,
    name,
    slug,
    description,
    category: { slug: catSlug, name: cat },
    subcategorySlug: sub,
    basePrice: p500 !== null ? p500 : (p1k || 0),
    weightPrices,
    images: customImage ? [customImage] : [],
    availableWeights,
    availableFlavours: [flavour],
    egglessAvailable: true,
    eggOptionAvailable: cat !== 'Eggless Cakes',
    ingredients,
    allergens,
    preparationTimeHours: cat === 'French Pastries' ? 2 : 3,
    isBestSeller: Boolean(customImage) || idx <= 12 || ((cat === 'Premium Cakes' || cat === 'New Cakes') && idx % 3 === 0) || (cat === 'French Pastries' && idx <= 48),
    isFeatured: Boolean(customImage) || idx % 2 === 1,
    averageRating: customImage ? 4.95 : idx % 3 === 0 ? 4.8 : idx % 2 === 0 ? 4.9 : 4.85,
    reviewCount: 24 + ((idx * 7) % 65),
    itemType,
  };
});
