import { EXCEL_PRODUCTS } from './excelProductsData';
import { normalizeLocalAssetPath } from './imageUtils';

export interface ProductItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: {
    name: string;
    slug: string;
  };
  subcategorySlug?: string;
  isVegan?: boolean;
  basePrice: number;
  weightPrices?: Record<string, number>;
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

export interface SubcategoryItem {
  name: string;
  slug: string;
  description?: string;
}

export interface CategoryItem {
  name: string;
  slug: string;
  href?: string;
  description: string;
  image: string;
  imagePosition?: string;
  icon?: string;
  displayOrder: number;
  badge?: string;
  subcategories: SubcategoryItem[];
}

export const MASTER_CATEGORIES: CategoryItem[] = [
  {
    name: 'Plum Cakes',
    slug: 'plum-cakes',
    description: 'Heritage Plum Cakes, Rich Plum, Rum & Raisins, Dates & Carrot in Piece, 400g, 800g & 1 kg sizes.',
    image: '/Cakes/Plum cake/Rich Plum.webp',
    icon: '',
    displayOrder: 1,
    badge: 'Festive Highlight',
    subcategories: [],
  },
  {
    name: 'Premium Cakes',
    slug: 'premium-cakes',
    description: 'Signature Milk Belgium, Lotus Biscoff, Hammer Cake, Snickers & Rich Almond creations.',
    image: '/Cakes/6.webp',
    icon: '',
    displayOrder: 2,
    badge: 'Signature',
    subcategories: [],
  },
  {
    name: 'Special Cakes',
    slug: 'special-cakes',
    description: 'Handcrafted Vancho, Red Bee, Gulab Jamun, Tender Coconut & Ferrero Rocher cakes.',
    image: '/Cakes/Vancho.webp',
    icon: '',
    displayOrder: 3,
    badge: 'Specialty',
    subcategories: [],
  },
  {
    name: 'Fresh Cream',
    slug: 'fresh-cream',
    description: 'Classic Black Forest, White Forest, Red Velvet, Butterscotch & Classic Vanilla cream cakes.',
    image: '/Cakes/black forest.webp',
    icon: '',
    displayOrder: 4,
    subcategories: [],
  },
  {
    name: 'Chocolate Cakes',
    slug: 'chocolate-cakes',
    description: 'Decadent Choco Velvet, Dutch Truffle, Swiss Chocolate & Galaxy Chocolate indulgences.',
    image: '/Cakes/10.jpg.webp',
    icon: '',
    displayOrder: 5,
    badge: 'Bestseller',
    subcategories: [],
  },
  {
    name: 'Fruit Flavoured',
    slug: 'fruit-cakes',
    description: 'Refreshing Mango, Pineapple, Kiwi, Litchi, Blueberry, Strawberry & Passion Fruit cakes.',
    image: '/Cakes/Mango.webp',
    icon: '',
    displayOrder: 6,
    subcategories: [],
  },
  {
    name: 'New Cakes',
    slug: 'new-cakes',
    description: 'Chef-curated new arrivals including Choco Pistachio Kunafa, Arabian Delight & Caramel Feuilletine.',
    image: '/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM (1).webp',
    icon: '',
    displayOrder: 7,
    badge: 'New Menu',
    subcategories: [],
  },
  {
    name: 'French Cheesecake',
    slug: 'cheesecakes',
    description: 'Velvety 1 kg French cheesecakes including Mango, Blueberry, Oreo, Velvet & Dubai Viral Cheese.',
    image: '/Cakes/12.webp',
    icon: '',
    displayOrder: 8,
    subcategories: [],
  },
  {
    name: 'Eggless Cakes',
    slug: 'eggless-cakes',
    description: '100% Pure Eggless cakes from Black Forest & Truffle to Milk Belgium & Payasam Cake.',
    image: '/Cakes/White Forest.webp',
    icon: '',
    displayOrder: 9,
    badge: '100% Pure Veg',
    subcategories: [],
  },
];

export const HOMEPAGE_DISPLAY_CATEGORIES: CategoryItem[] = [...MASTER_CATEGORIES].sort(
  (a, b) => a.displayOrder - b.displayOrder
);

export function getCategoryDisplayOrder(slug?: string): number {
  const clean = (slug || '').toLowerCase();
  const match = HOMEPAGE_DISPLAY_CATEGORIES.find((c) => c.slug === clean);
  return match ? match.displayOrder : 99;
}

