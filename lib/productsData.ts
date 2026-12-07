export interface ProductItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: {
    name: string;
    slug: string;
  };
  basePrice: number;
  images: string[];
  availableWeights: string[];
  availableFlavours: string[];
  egglessAvailable: boolean;
  eggOptionAvailable?: boolean;
  ingredients?: string[];
  allergens?: string[];
  preparationTimeHours?: number;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isActive?: boolean;
  averageRating: number;
  reviewCount: number;
  itemType: 'cake' | 'pastry' | 'sweet';
  availableBranches?: string[];
}

export interface CategoryItem {
  name: string;
  slug: string;
  description: string;
  image: string;
  icon?: string;
  displayOrder: number;
  badge?: string;
}

export const MASTER_CATEGORIES: CategoryItem[] = [
  {
    name: 'Fresh Cream Cake',
    slug: 'fresh-cream-cakes',
    description: 'Light, soft sponge cakes layered with fresh whipped dairy cream.',
    image: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
    icon: '',
    displayOrder: 1,
    badge: 'Fresh Daily',
  },
  {
    name: 'Fruit Cake',
    slug: 'fruit-cakes',
    description: 'Fresh seasonal fruit and berry cakes with smooth light cream.',
    image: '/hero section/c3704644895e682030e64e6b28158764.jpg',
    icon: '',
    displayOrder: 2,
    badge: 'Fresh Fruit',
  },
  {
    name: 'CheeseCake',
    slug: 'cheesecakes',
    description: 'Creamy baked cheesecakes topped with blueberry, biscoff, and berries.',
    image: '/Cakes/DSC_3157.JPG',
    icon: '',
    displayOrder: 3,
    badge: 'Customer Favorite',
  },
  {
    name: 'Premium Cake',
    slug: 'premium-cakes',
    description: 'Rich Belgian dark chocolate, hazelnut, and special celebration cakes.',
    image: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
    icon: '',
    displayOrder: 4,
    badge: 'Popular',
  },
  {
    name: 'Chocolate Truffle',
    slug: 'chocolate-cakes',
    description: 'Single-origin 70% Callebaut chocolate ganache and rich truffle cakes.',
    image: '/Cakes/DSC_3142.JPG',
    icon: '',
    displayOrder: 5,
    badge: 'Best Seller',
  },
  {
    name: 'Red Velvet',
    slug: 'red-velvet-cakes',
    description: 'Velvety crimson cocoa sponge layered with smooth cream cheese frosting.',
    image: '/Cakes/DSC_3121.JPG',
    icon: '',
    displayOrder: 6,
  },
  {
    name: 'Butterscotch & Nuts',
    slug: 'butterscotch-cakes',
    description: 'Crunchy golden butterscotch praline, roasted cashews, and caramel glaze cakes.',
    image: '/Cakes/DSC_3105.JPG',
    icon: '',
    displayOrder: 7,
  },
  {
    name: 'White & Black Forest',
    slug: 'forest-cakes',
    description: 'Classic cream, dark & white chocolate shavings, and sweet cherry cakes.',
    image: '/Cakes/DSC_3167.JPG',
    icon: '',
    displayOrder: 8,
  },
  {
    name: 'Birthday Cakes',
    slug: 'birthday-cakes',
    description: 'Rainbow swirl, photo cakes, and handcrafted birthday celebration favorites.',
    image: '/Cakes/DSC_3130.JPG',
    icon: '',
    displayOrder: 9,
  },
  {
    name: '100% Pure Eggless',
    slug: 'eggless-cakes',
    description: '100% vegetarian eggless cakes baked fresh in our separate kitchen.',
    image: '/Cakes/DSC_3133.JPG',
    icon: '',
    displayOrder: 10,
  },
  {
    name: 'Wedding & Tier Cakes',
    slug: 'wedding-cakes',
    description: 'Architectural multi-tier wedding and milestone anniversary centerpieces.',
    image: '/Cakes/DSC_3147.JPG',
    icon: '',
    displayOrder: 11,
  },
  {
    name: 'Pastries',
    slug: 'pastries',
    description: 'Freshly made single pastry slices layered with chocolate and cream.',
    image: '/Pastries/DSC_3185.JPG',
    icon: '',
    displayOrder: 12,
  },
];

export const MASTER_PRODUCTS: ProductItem[] = [
  // ==========================================
  // PASTRIES (Fresh Individual Slices)
  // ==========================================
  {
    _id: 'pastry-01',
    name: 'Belgian Chocolate Truffle Pastry',
    slug: 'signature-belgian-chocolate-truffle-pastry',
    description: 'Moist dark chocolate sponge layered with smooth Belgian chocolate cream and rich cocoa glaze.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 129,
    images: [
      '/Pastries/DSC_3185.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['Belgian Dark Truffle', 'Dutch Milk Chocolate'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['70% Belgian Dark Chocolate', 'Dutch Cocoa', 'Heavy Dairy Cream', 'Brown Cane Sugar'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.95,
    reviewCount: 182,
    itemType: 'pastry',
  },
  {
    _id: 'pastry-02',
    name: 'Red Velvet Cream Cheese Pastry',
    slug: 'red-velvet-cream-cheese-pastry',
    description: 'Soft red velvet and vanilla sponge layered with fresh whipped cream cheese and marbled glaze.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 139,
    images: [
      '/Pastries/DSC_3183.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['Classic Cream Cheese', 'White Chocolate Cream'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Cream Cheese', 'Cocoa Butter', 'Fresh Buttermilk', 'Natural Vanilla'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.89,
    reviewCount: 145,
    itemType: 'pastry',
  },
  {
    _id: 'pastry-03',
    name: 'White Forest Cherry Pastry',
    slug: 'white-forest-cherry-pastry',
    description: 'Light vanilla sponge layered with whipped dairy cream, white chocolate flakes, and a red cherry on top.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 119,
    images: [
      '/Pastries/DSC_3168.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['Classic White Forest'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['White Chocolate Flakes', 'Fresh Whipped Cream', 'Vanilla Sponge', 'Sweet Cherries'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.92,
    reviewCount: 96,
    itemType: 'pastry',
  },
  {
    _id: 'pastry-04',
    name: 'Caramel Nut Crunch Pastry',
    slug: 'caramel-almond-crunch-pastry',
    description: 'Soft sponge layered with smooth butterscotch cream, golden caramel glaze, and roasted crushed nuts.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 149,
    images: [
      '/Pastries/DSC_3189.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['Caramel Nut Crunch'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Golden Caramel', 'Roasted Cashews & Almonds', 'Fresh Cream', 'Vanilla Sponge'],
    allergens: ['Dairy', 'Gluten', 'Nuts'],
    preparationTimeHours: 1,
    isBestSeller: true,
    isFeatured: false,
    averageRating: 4.96,
    reviewCount: 110,
    itemType: 'pastry',
  },
  {
    _id: 'pastry-05',
    name: 'German Black Forest Pastry',
    slug: 'german-black-forest-gateau-pastry',
    description: 'Classic chocolate sponge layered with fresh whipped cream, dark chocolate curls, and a juicy cherry.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 119,
    images: [
      '/Pastries/DSC_3174.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['Classic Black Forest'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Dark Cherries', 'Dark Chocolate Curls', 'Fresh Heavy Cream', 'Cocoa Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: true,
    isFeatured: false,
    averageRating: 4.86,
    reviewCount: 88,
    itemType: 'pastry',
  },
  {
    _id: 'pastry-06',
    name: 'Pistachio Chocolate Truffle Pastry',
    slug: 'pistachio-chocolate-truffle-pastry',
    description: 'Rich chocolate cake layers filled with milk chocolate cream and finished with roasted green pistachio bits.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 149,
    images: [
      '/Pastries/DSC_3169.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['Pistachio Chocolate'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Roasted Pistachios', 'Belgian Cocoa', 'Milk Chocolate Cream', 'Chocolate Sponge'],
    allergens: ['Dairy', 'Gluten', 'Nuts'],
    preparationTimeHours: 1,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.91,
    reviewCount: 74,
    itemType: 'pastry',
  },
  {
    _id: 'pastry-07',
    name: 'White Chocolate Marble Pastry',
    slug: 'white-chocolate-marble-pastry',
    description: 'Vanilla and chocolate sponge layers with creamy crunch filling and a smooth white chocolate marble glaze.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 139,
    images: [
      '/Pastries/DSC_3172.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['White Chocolate Marble'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['White Chocolate Glaze', 'Cocoa Sponge', 'Vanilla Cream', 'Choco Chips'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: false,
    isFeatured: false,
    averageRating: 4.88,
    reviewCount: 62,
    itemType: 'pastry',
  },
  {
    _id: 'pastry-08',
    name: 'Toasted Coconut & Cocoa Pastry',
    slug: 'toasted-coconut-cocoa-pastry',
    description: 'Layered vanilla and dark cocoa sponge with creamy caramel frosting topped with golden toasted flakes.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 135,
    images: [
      '/Pastries/DSC_3170.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['Caramel & Cocoa Cream'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Toasted Flakes', 'Cocoa Sponge', 'Fresh Dairy Cream', 'Light Caramel'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: false,
    isFeatured: false,
    averageRating: 4.85,
    reviewCount: 54,
    itemType: 'pastry',
  },
  {
    _id: 'pastry-09',
    name: 'Rainbow Layered Cream Pastry',
    slug: 'rainbow-layered-cream-pastry',
    description: 'Vibrant multi-colored vanilla sponge layers filled with fresh dairy cream and finished with a soft pastel glaze.',
    category: { slug: 'pastries', name: 'Pastries' },
    basePrice: 145,
    images: [
      '/Pastries/DSC_3191.JPG',
    ],
    availableWeights: ['1 Slice', 'Box of 2', 'Box of 4'],
    availableFlavours: ['Classic Vanilla Rainbow'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Fresh Vanilla Sponge', 'Whipped Dairy Cream', 'White Chocolate Glaze'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: true,
    isFeatured: false,
    averageRating: 4.93,
    reviewCount: 91,
    itemType: 'pastry',
  },

  // ==========================================
  // SWEETS & DESSERTS (Gourmet Treats)
  // ==========================================
  {
    _id: 'sweet-01',
    name: 'Royal Gulab Jamun Fusion Dessert Cup',
    slug: 'royal-gulab-jamun-fusion-dessert-cup',
    description: 'Warm cardamom saffron sponge soaked in light floral syrup, layered with rabdi mousse and crowned with melt-in-mouth miniature Gulab Jamuns & pistachio slivers.',
    category: { slug: 'sweets-desserts', name: 'Sweets & Desserts' },
    basePrice: 139,
    images: [
      '/Cakes/DSC_3133.JPG',
      '/Cakes/DSC_3105.JPG',
    ],
    availableWeights: ['1 Cup', 'Pack of 2', 'Pack of 4'],
    availableFlavours: ['Saffron Rabdi Fusion'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Khoya Gulab Jamun', 'Pure Saffron Rabdi', 'Cardamom', 'Pistachio Flakes'],
    allergens: ['Dairy', 'Nuts', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.97,
    reviewCount: 138,
    itemType: 'sweet',
  },
  {
    _id: 'sweet-02',
    name: 'Artisan French Macarons Gift Box',
    slug: 'artisan-french-macarons-gift-box',
    description: 'Delicate Parisian almond meringue shells filled with handcrafted ganaches: Pistachio, Belgian Dark Truffle, Salted Caramel, Raspberry, Vanilla, and Passion Fruit.',
    category: { slug: 'sweets-desserts', name: 'Sweets & Desserts' },
    basePrice: 349,
    images: [
      '/Cakes/DSC_3130.JPG',
    ],
    availableWeights: ['Box of 6', 'Box of 12'],
    availableFlavours: ['Assorted Parisian Flavors'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['California Almond Flour', 'Callebaut Couverture', 'Pure Fruit Purees', 'Powdered Cane Sugar'],
    allergens: ['Dairy', 'Nuts'],
    preparationTimeHours: 2,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.94,
    reviewCount: 160,
    itemType: 'sweet',
  },
  {
    _id: 'sweet-03',
    name: 'Classic Italian Espresso Tiramisu Cup',
    slug: 'classic-italian-espresso-tiramisu-cup',
    description: 'Authentic Savoiardi ladyfingers steeped in dark roast Arabica espresso, enveloped in whipped mascarpone cream and dusted with French Valrhona cocoa.',
    category: { slug: 'sweets-desserts', name: 'Sweets & Desserts' },
    basePrice: 169,
    images: [
      '/Cakes/DSC_3124.JPG',
    ],
    availableWeights: ['1 Cup', 'Pack of 2', 'Pack of 4'],
    availableFlavours: ['Espresso Mascarpone'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Italian Mascarpone', 'Arabica Espresso', 'Ladyfingers', 'Valrhona Cocoa'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 2,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.91,
    reviewCount: 124,
    itemType: 'sweet',
  },
  {
    _id: 'sweet-04',
    name: 'Saffron Rasmalai Tres Leches Dessert',
    slug: 'saffron-rasmalai-tres-leches-dessert',
    description: 'Airy cardamom sponge drenched in saffron-infused three-milk rabdi, garnished with fresh tender Rasmalai discs and toasted almond flakes.',
    category: { slug: 'sweets-desserts', name: 'Sweets & Desserts' },
    basePrice: 159,
    images: [
      '/Cakes/DSC_3151.JPG',
    ],
    availableWeights: ['1 Cup', 'Pack of 2', 'Pack of 4'],
    availableFlavours: ['Kesar Rasmalai Tres Leches'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Fresh Rasmalai', 'Kashmiri Saffron', 'Condensed Milk', 'Cardamom', 'Almonds'],
    allergens: ['Dairy', 'Nuts', 'Gluten'],
    preparationTimeHours: 2,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.98,
    reviewCount: 210,
    itemType: 'sweet',
  },
  {
    _id: 'sweet-05',
    name: 'Belgian Chocolate Walnut Fudge Brownie',
    slug: 'belgian-chocolate-walnut-fudge-brownie',
    description: 'Decadently dense, fudgy artisan brownie baked with 70% Callebaut dark chocolate and loaded with roasted California walnuts.',
    category: { slug: 'sweets-desserts', name: 'Sweets & Desserts' },
    basePrice: 119,
    images: [
      '/Cakes/DSC_3176.JPG',
    ],
    availableWeights: ['1 Piece', 'Box of 2', 'Box of 4', 'Box of 6'],
    availableFlavours: ['Double Chocolate Walnut'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['70% Belgian Couverture', 'California Walnuts', 'Cultured Dairy Butter', 'Cane Sugar'],
    allergens: ['Dairy', 'Nuts', 'Gluten'],
    preparationTimeHours: 1,
    isBestSeller: false,
    isFeatured: false,
    averageRating: 4.86,
    reviewCount: 175,
    itemType: 'sweet',
  },
  {
    _id: 'sweet-06',
    name: 'Motichoor Ladoo Rabdi Mousse Parfait',
    slug: 'motichoor-ladoo-rabdi-mousse-parfait',
    description: 'A celebratory Indian-Western fusion parfait with pure ghee motichoor crumble, velvety condensed milk rabdi mousse, and edible silver vark.',
    category: { slug: 'sweets-desserts', name: 'Sweets & Desserts' },
    basePrice: 139,
    images: [
      '/Cakes/DSC_3115.JPG',
    ],
    availableWeights: ['1 Jar', 'Pack of 2', 'Pack of 4'],
    availableFlavours: ['Pure Ghee Motichoor Rabdi'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Pure Ghee Motichoor', 'Malai Rabdi Mousse', 'Pistachios', 'Edible Silver Foil'],
    allergens: ['Dairy', 'Nuts'],
    preparationTimeHours: 1,
    isBestSeller: false,
    isFeatured: false,
    averageRating: 4.93,
    reviewCount: 102,
    itemType: 'sweet',
  },

  // ==========================================
  // WHOLE CAKES (Artisan Signature Cakes)
  // ==========================================
  {
    _id: 'cake-01',
    name: 'Royal Belgian Chocolate Truffle Cake',
    slug: 'royal-belgian-chocolate-truffle-cake',
    description: 'Our signature masterpiece. Layers of moist dark chocolate sponge draped in rich, silky smooth 70% Callebaut Belgian chocolate ganache and finished with handcrafted artisan chocolate curls.',
    category: { slug: 'chocolate-cakes', name: 'Chocolate Cakes' },
    basePrice: 699,
    images: [
      '/Cakes/DSC_3142.JPG',
      '/Cakes/DSC_3176.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg', '2 kg', '3 kg'],
    availableFlavours: ['Belgian Dark Truffle', 'Dutch Milk Chocolate', 'Ferrero Hazelnut'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['70% Belgian Dark Chocolate', 'Dutch Cocoa Powder', 'Heavy Dairy Cream', 'Brown Cane Sugar', 'Madagascar Vanilla'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.9,
    reviewCount: 142,
    itemType: 'cake',
  },
  {
    _id: 'cake-02',
    name: 'Fresh Red Velvet Cream Cheese Luxe',
    slug: 'fresh-red-velvet-cream-cheese-luxe',
    description: 'Velvety crimson cocoa sponge layered with luscious whipped Philadelphia cream cheese frosting and dusted with delicate red velvet sponge crumble.',
    category: { slug: 'eggless-cakes', name: 'Eggless Delights' },
    basePrice: 749,
    images: [
      '/Cakes/DSC_3121.JPG',
      '/Cakes/DSC_3147.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg', '2 kg'],
    availableFlavours: ['Classic Cream Cheese', 'White Chocolate Infusion'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Cream Cheese', 'Cocoa Butter', 'Fresh Buttermilk', 'Beetroot Extract', 'Organic Flour'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 4,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.85,
    reviewCount: 98,
    itemType: 'cake',
  },
  {
    _id: 'cake-03',
    name: 'Lotus Biscoff Speculoos Dream Cake',
    slug: 'lotus-biscoff-speculoos-dream-cake',
    description: 'A modern dessert sensation featuring caramelized cinnamon sponge, creamy Lotus Biscoff spread mousse, topped with crunchy caramelized biscuit drizzle.',
    category: { slug: 'designer-cakes', name: 'Designer Cakes' },
    basePrice: 799,
    images: [
      '/Cakes/DSC_3157.JPG',
      '/Cakes/DSC_3163.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg', '2 kg'],
    availableFlavours: ['Original Lotus Biscoff', 'Caramel Buttercrunch'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Lotus Biscoff Spread', 'Caramelized Biscuit Crunch', 'Fresh Cream', 'Sea Salt Butter'],
    allergens: ['Dairy', 'Gluten', 'Soy'],
    preparationTimeHours: 4,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.95,
    reviewCount: 76,
    itemType: 'cake',
  },
  {
    _id: 'cake-04',
    name: 'Exotic Fresh Seasonal Fruit Ambrosia',
    slug: 'exotic-fresh-seasonal-fruit-ambrosia',
    description: 'Light and airy vanilla sponge filled with delicate whipped mascarpone and crowned with fresh kiwi, strawberries, sweet blueberries, dragon fruit, and sun-ripened mangoes.',
    category: { slug: 'birthday-cakes', name: 'Birthday Cakes' },
    basePrice: 699,
    images: [
      '/Cakes/DSC_3111.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg', '2 kg'],
    availableFlavours: ['Fresh Fruit Mascarpone', 'Vanilla Pineapple Fusion'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Handpicked Seasonal Fruits', 'Tahitian Vanilla Pods', 'Light Dairy Cream', 'Sponge Flour'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.8,
    reviewCount: 64,
    itemType: 'cake',
  },
  {
    _id: 'cake-05',
    name: 'Classic Black Forest Cherry Jubilee',
    slug: 'classic-black-forest-cherry-jubilee',
    description: 'Traditional European artisan recipe made with rich chocolate sponge soaked in dark cherry compote, enveloped with fresh whipped cream and French maraschino cherries.',
    category: { slug: 'birthday-cakes', name: 'Birthday Cakes' },
    basePrice: 599,
    images: [
      '/Cakes/DSC_3107.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg', '2 kg'],
    availableFlavours: ['Classic Black Forest', 'Dark Cherry Truffle'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Sour German Cherries', 'Dark Chocolate Shavings', 'Fresh Heavy Cream'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: false,
    isFeatured: false,
    averageRating: 4.75,
    reviewCount: 52,
    itemType: 'cake',
  },
  {
    _id: 'cake-06',
    name: 'Grand Tiered Golden Wedding Masterpiece',
    slug: 'grand-tiered-golden-wedding-masterpiece',
    description: 'Bespoke three-tiered royal wedding cake adorned with edible 24K gold leaf detailing, ivory fondant drape, and handcrafted sugar peony blossoms.',
    category: { slug: 'wedding-cakes', name: 'Wedding Masterpieces' },
    basePrice: 3499,
    images: [
      '/Cakes/DSC_3167.JPG',
    ],
    availableWeights: ['3 kg', '4 kg', '5 kg'],
    availableFlavours: ['Tier 1: Belgian Truffle / Tier 2: Red Velvet / Tier 3: White Chocolate Berry'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Edible 24K Gold Leaf', 'Satin Ice Fondant', 'Callebaut White & Dark Couverture'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 24,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 5.0,
    reviewCount: 31,
    itemType: 'cake',
  },
  {
    _id: 'cake-07',
    name: 'Magical Unicorn Rainbow Kids Fantasy Cake',
    slug: 'magical-unicorn-rainbow-kids-fantasy-cake',
    description: 'Multi-colored rainbow sponge layers with strawberry buttercream, golden fondant horn, and pastel floral rosettes. The ultimate dream cake for children birthdays.',
    category: { slug: 'kids-cakes', name: "Kids' Cakes" },
    basePrice: 899,
    images: [
      '/Cakes/DSC_3130.JPG',
    ],
    availableWeights: ['1 kg', '1.5 kg', '2 kg'],
    availableFlavours: ['Strawberry Buttercream', 'Vanilla Confetti Surprise'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Natural Food Colors', 'Organic Strawberry Puree', 'Fondant Embellishments'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 6,
    isBestSeller: true,
    isFeatured: false,
    averageRating: 4.9,
    reviewCount: 47,
    itemType: 'cake',
  },
  {
    _id: 'cake-08',
    name: 'Custom Edible Memories Photo Cake',
    slug: 'custom-edible-memories-photo-cake',
    description: 'High resolution photo printed on 100% edible sugar sheet with food-grade organic inks, seated over your choice of luscious chocolate or vanilla sponge.',
    category: { slug: 'photo-cakes', name: 'Photo Cakes' },
    basePrice: 799,
    images: [
      '/Cakes/DSC_3147.JPG',
    ],
    availableWeights: ['1 kg', '1.5 kg', '2 kg', '3 kg'],
    availableFlavours: ['Belgian Chocolate', 'Vanilla Truffle', 'Butterscotch Delight'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Edible Sugar Paper', 'Organic Food Inks', 'Whipped Cream', 'Cocoa Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 4,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.85,
    reviewCount: 88,
    itemType: 'cake',
  },
  {
    _id: 'cake-09',
    name: 'Ferrero Rocher Hazelnut Praline Luxe',
    slug: 'ferrero-rocher-hazelnut-praline-luxe',
    description: 'Silky Nutella mousse, crispy wafer crunch, whole roasted Ferrero Rochers, and rich Belgian dark chocolate ganache drip.',
    category: { slug: 'chocolate-cakes', name: 'Chocolate Cakes' },
    basePrice: 899,
    images: [
      '/Cakes/DSC_3105.JPG',
      '/Cakes/DSC_3124.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg', '2 kg'],
    availableFlavours: ['Ferrero Hazelnut Praline', 'Belgian Dark Ganache'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Ferrero Rocher', 'Nutella Hazelnut Spread', '70% Belgian Dark Chocolate', 'Wafer Crunch'],
    allergens: ['Dairy', 'Nuts', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.97,
    reviewCount: 124,
    itemType: 'cake',
  },
  {
    _id: 'cake-10',
    name: 'Decadent Dark Truffle & Roasted Hazelnut',
    slug: 'decadent-dark-truffle-roasted-hazelnut',
    description: 'Pure 70% single-origin Callebaut couverture ganache with mirror chocolate drip and roasted Piedmont hazelnuts.',
    category: { slug: 'chocolate-cakes', name: 'Chocolate Cakes' },
    basePrice: 749,
    images: [
      '/Cakes/DSC_3124.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Roasted Hazelnut Dark', 'Callebaut Truffle'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Single Origin Cocoa', 'Roasted Hazelnuts', 'Dairy Cream', 'Brown Sugar'],
    allergens: ['Dairy', 'Nuts', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.94,
    reviewCount: 310,
    itemType: 'cake',
  },
  {
    _id: 'cake-11',
    name: 'Triple Chocolate Mousse Drip Cake',
    slug: 'triple-chocolate-mousse-drip-cake',
    description: 'Dark, milk, and white Belgian chocolate mousse layers over a crunchy cocoa biscuit base with glossy drip.',
    category: { slug: 'chocolate-cakes', name: 'Chocolate Cakes' },
    basePrice: 799,
    images: [
      '/Cakes/DSC_3176.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Triple Mousse Fusion'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Dark Couverture', 'Milk Chocolate', 'White Velvet Chocolate', 'Fresh Cream'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 4,
    isBestSeller: false,
    isFeatured: false,
    averageRating: 4.91,
    reviewCount: 86,
    itemType: 'cake',
  },
  {
    _id: 'cake-12',
    name: 'Dark Callebaut Ganache Mirror Cake',
    slug: 'dark-callebaut-ganache-mirror-cake',
    description: 'Glossy chocolate mirror glaze poured over intense bittersweet single-origin sponge and chocolate curls.',
    category: { slug: 'chocolate-cakes', name: 'Chocolate Cakes' },
    basePrice: 849,
    images: [
      '/Cakes/DSC_3142.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Mirror Glaze Ganache'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['70% Callebaut Dark', 'Cocoa Mirror Glaze', 'Heavy Cream'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 4,
    isBestSeller: false,
    isFeatured: false,
    averageRating: 4.89,
    reviewCount: 71,
    itemType: 'cake',
  },
  {
    _id: 'cake-13',
    name: 'Golden Butterscotch Caramel Crunch',
    slug: 'golden-butterscotch-caramel-crunch',
    description: 'Moist vanilla sponge with crunchy butterscotch praline nuggets, caramel swirl cream, and toffee drizzle.',
    category: { slug: 'birthday-cakes', name: 'Birthday Cakes' },
    basePrice: 649,
    images: [
      '/Cakes/DSC_3138.JPG',
      '/Cakes/DSC_3105.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Butterscotch Praline', 'Salted Caramel Crunch'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Butterscotch Crunch', 'Caramel Syrup', 'Bourbon Vanilla', 'Dairy Cream'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.85,
    reviewCount: 79,
    itemType: 'cake',
  },
  {
    _id: 'cake-14',
    name: 'Eggless Pistachio Kulfi Saffron Bliss',
    slug: 'eggless-pistachio-kulfi-saffron-bliss',
    description: 'Aromatic Kashmiri saffron cream, crushed roasted Iranian pistachios, and rich cardamom sponge in pure vegetarian formulation.',
    category: { slug: 'eggless-cakes', name: 'Eggless Delights' },
    basePrice: 799,
    images: [
      '/Cakes/DSC_3133.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Pistachio Saffron Kulfi'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Kashmiri Saffron', 'Roasted Pistachios', 'Cardamom', 'Fresh Malai Cream'],
    allergens: ['Dairy', 'Nuts', 'Gluten'],
    preparationTimeHours: 4,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.93,
    reviewCount: 65,
    itemType: 'cake',
  },
  {
    _id: 'cake-15',
    name: 'Pure Vegetarian Dutch Truffle Gateau',
    slug: 'pure-vegetarian-dutch-truffle-gateau',
    description: 'Moist eggless chocolate sponge smothered in silky Callebaut ganache, chocolate flakes, and dark truffle roses.',
    category: { slug: 'eggless-cakes', name: 'Eggless Delights' },
    basePrice: 749,
    images: [
      '/Cakes/DSC_3176.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Dutch Ganache Truffle'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Dutch Cocoa', 'Callebaut Couverture', 'Pure Dairy Cream'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.91,
    reviewCount: 114,
    itemType: 'cake',
  },
  {
    _id: 'cake-16',
    name: 'Regal Pearl & White Truffle Anniversary Tier',
    slug: 'regal-pearl-white-truffle-anniversary-tier',
    description: 'White Callebaut chocolate ganache with edible luster dust, quilted silver dragees, and raspberry compote filling.',
    category: { slug: 'anniversary-cakes', name: 'Anniversary Cakes' },
    basePrice: 2699,
    images: [
      '/Cakes/DSC_3167.JPG',
    ],
    availableWeights: ['2 kg', '3 kg', '4 kg'],
    availableFlavours: ['White Truffle Hazelnut', 'Raspberry White Chocolate'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['White Callebaut Couverture', 'Edible Silver Dragees', 'Raspberry Compote'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 12,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.92,
    reviewCount: 55,
    itemType: 'cake',
  },
  {
    _id: 'cake-17',
    name: 'Contemporary Semi-Naked Berry Banquet Tier',
    slug: 'contemporary-semi-naked-berry-banquet-tier',
    description: 'Rustic semi-naked vanilla sponge adorned with organic figs, blackberries, strawberries, and fresh rosemary sprigs.',
    category: { slug: 'wedding-cakes', name: 'Wedding Masterpieces' },
    basePrice: 2299,
    images: [
      '/Cakes/DSC_3147.JPG',
    ],
    availableWeights: ['2 kg', '3 kg', '4 kg'],
    availableFlavours: ['Vanilla Berry Mascarpone'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Handpicked Berries', 'Mascarpone Cream', 'Madagascar Vanilla'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 12,
    isBestSeller: false,
    isFeatured: false,
    averageRating: 4.88,
    reviewCount: 42,
    itemType: 'cake',
  },
  {
    _id: 'cake-18',
    name: 'Blueberry Baked CheeseCake',
    slug: 'blueberry-baked-cheesecake',
    description: 'Smooth baked cream cheese cake on a crisp butter biscuit base topped with juicy blueberry compote.',
    category: { slug: 'cheesecakes', name: 'CheeseCake' },
    basePrice: 849,
    images: [
      '/Cakes/DSC_3115.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg'],
    availableFlavours: ['Classic Blueberry CheeseCake', 'Strawberry CheeseCake'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Cream Cheese', 'Fresh Blueberries', 'Butter Biscuits', 'Fresh Cream'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 4,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.94,
    reviewCount: 112,
    itemType: 'cake',
  },
  {
    _id: 'cake-19',
    name: 'Lotus Biscoff Cream CheeseCake',
    slug: 'lotus-biscoff-cream-cheesecake',
    description: 'Creamy New York style baked cheesecake layered with smooth Lotus Biscoff spread and crunchy biscuit crumb.',
    category: { slug: 'cheesecakes', name: 'CheeseCake' },
    basePrice: 899,
    images: [
      '/Cakes/DSC_3163.JPG',
      '/Cakes/DSC_3157.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg'],
    availableFlavours: ['Lotus Biscoff CheeseCake', 'Salted Caramel CheeseCake'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Cream Cheese', 'Lotus Biscoff Spread', 'Caramelized Biscuits', 'Heavy Cream'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 4,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.97,
    reviewCount: 134,
    itemType: 'cake',
  },
  {
    _id: 'cake-20',
    name: 'Fresh Mango & Berry Fruit Cake',
    slug: 'fresh-mango-berry-fruit-cake',
    description: 'Soft vanilla sponge layered with fresh whipped cream and topped with juicy Alphonso mango, kiwi, and berries.',
    category: { slug: 'fruit-cakes', name: 'Fruit Cake' },
    basePrice: 729,
    images: [
      '/Cakes/DSC_3111.JPG',
      '/Cakes/DSC_3151.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Fresh Mixed Fruit', 'Alphonso Mango Cream'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Fresh Mango', 'Strawberries', 'Kiwi', 'Whipped Dairy Cream', 'Vanilla Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.9,
    reviewCount: 89,
    itemType: 'cake',
  },
  {
    _id: 'cake-21',
    name: 'White Forest Fresh Cream Cake',
    slug: 'white-forest-fresh-cream-cake',
    description: 'Light vanilla sponge soaked in cherry syrup and covered in fresh whipped cream and white chocolate flakes.',
    category: { slug: 'fresh-cream-cakes', name: 'Fresh Cream Cake' },
    basePrice: 649,
    images: [
      '/Cakes/DSC_3167.JPG',
      '/Cakes/DSC_3107.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['White Forest Cream', 'Classic Vanilla Cream'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Fresh Whipped Cream', 'White Chocolate', 'Sweet Cherries', 'Vanilla Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.89,
    reviewCount: 95,
    itemType: 'cake',
  },
  {
    _id: 'cake-22',
    name: 'Belgian Hazelnut Premium Cake',
    slug: 'belgian-hazelnut-premium-cake',
    description: 'Rich layers of dark chocolate ganache, roasted hazelnut crunch, and smooth chocolate cream.',
    category: { slug: 'premium-cakes', name: 'Premium Cake' },
    basePrice: 949,
    images: [
      '/Cakes/DSC_3105.JPG',
      '/Cakes/DSC_3138.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Belgian Hazelnut', 'Dark Truffle Royale'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['70% Belgian Chocolate', 'Roasted Hazelnuts', 'Fresh Dairy Cream'],
    allergens: ['Dairy', 'Gluten', 'Tree Nuts'],
    preparationTimeHours: 4,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.96,
    reviewCount: 118,
    itemType: 'cake',
  },
  {
    _id: 'cake-23',
    name: 'Roasted Cashew Butterscotch Crunch',
    slug: 'roasted-cashew-butterscotch-crunch',
    description: 'Golden caramel butterscotch glaze packed with crunchy roasted cashews, praline chips, and whipped vanilla sponge.',
    category: { slug: 'butterscotch-cakes', name: 'Butterscotch & Nuts' },
    basePrice: 679,
    images: [
      '/Cakes/DSC_3138.JPG',
      '/Cakes/DSC_3105.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Roasted Cashew Butterscotch', 'Salted Caramel Crunch'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Roasted Cashews', 'Caramel Glaze', 'White Chocolate Chips', 'Vanilla Sponge'],
    allergens: ['Dairy', 'Gluten', 'Tree Nuts'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.91,
    reviewCount: 84,
    itemType: 'cake',
  },
  {
    _id: 'cake-24',
    name: 'Caramel Marble Butterscotch Swirl',
    slug: 'caramel-marble-butterscotch-swirl',
    description: 'Velvety vanilla sponge finished with golden butterscotch mirror marble swirl and dark chocolate wafer garnish.',
    category: { slug: 'butterscotch-cakes', name: 'Butterscotch & Nuts' },
    basePrice: 699,
    images: [
      '/Cakes/DSC_3115.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Caramel Marble', 'Butterscotch Cream'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Butterscotch Caramel', 'Fresh Dairy Cream', 'Bourbon Vanilla Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.86,
    reviewCount: 58,
    itemType: 'cake',
  },
  {
    _id: 'cake-25',
    name: 'White Forest Cherry Classic Cake',
    slug: 'white-forest-cherry-classic-cake',
    description: 'Airy vanilla sponge layered with whipped dairy cream, crisp white chocolate shavings all around, and plump red cherries.',
    category: { slug: 'forest-cakes', name: 'White & Black Forest' },
    basePrice: 649,
    images: [
      '/Cakes/DSC_3167.JPG',
      '/Cakes/DSC_3107.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['White Forest Cherry', 'Classic Vanilla Cream'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['White Chocolate Shavings', 'Maraschino Cherries', 'Whipped Dairy Cream', 'Vanilla Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.92,
    reviewCount: 109,
    itemType: 'cake',
  },
  {
    _id: 'cake-26',
    name: 'Black & White Forest Cherry Royale',
    slug: 'black-white-forest-cherry-royale',
    description: 'Double-chocolate shavings skirt meets fresh vanilla whipped cream rosettes and juicy red cherries.',
    category: { slug: 'forest-cakes', name: 'White & Black Forest' },
    basePrice: 679,
    images: [
      '/Cakes/DSC_3107.JPG',
      '/Cakes/DSC_3167.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Duo Forest Cherry', 'Classic Black Forest'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Dark & White Chocolate Curls', 'Sweet Red Cherries', 'Fresh Cream', 'Cocoa Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.89,
    reviewCount: 73,
    itemType: 'cake',
  },
  {
    _id: 'cake-27',
    name: 'Alphonso Mango Fresh Cream Gateau',
    slug: 'alphonso-mango-fresh-cream-gateau',
    description: 'Smooth sun-ripened Ratnagiri Alphonso mango glaze over soft vanilla sponge and light whipped cream.',
    category: { slug: 'fruit-cakes', name: 'Fruit Cake' },
    basePrice: 749,
    images: [
      '/Cakes/DSC_3111.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Alphonso Mango', 'Mango Vanilla'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Ratnagiri Alphonso Mango Pulp', 'Fresh Dairy Cream', 'White Chocolate Garnish'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.93,
    reviewCount: 91,
    itemType: 'cake',
  },
  {
    _id: 'cake-28',
    name: 'Golden Pineapple Fresh Cream Cake',
    slug: 'golden-pineapple-fresh-cream-cake',
    description: 'All-time Kerala bakery classic with juicy spiced pineapple compote, golden crunchy skirt, and airy fresh cream.',
    category: { slug: 'fresh-cream-cakes', name: 'Fresh Cream Cake' },
    basePrice: 599,
    images: [
      '/Cakes/DSC_3151.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Classic Pineapple Cream', 'Pineapple Vanilla'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Fresh Pineapple Compote', 'Whipped Dairy Cream', 'Golden Flakes', 'Vanilla Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 2,
    isBestSeller: true,
    isFeatured: false,
    averageRating: 4.88,
    reviewCount: 147,
    itemType: 'cake',
  },
  {
    _id: 'cake-29',
    name: 'Strawberry Pink Marble Cream Cake',
    slug: 'strawberry-pink-marble-cream-cake',
    description: 'Silk-smooth white cream glaze veined with rosy strawberry swirls and topped with a hand-curled Belgian dark chocolate ribbon.',
    category: { slug: 'fresh-cream-cakes', name: 'Fresh Cream Cake' },
    basePrice: 679,
    images: [
      '/Cakes/DSC_3147.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Strawberry Vanilla Marble', 'White Chocolate Strawberry'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Strawberry Puree', 'White Chocolate Glaze', 'Fresh Cream', 'Vanilla Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: false,
    isFeatured: true,
    averageRating: 4.9,
    reviewCount: 62,
    itemType: 'cake',
  },
  {
    _id: 'cake-30',
    name: 'Belgian Milk Chocolate Flake Truffle',
    slug: 'belgian-milk-chocolate-flake-truffle',
    description: 'Moist cocoa sponge enrobed in silky milk chocolate truffle cream, dark chocolate flake skirt, and piped chocolate rosettes.',
    category: { slug: 'chocolate-cakes', name: 'Chocolate Cakes' },
    basePrice: 729,
    images: [
      '/Cakes/DSC_3176.JPG',
      '/Cakes/DSC_3142.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Belgian Milk Truffle', 'Dutch Chocolate Flake'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Belgian Milk Chocolate', 'Dark Chocolate Flakes', 'Heavy Dairy Cream', 'Cocoa Sponge'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.95,
    reviewCount: 129,
    itemType: 'cake',
  },
  {
    _id: 'cake-31',
    name: 'Signature Red Velvet Celebration Cake',
    slug: 'signature-red-velvet-celebration-cake',
    description: 'Lush crimson buttermilk sponge bordered with ruby cake crumbs, whipped cream cheese frosting, and artisanal pink chocolate shards.',
    category: { slug: 'red-velvet-cakes', name: 'Red Velvet' },
    basePrice: 769,
    images: [
      '/Cakes/DSC_3121.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '2 kg'],
    availableFlavours: ['Classic Cream Cheese', 'Red Velvet Truffle'],
    egglessAvailable: true,
    eggOptionAvailable: true,
    ingredients: ['Philadelphia Cream Cheese', 'Cocoa Butter', 'Red Velvet Crumb', 'Buttermilk'],
    allergens: ['Dairy', 'Gluten'],
    preparationTimeHours: 3,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.94,
    reviewCount: 118,
    itemType: 'cake',
  },
  {
    _id: 'cake-32',
    name: 'Salted Caramel Hazelnut CheeseCake',
    slug: 'salted-caramel-hazelnut-cheesecake',
    description: 'Rich baked cream cheese and salted caramel crown trimmed with crunchy roasted nuts and artisan chocolate fans.',
    category: { slug: 'cheesecakes', name: 'CheeseCake' },
    basePrice: 929,
    images: [
      '/Cakes/DSC_3163.JPG',
      '/Cakes/DSC_3157.JPG',
    ],
    availableWeights: ['0.5 kg', '1 kg', '1.5 kg'],
    availableFlavours: ['Salted Caramel CheeseCake', 'Biscoff Hazelnut CheeseCake'],
    egglessAvailable: true,
    eggOptionAvailable: false,
    ingredients: ['Cream Cheese', 'Salted Caramel', 'Roasted Cashews & Hazelnuts', 'Butter Biscuit Base'],
    allergens: ['Dairy', 'Gluten', 'Tree Nuts'],
    preparationTimeHours: 4,
    isBestSeller: true,
    isFeatured: true,
    averageRating: 4.96,
    reviewCount: 77,
    itemType: 'cake',
  },
];

/**
 * Resilient Product Lookup Helper
 * Guarantees that any product slug, ID, or variant name resolves instantly with ZERO blank screen or 404.
 */
export function findMasterProduct(rawSlug: string): ProductItem {
  if (!rawSlug) return MASTER_PRODUCTS[0];
  const clean = decodeURIComponent(String(rawSlug)).toLowerCase().trim().replace(/^\/+|\/+$/g, '');

  // 1. Exact slug match
  let match = MASTER_PRODUCTS.find((p) => p.slug.toLowerCase() === clean);
  if (match) return match;

  // 2. Exact _id match
  match = MASTER_PRODUCTS.find((p) => p._id.toLowerCase() === clean);
  if (match) return match;

  // 3. Name slugified match (e.g. "Royal Belgian Chocolate Truffle Cake" -> "royal-belgian-chocolate-truffle-cake")
  match = MASTER_PRODUCTS.find((p) => {
    const slugified = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return slugified === clean;
  });
  if (match) return match;

  // 4. Partial substring match
  match = MASTER_PRODUCTS.find((p) => clean.includes(p.slug) || p.slug.includes(clean));
  if (match) return match;

  // 5. Significant keyword match
  const keywords = clean.split('-').filter((w) => w.length >= 4);
  if (keywords.length > 0) {
    match = MASTER_PRODUCTS.find((p) => {
      const pSlug = p.slug.toLowerCase();
      const pName = p.name.toLowerCase();
      return keywords.some((k) => pSlug.includes(k) || pName.includes(k));
    });
    if (match) return match;
  }

  // 6. Graceful fallback
  return MASTER_PRODUCTS[0];
}

/** Calculates dynamic price from basePrice and selected weight / pack size label. */
export function getPriceForWeight(basePrice: number, weight: string): number {
  const base = Number(basePrice) || 0;
  const lower = String(weight || '').toLowerCase();

  if (lower.includes('1 slice') || lower.includes('1 piece') || lower.includes('1 cup') || lower.includes('1 jar')) return base;
  if (lower.includes('box of 2') || lower.includes('pack of 2')) return Math.round(base * 1.95);
  if (lower.includes('box of 4') || lower.includes('pack of 4')) return Math.round(base * 3.8);
  if (lower.includes('box of 6')) return Math.round(base * 5.5);
  if (lower.includes('box of 12')) return Math.round(base * 10.5);

  if (lower.includes('0.5')) return base;
  if (lower.includes('1.5')) return Math.round(base * 2.8);
  if (lower.includes('1')) return Math.round(base * 1.9);
  if (lower.includes('2')) return Math.round(base * 3.6);
  if (lower.includes('3')) return Math.round(base * 5.2);
  if (lower.includes('4')) return Math.round(base * 6.8);
  if (lower.includes('5')) return Math.round(base * 8.4);
  return base;
}

/** Returns friendly serving estimate for a cake weight or pastry pack size. */
export function getServingForWeight(weight: string): string {
  const lower = String(weight || '').toLowerCase();
  if (lower.includes('1 slice') || lower.includes('1 piece') || lower.includes('1 cup') || lower.includes('1 jar')) {
    return 'Individual Treat (Serves 1)';
  }
  if (lower.includes('box of 2') || lower.includes('pack of 2')) return 'Pair Indulgence (Serves 2)';
  if (lower.includes('box of 4') || lower.includes('pack of 4')) return 'Dessert Sharing Box (Serves 3 to 4)';
  if (lower.includes('box of 6')) return 'Celebration Box (Serves 4 to 6)';
  if (lower.includes('box of 12')) return 'Party Sharing Box (Serves 8 to 12)';

  if (lower.includes('0.5')) return 'Serves 4 to 6';
  if (lower.includes('1.5')) return 'Serves 12 to 16';
  if (lower.includes('1')) return 'Serves 8 to 12';
  if (lower.includes('2')) return 'Serves 16 to 22';
  if (lower.includes('3')) return 'Serves 25 to 35';
  if (lower.includes('4')) return 'Serves 35 to 50';
  return 'Celebration size';
}

export const ADMIN_PRODUCTS_OVERRIDE_KEY = 'ccw_admin_products_override';

export interface AdminProductsOverride {
  added: ProductItem[];
  updated: Record<string, Partial<ProductItem>>;
  deletedIds: string[];
}

export function readAdminProductsOverride(): AdminProductsOverride {
  if (typeof window === 'undefined') {
    return { added: [], updated: {}, deletedIds: [] };
  }
  try {
    const raw = localStorage.getItem(ADMIN_PRODUCTS_OVERRIDE_KEY);
    if (!raw) return { added: [], updated: {}, deletedIds: [] };
    const parsed = JSON.parse(raw);
    return {
      added: Array.isArray(parsed?.added) ? parsed.added : [],
      updated: parsed?.updated && typeof parsed.updated === 'object' ? parsed.updated : {},
      deletedIds: Array.isArray(parsed?.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return { added: [], updated: {}, deletedIds: [] };
  }
}

export function writeAdminProductsOverride(next: AdminProductsOverride): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ADMIN_PRODUCTS_OVERRIDE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('ccw:catalog-updated'));
  } catch {
    // Ignore storage quota errors
  }
}

/** Applies admin-added, edited, and deleted products on top of base catalog products. */
export function applyAdminProductOverrides(baseProducts: ProductItem[]): ProductItem[] {
  const { added, updated, deletedIds } = readAdminProductsOverride();
  const deletedSet = new Set(deletedIds);

  const mergedBase = baseProducts
    .filter((p) => !deletedSet.has(p._id) && !deletedSet.has(p.slug))
    .map((p) => {
      const patch = updated[p._id] || updated[p.slug];
      return patch ? { ...p, ...patch } : p;
    });

  const existingIds = new Set(mergedBase.map((p) => p._id));
  const extraAdded = added
    .filter((p) => !deletedSet.has(p._id) && !existingIds.has(p._id))
    .map((p) => {
      const patch = updated[p._id] || updated[p.slug];
      return patch ? { ...p, ...patch } : p;
    });

  return [...extraAdded, ...mergedBase];
}