export function compareProductsDefault(a: ProductItem, b: ProductItem): number {
  const hasImgA = a.images && a.images.length > 0 ? 1 : 0;
  const hasImgB = b.images && b.images.length > 0 ? 1 : 0;
  if (hasImgB !== hasImgA) return hasImgB - hasImgA;

  const orderA = getCategoryDisplayOrder(a.category?.slug);
  const orderB = getCategoryDisplayOrder(b.category?.slug);
  if (orderA !== orderB) return orderA - orderB;

  const bestA = a.isBestSeller ? 1 : 0;
  const bestB = b.isBestSeller ? 1 : 0;
  if (bestB !== bestA) return bestB - bestA;

  return a._id.localeCompare(b._id);
}

const LEGACY_SUBCATEGORY_TO_MAIN: Record<string, { main: string; sub?: string }> = {
  'birthday-cakes': { main: 'special-cakes' },
  'kids-cakes': { main: 'kids-cakes' },
  'adults-cakes': { main: 'adults-cakes' },
  'photo-cakes': { main: 'photo-cakes' },
  'chocolate-cakes': { main: 'chocolate-cakes' },
  'vanilla-cakes': { main: 'fresh-cream' },
  'red-velvet-cakes': { main: 'fresh-cream' },
  'black-forest-cakes': { main: 'fresh-cream' },
  'forest-cakes': { main: 'fresh-cream' },
  'butterscotch-cakes': { main: 'fresh-cream' },
  'fresh-cream': { main: 'fresh-cream' },
  'fresh-cream-cakes': { main: 'fresh-cream' },
  'designer-cakes': { main: 'special-cakes' },
  'bento-cakes': { main: 'special-cakes' },
  'pull-me-up-cakes': { main: 'special-cakes' },
  'premium-cakes': { main: 'premium-cakes' },
  'new-cakes': { main: 'new-cakes' },
  'special-cakes': { main: 'special-cakes' },
  'wedding-cakes': { main: 'special-cakes' },
  'anniversary-cakes': { main: 'premium-cakes' },
  'graduation-cakes': { main: 'special-cakes' },
  'cheesecakes': { main: 'cheesecakes' },
  'french-cheesecake': { main: 'cheesecakes' },
  'mousse-cakes': { main: 'special-cakes' },
  'plum-cakes': { main: 'plum-cakes' },
  'fruit-cakes': { main: 'fruit-cakes' },
  'fruit-flavoured': { main: 'fruit-cakes' },
  'fresh-fruit-cakes': { main: 'fruit-cakes' },
  'pies': { main: 'pies' },
  'eggless-cakes': { main: 'eggless-cakes' },
  'vegan-cakes': { main: 'eggless-cakes' },
};

export function resolveMainCategoryAndSubcategory(
  rawCategory?: string,
  rawSubcategory?: string
): { mainSlug: string; subSlug: string } {
  const cat = (rawCategory || '').trim().toLowerCase();
  const sub = (rawSubcategory || '').trim().toLowerCase();

  if (!cat && !sub) return { mainSlug: '', subSlug: '' };
  if (cat === 'pastries' || cat === 'sweets-desserts') {
    return { mainSlug: cat, subSlug: '' };
  }

  const isMain = MASTER_CATEGORIES.some((m) => m.slug === cat);
  if (isMain) {
    return { mainSlug: cat, subSlug: sub };
  }

  const mapped = LEGACY_SUBCATEGORY_TO_MAIN[cat];
  if (mapped) {
    return { mainSlug: mapped.main, subSlug: sub || mapped.sub || '' };
  }

  if (sub && LEGACY_SUBCATEGORY_TO_MAIN[sub]) {
    const subMapped = LEGACY_SUBCATEGORY_TO_MAIN[sub];
    return { mainSlug: subMapped.main, subSlug: subMapped.sub || sub };
  }

  return { mainSlug: cat, subSlug: sub };
}

export function matchesCakeSubcategory(p: ProductItem, subSlug: string): boolean {
  if (!subSlug) return true;
  if (p.itemType === 'pastry' || p.itemType === 'sweet') return false;
  if (p.subcategorySlug === subSlug) return true;

  const text = `${p.name} ${p.description} ${(p.availableFlavours || []).join(' ')}`.toLowerCase();
  switch (subSlug) {
    case 'kids-cakes':
      return p.category?.slug === 'kids-cakes' || text.includes('kids') || text.includes('unicorn') || text.includes('rainbow') || text.includes('funfetti');
    case 'adults-cakes':
      return p.category?.slug === 'adults-cakes' || p.category?.slug === 'butterscotch-cakes' || text.includes('coffee') || text.includes('espresso') || text.includes('butterscotch') || text.includes('butter scotch') || text.includes('hazelnut') || text.includes('almond') || text.includes('irish');
    case 'photo-cakes':
      return p.category?.slug === 'photo-cakes' || text.includes('photo');
    case 'chocolate-cakes':
      return p.category?.slug === 'chocolate-cakes' || text.includes('truffle') || text.includes('ganache') || text.includes('chocolate') || text.includes('choco');
    case 'vanilla-cakes':
      return p.category?.slug === 'vanilla-cakes' || text.includes('vanilla') || text.includes('pineapple') || text.includes('vancho') || text.includes('white forest');
    case 'red-velvet-cakes':
      return p.category?.slug === 'red-velvet-cakes' || text.includes('red velvet') || text.includes('red bee') || text.includes('crimson');
    case 'black-forest-cakes':
      return p.category?.slug === 'black-forest-cakes' || p.category?.slug === 'forest-cakes' || text.includes('black forest') || text.includes('white forest') || text.includes('cherry');
    case 'fresh-cream':
      return p.category?.slug === 'fresh-cream';
    case 'premium-cakes':
      return p.category?.slug === 'premium-cakes';
    case 'new-cakes':
      return p.category?.slug === 'new-cakes';
    case 'designer-cakes':
      return p.category?.slug === 'designer-cakes' || p.category?.slug === 'special-cakes' || p.category?.slug === 'premium-cakes' || p.category?.slug === 'new-cakes';
    case 'bento-cakes':
      return p.category?.slug === 'bento-cakes' || text.includes('bento');
    case 'pull-me-up-cakes':
      return p.category?.slug === 'pull-me-up-cakes' || text.includes('pull-me-up') || text.includes('tsunami') || text.includes('waterfall') || text.includes('hammer');
    case 'wedding-cakes':
      return p.category?.slug === 'wedding-cakes' || text.includes('wedding') || text.includes('banquet');
    case 'anniversary-cakes':
      return p.category?.slug === 'anniversary-cakes' || text.includes('anniversary') || text.includes('red velvet') || text.includes('ferrero');
    case 'graduation-cakes':
      return p.category?.slug === 'graduation-cakes' || text.includes('graduation') || text.includes('congratulations') || text.includes('rainbow') || text.includes('gulab jamun');
    case 'cheesecakes':
      return p.category?.slug === 'cheesecakes' || text.includes('cheese cake') || text.includes('cheesecake') || text.includes('viral cheese');
    case 'mousse-cakes':
      return p.category?.slug === 'mousse-cakes' || text.includes('mousse');
    case 'plum-cakes':
      return p.category?.slug === 'plum-cakes' || text.includes('plum') || text.includes('dates');
    case 'fruit-cakes':
      return p.category?.slug === 'fruit-cakes' || text.includes('fruit') || text.includes('mango') || text.includes('berry') || text.includes('pineapple') || text.includes('kiwi') || text.includes('litchi') || text.includes('strawberry') || text.includes('orange') || text.includes('apple');
    case 'pies':
      return p.category?.slug === 'pies' || text.includes('pie') || text.includes('flan');
    case 'eggless-cakes':
      return p.category?.slug === 'eggless-cakes' || p.eggOptionAvailable === false;
    case 'vegan-cakes':
      return Boolean(p.isVegan) || p.category?.slug === 'vegan-cakes' || text.includes('vegan') || text.includes('plant-based') || text.includes('dairy-free');
    default:
      return p.category?.slug === subSlug;
  }
}

export function matchesMainCategoryFilter(p: ProductItem, mainSlug: string, subSlug = ''): boolean {
  if (!mainSlug) return true;
  if (mainSlug === 'pastries') {
    return p.itemType === 'pastry' || p.category?.slug === 'pastries';
  }
  if (mainSlug === 'sweets-desserts') {
    return p.itemType === 'sweet' || p.category?.slug === 'sweets-desserts';
  }
  if (p.itemType === 'pastry' || p.itemType === 'sweet') {
    return false;
  }
  if (subSlug) {
    return matchesCakeSubcategory(p, subSlug);
  }
  if (p.category?.slug === mainSlug) return true;
  const mainCat = MASTER_CATEGORIES.find((m) => m.slug === mainSlug);
  if (!mainCat) {
    return matchesCakeSubcategory(p, mainSlug);
  }
  return mainCat.subcategories.some((sub) => matchesCakeSubcategory(p, sub.slug));
}

export const MASTER_PRODUCTS: ProductItem[] = EXCEL_PRODUCTS;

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

/** Calculates dynamic price from exact weightPrices map or basePrice multiplier. */
export function getPriceForWeight(
  priceOrProduct: number | Pick<ProductItem, 'basePrice' | 'weightPrices'>,
  weight: string,
  overrideBasePrice?: number
): number {
  const productObj = typeof priceOrProduct === 'number' ? null : priceOrProduct;
  const rawBase = overrideBasePrice ?? (productObj ? productObj.basePrice : Number(priceOrProduct));
  const base = Number(rawBase) || 0;
  const lower = String(weight || '').toLowerCase().trim();

  // Prefer explicit Excel weight pricing when available (and no custom store price override diverges from product basePrice)
  if (productObj?.weightPrices) {
    const exactMatch = productObj.weightPrices[weight];
    const normalizedMatch =
      exactMatch ??
      (lower.includes('piece')
        ? productObj.weightPrices['1 Piece'] ?? productObj.weightPrices['Piece']
        : lower.includes('400')
        ? productObj.weightPrices['400g']
        : lower.includes('800')
        ? productObj.weightPrices['800g']
        : lower.includes('500') || lower.includes('0.5')
        ? productObj.weightPrices['500g'] ?? productObj.weightPrices['0.5 kg']
        : lower === '1 kg' || lower === '1kg'
        ? productObj.weightPrices['1 kg'] ?? productObj.weightPrices['1kg']
        : undefined);

    if (typeof normalizedMatch === 'number' && normalizedMatch > 0) {
      if (
        typeof overrideBasePrice === 'number' &&
        productObj.basePrice > 0 &&
        overrideBasePrice !== productObj.basePrice
      ) {
        return Math.round((normalizedMatch * overrideBasePrice) / productObj.basePrice);
      }
      return normalizedMatch;
    }
  }

  if (lower.includes('1 slice') || lower.includes('1 piece') || lower.includes('1 cup') || lower.includes('1 jar')) return base;
  if (lower.includes('box of 2') || lower.includes('pack of 2')) return Math.round(base * 1.95);
  if (lower.includes('box of 4') || lower.includes('pack of 4')) return Math.round(base * 3.8);
  if (lower.includes('box of 6')) return Math.round(base * 5.5);
  if (lower.includes('box of 12')) return Math.round(base * 10.5);

  if (lower.includes('500') || lower.includes('0.5')) return base;
  if (lower.includes('1.5')) return Math.round(base * 2.8);
  if (lower.includes('1')) return Math.round(base * 1.9);
  if (lower.includes('2')) return Math.round(base * 3.6);
  if (lower.includes('3')) return Math.round(base * 5.2);
  if (lower.includes('4')) return Math.round(base * 6.8);
  if (lower.includes('5')) return Math.round(base * 8.4);
  return base;
}

/** Returns friendly serving estimate for a cake weight or pack size. */
export function getServingForWeight(weight: string): string {
  const lower = String(weight || '').toLowerCase();
  if (lower.includes('1 slice') || lower.includes('1 piece') || lower.includes('1 cup') || lower.includes('1 jar')) {
    return 'Individual Treat (Serves 1)';
  }
  if (lower.includes('box of 2') || lower.includes('pack of 2')) return 'Pair Indulgence (Serves 2)';
  if (lower.includes('box of 4') || lower.includes('pack of 4')) return 'Dessert Sharing Box (Serves 3 to 4)';
  if (lower.includes('box of 6')) return 'Celebration Box (Serves 4 to 6)';
  if (lower.includes('box of 12')) return 'Party Sharing Box (Serves 8 to 12)';

  if (lower.includes('400')) return '400g (Serves 3 to 4)';
  if (lower.includes('800')) return '800g (Serves 6 to 8)';
  if (lower.includes('500') || lower.includes('0.5')) return '500g (Serves 4 to 6)';
  if (lower.includes('1.5')) return 'Serves 12 to 16';
  if (lower.includes('1')) return '1 kg (Serves 8 to 12)';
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

  const normalizeProductImages = (p: ProductItem): ProductItem => {
    const isPlum =
      p.category?.slug === 'plum-cakes' ||
      Boolean(p.category?.name?.toLowerCase().includes('plum'));
    return {
      ...p,
      images: Array.isArray(p.images) ? p.images.map(normalizeLocalAssetPath) : [],
      ...(isPlum ? { egglessAvailable: false, eggOptionAvailable: true } : {}),
    };
  };

  const mergedBase = baseProducts
    .filter((p) => !deletedSet.has(p._id) && !deletedSet.has(p.slug))
    .map((p) => {
      const patch = updated[p._id] || updated[p.slug];
      return normalizeProductImages(patch ? { ...p, ...patch } : p);
    });

  const existingIds = new Set(mergedBase.map((p) => p._id));
  const extraAdded = added
    .filter((p) => !deletedSet.has(p._id) && !existingIds.has(p._id))
    .map((p) => {
      const patch = updated[p._id] || updated[p.slug];
      return normalizeProductImages(patch ? { ...p, ...patch } : p);
    });

  return [...extraAdded, ...mergedBase];
}

