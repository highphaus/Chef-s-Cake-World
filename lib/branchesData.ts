import { normalizeLocalAssetPath } from './imageUtils';

export interface BranchItem {
  _id?: string;
  branchCode: string;
  name: string;
  shortName: string;
  address: string;
  phone: string;
  rawPhone: string;
  email: string;
  openingHours: string;
  serviceablePincodes: string[];
  city: string;
  pickupAvailable: boolean;
  mapQuery: string;
  mapUrl?: string;
  landmark: string;
  image?: string;
  imageZoomOut?: boolean;
  defaultDeliveryFee?: number;
}

export const OFFICIAL_BRANCHES: BranchItem[] = [
  {
    branchCode: 'CCW-KL-06',
    name: "Chef's Cake World, Vetturoad (Kaniyapuram)",
    shortName: 'Vetturoad (Kaniyapuram)',
    address: 'Vetturoad Junction, Kaniyapuram, Kazhakootam, Thiruvananthapuram, Kerala 695301',
    phone: '+91 89210 29932',
    rawPhone: '8921029932',
    email: 'chefs.cakeworld@gmail.com',
    openingHours: '09:00 AM - 11:00 PM',
    serviceablePincodes: ['695301', '695317', '695316', '695302', '695589'],
    city: 'Kaniyapuram, Kazhakootam',
    pickupAvailable: true,
    mapQuery: "Chef's Cake World Vetturoad Kaniyapuram",
    mapUrl: 'https://maps.app.goo.gl/kZZ4BkUdYE1kBwKn6',
    landmark: 'Vetturoad Junction, NH Bypass, Kaniyapuram',
    image: '/Branches/Vetturoad.webp'
  },
  {
    branchCode: 'CCW-KL-01',
    name: "Chef's Cake World, Mannanthala",
    shortName: 'Mannanthala',
    address: 'Mannanthala Junction, MC Road, Thiruvananthapuram, Kerala 695015',
    phone: '+91 97458 31777',
    rawPhone: '9745831777',
    email: 'chefs.cakeworld@gmail.com',
    openingHours: '09:00 AM - 10:30 PM',
    serviceablePincodes: ['695015', '695044', '695017', '695043'],
    city: 'Mannanthala, Trivandrum',
    pickupAvailable: true,
    mapQuery: "Chef's Cake World Mannanthala Thiruvananthapuram",
    landmark: 'Mannanthala Main Junction, MC Road',
    image: '/Branches/Mannanthala.webp'
  },
  {
    branchCode: 'CCW-KL-08',
    name: "Chef's Cake World, Chanthavila",
    shortName: 'Chanthavila',
    address: 'Chanthavila Junction, Kazhakootam, Thiruvananthapuram, Kerala 695584',
    phone: '+91 89216 16512',
    rawPhone: '8921616512',
    email: 'chefs.cakeworld@gmail.com',
    openingHours: '09:00 AM - 10:30 PM',
    serviceablePincodes: ['695584', '695585', '695586', '695313'],
    city: 'Chanthavila, Kazhakootam',
    pickupAvailable: true,
    mapQuery: "Chef's Cake World Chanthavila Kazhakootam",
    landmark: 'Near Chanthavila Junction, Technopark Phase III Road',
    image: '/Branches/Keezhthonnakkal.webp'
  },
  {
    branchCode: 'CCW-KL-02',
    name: "Chef's Cake World, Ambalathinkara (Kazhakootam)",
    shortName: 'Ambalathinkara (Kazhakootam)',
    address: 'Ambalathinkara, Kazhakootam, Thiruvananthapuram, Kerala 695582',
    phone: '+91 70252 21777',
    rawPhone: '7025221777',
    email: 'chefs.cakeworld@gmail.com',
    openingHours: '09:00 AM - 11:00 PM',
    serviceablePincodes: ['695582', '695581', '695583'],
    city: 'Kazhakootam',
    pickupAvailable: true,
    mapQuery: "Chef's Cake World Ambalathinkara Kazhakootam",
    landmark: 'Near Ambalathinkara Main Road, Kazhakootam',
    image: '/Branches/Ambalathinkara.webp'
  },
  {
    branchCode: 'CCW-KL-04',
    name: "Chef's Cake World, Ulloor",
    shortName: 'Ulloor',
    address: 'Ulloor Junction, Medical College Road, Thiruvananthapuram, Kerala 695011',
    phone: '+91 80866 66207',
    rawPhone: '8086666207',
    email: 'chefs.cakeworld@gmail.com',
    openingHours: '09:00 AM - 10:30 PM',
    serviceablePincodes: ['695011', '695016', '695081', '695031', '695005'],
    city: 'Trivandrum City',
    pickupAvailable: true,
    mapQuery: "Chef's Cake World Ulloor Thiruvananthapuram",
    landmark: 'Near Ulloor Signal Junction',
    image: '/Branches/Ulloor.webp'
  },
  {
    branchCode: 'CCW-KL-07',
    name: "Chef's Cake World, Alamcode",
    shortName: 'Alamcode',
    address: 'Alamcode Junction, NH66, Thiruvananthapuram, Kerala 695102',
    phone: '+91 98479 60677',
    rawPhone: '9847960677',
    email: 'chefs.cakeworld@gmail.com',
    openingHours: '09:00 AM - 10:30 PM',
    serviceablePincodes: ['695102', '695101', '695103', '695104', '695105', '695605', '695606', '695601', '695304', '695306', '695308', '695309'],
    city: 'Alamcode',
    pickupAvailable: true,
    mapQuery: "Chef's Cake World Alamcode Thiruvananthapuram",
    landmark: 'Alamcode Junction, NH66 Main Road',
    image: '/Branches/Alamcode.webp'
  },
  {
    branchCode: 'CCW-KL-03',
    name: "Chef's Cake World, Kumarapuram",
    shortName: 'Kumarapuram',
    address: 'Kumarapuram, Medical College PO, Thiruvananthapuram, Kerala 695011',
    phone: '+91 90722 22655',
    rawPhone: '9072222655',
    email: 'chefs.cakeworld@gmail.com',
    openingHours: '09:00 AM - 10:30 PM',
    serviceablePincodes: ['695033', '695037', '695024', '695035', '695001', '695004', '695014', '695030'],
    city: 'Trivandrum City',
    pickupAvailable: true,
    mapQuery: "Chef's Cake World Kumarapuram Thiruvananthapuram",
    landmark: 'Near Medical College, Kumarapuram Road',
    image: '/Branches/kumarapuram.webp'
  },
  {
    branchCode: 'CCW-KL-05',
    name: "Chef's Cake World, Vattappara",
    shortName: 'Vattappara',
    address: 'Main Road, Vattappara, Thiruvananthapuram, Kerala 695028',
    phone: '+91 97458 41777',
    rawPhone: '9745841777',
    email: 'chefs.cakeworld@gmail.com',
    openingHours: '09:00 AM - 10:30 PM',
    serviceablePincodes: ['695028', '695561', '695541', '695542', '695562'],
    city: 'Vattappara',
    pickupAvailable: true,
    mapQuery: "Chef's Cake World Vattappara Thiruvananthapuram",
    landmark: 'Vattappara Main Junction',
    image: '/Branches/Vattapaara.webp'
  }
];

export interface NearestBranchResult {
  branch: BranchItem;
  isDirectServiceable: boolean;
  distanceEstimate: string;
  estimatedDeliveryHours: number;
  deliveryFee: number;
  message: string;
}

export const ADMIN_BRANCHES_OVERRIDE_KEY = 'ccw_admin_branches_override';

export interface AdminBranchesOverride {
  added: BranchItem[];
  updated: Record<string, Partial<BranchItem>>;
  deletedCodes: string[];
}

export function readAdminBranchesOverride(): AdminBranchesOverride {
  if (typeof window === 'undefined') {
    return { added: [], updated: {}, deletedCodes: [] };
  }
  try {
    const raw = localStorage.getItem(ADMIN_BRANCHES_OVERRIDE_KEY);
    if (!raw) return { added: [], updated: {}, deletedCodes: [] };
    const parsed = JSON.parse(raw);
    return {
      added: Array.isArray(parsed?.added) ? parsed.added : [],
      updated: parsed?.updated && typeof parsed.updated === 'object' ? parsed.updated : {},
      deletedCodes: Array.isArray(parsed?.deletedCodes) ? parsed.deletedCodes : [],
    };
  } catch {
    return { added: [], updated: {}, deletedCodes: [] };
  }
}

export function writeAdminBranchesOverride(next: AdminBranchesOverride): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ADMIN_BRANCHES_OVERRIDE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('ccw:branches-updated'));
  } catch {
    // Ignore storage quota errors
  }
}

/** Merges base/API shops with local admin additions, edits, and deletions. */
export function applyAdminBranchOverrides(baseBranches: BranchItem[] = OFFICIAL_BRANCHES): BranchItem[] {
  const { added, updated, deletedCodes } = readAdminBranchesOverride();
  const deletedSet = new Set(deletedCodes.map((c) => c.toUpperCase()));

  const replaceLegacyAttingal = (val?: string) =>
    typeof val === 'string' ? val.replace(/attingal/gi, 'Alamcode') : val;

  const normalizeBranchImage = (b: BranchItem): BranchItem => {
    const cleanImg = replaceLegacyAttingal(b.image);
    return {
      ...b,
      name: replaceLegacyAttingal(b.name) || b.name,
      shortName: replaceLegacyAttingal(b.shortName) || b.shortName,
      city: replaceLegacyAttingal(b.city) || b.city,
      address: replaceLegacyAttingal(b.address) || b.address,
      landmark: replaceLegacyAttingal(b.landmark) || b.landmark,
      mapQuery: replaceLegacyAttingal(b.mapQuery) || b.mapQuery,
      image: normalizeLocalAssetPath(
        b.branchCode.toUpperCase() === 'CCW-KL-07' ? '/Branches/Alamcode.webp' : cleanImg
      ),
    };
  };

  const mergedBase = baseBranches
    .filter((b) => !deletedSet.has(b.branchCode.toUpperCase()) && !(b._id && deletedSet.has(b._id.toUpperCase())))
    .map((b) => {
      const patch = updated[b.branchCode] || (b._id ? updated[b._id] : undefined);
      return normalizeBranchImage(patch ? { ...b, ...patch } : b);
    });

  const existingCodes = new Set(mergedBase.map((b) => b.branchCode.toUpperCase()));
  const extraAdded = added
    .filter((b) => !deletedSet.has(b.branchCode.toUpperCase()) && !existingCodes.has(b.branchCode.toUpperCase()))
    .map((b) => {
      const patch = updated[b.branchCode] || (b._id ? updated[b._id] : undefined);
      return normalizeBranchImage(patch ? { ...b, ...patch } : b);
    });

  return [...mergedBase, ...extraAdded];
}

export function findNearestBranchByPincode(rawPin: string, customBranches?: BranchItem[]): NearestBranchResult | null {
  const pin = rawPin.replace(/\D/g, '').trim();
  if (pin.length !== 6) return null;

  const branches = customBranches && customBranches.length > 0
    ? customBranches
    : applyAdminBranchOverrides(OFFICIAL_BRANCHES);
  if (branches.length === 0) return null;

  // 1. Exact match in branch's dedicated serviceable pincodes
  for (const b of branches) {
    if (b.serviceablePincodes.includes(pin)) {
      return {
        branch: b,
        isDirectServiceable: true,
        distanceEstimate: 'Under 3-5 km (Primary Hub)',
        estimatedDeliveryHours: 2,
        deliveryFee: b.defaultDeliveryFee ?? 40,
        message: `Great news! Your location (${pin}) is within direct 2-hour doorstep delivery from our ${b.shortName} shop.`
      };
    }
  }

  // 2. Regional prefix proximity rules for Kerala / Trivandrum PIN codes
  const prefix3 = pin.substring(0, 3);
  const prefix4 = pin.substring(0, 4);

  // Alamcode belt (6951xx)
  if (prefix4 === '6951') {
    const target = branches.find(b => b.branchCode === 'CCW-KL-07') || branches[0];
    return {
      branch: target,
      isDirectServiceable: true,
      distanceEstimate: 'Approx. 4-6 km',
      estimatedDeliveryHours: 2,
      deliveryFee: target.defaultDeliveryFee ?? 49,
      message: `Your nearest branch is Chef's Cake World ${target.shortName}. Express delivery is available!`
    };
  }

  // Kazhakootam, Ambalathinkara & Vetturoad belt (69558x, 69531x)
  if (prefix4 === '6955' || prefix4 === '6953') {
    const target = branches.find(b => b.branchCode === 'CCW-KL-02') || branches[0];
    return {
      branch: target,
      isDirectServiceable: true,
      distanceEstimate: 'Approx. 3-6 km',
      estimatedDeliveryHours: 2,
      deliveryFee: target.defaultDeliveryFee ?? 45,
      message: `Your nearest shop is Chef's Cake World ${target.shortName} (${target.city}). Delivery ready within 2 hours.`
    };
  }

  // Trivandrum City / Medical College / Ulloor / Kumarapuram belt (6950xx)
  if (prefix4 === '6950') {
    const isVattapparaBelt = ['695028', '695043', '695020'].includes(pin);
    const target =
      branches.find(b => b.branchCode === (isVattapparaBelt ? 'CCW-KL-05' : 'CCW-KL-04')) ||
      branches[0];
    return {
      branch: target,
      isDirectServiceable: true,
      distanceEstimate: 'Approx. 4-8 km',
      estimatedDeliveryHours: 2,
      deliveryFee: target.defaultDeliveryFee ?? 49,
      message: `Your nearest shop is Chef's Cake World ${target.shortName}. Rapid delivery available.`
    };
  }

  // Other Trivandrum / Kerala (695xxx)
  if (prefix3 === '695') {
    const target = branches.find(b => b.branchCode === 'CCW-KL-07') || branches[0];
    return {
      branch: target,
      isDirectServiceable: true,
      distanceEstimate: 'Within Trivandrum District',
      estimatedDeliveryHours: 3,
      deliveryFee: 60,
      message: `Nearest fulfillment hub: Chef's Cake World ${target.shortName}. Same-day doorstep delivery available.`
    };
  }

  // Outside Trivandrum / General Kerala
  const defaultHub = branches.find(b => b.branchCode === 'CCW-KL-07') || branches[0];
  return {
    branch: defaultHub,
    isDirectServiceable: false,
    distanceEstimate: 'Extended Kerala Zone',
    estimatedDeliveryHours: 4,
    deliveryFee: 99,
    message: `Nearest hub is our ${defaultHub.shortName} branch. For special out-of-district deliveries, please call us directly at ${defaultHub.phone}.`
  };
}

// Core signature items always freshly stocked at every branch so every category stays well covered
const UNIVERSAL_CORE_SLUGS = new Set([
  'belgian-chocolate-truffle-cake',
  'signature-belgian-chocolate-truffle-pastry',
  'red-velvet-cream-cheese-pastry',
  'german-black-forest-gateau-pastry',
  'blueberry-baked-cheesecake',
  'fresh-mango-berry-fruit-cake',
  'white-forest-fresh-cream-cake',
  'belgian-hazelnut-premium-cake',
  'pure-vegetarian-dutch-truffle-gateau',
]);

// Regional branch exclusions so each local kitchen reflects its own curated stock
const BRANCH_UNAVAILABLE_SLUGS: Record<string, string[]> = {
  'CCW-KL-01': ['contemporary-semi-naked-berry-banquet-tier', 'custom-edible-memories-photo-cake', 'toasted-coconut-cocoa-pastry', 'motichoor-ladoo-rabdi-mousse-parfait'],
  'CCW-KL-02': ['regal-pearl-white-truffle-anniversary-tier', 'saffron-rasmalai-tres-leches-dessert', 'white-chocolate-marble-pastry'],
  'CCW-KL-03': ['magical-unicorn-rainbow-kids-fantasy-cake', 'pistachio-chocolate-truffle-pastry', 'golden-butterscotch-caramel-crunch'],
  'CCW-KL-04': ['dark-callebaut-ganache-mirror-cake', 'caramel-almond-crunch-pastry', 'royal-gulab-jamun-fusion-dessert-cup'],
  'CCW-KL-05': ['ferrero-rocher-hazelnut-praline-luxe', 'contemporary-semi-naked-berry-banquet-tier', 'rainbow-layered-cream-pastry', 'lotus-biscoff-cream-cheesecake'],
  'CCW-KL-06': ['decadent-dark-truffle-roasted-hazelnut', 'white-forest-cherry-pastry', 'eggless-pistachio-kulfi-saffron-bliss'],
  'CCW-KL-07': ['toasted-coconut-cocoa-pastry', 'triple-chocolate-mousse-drip-cake'],
  'CCW-KL-08': ['german-black-forest-gateau-pastry', 'motichoor-ladoo-rabdi-mousse-parfait'],
  'CCW-KL-09': ['regal-pearl-white-truffle-anniversary-tier', 'lotus-biscoff-cream-cheesecake', 'pistachio-chocolate-truffle-pastry', 'custom-edible-memories-photo-cake'],
};

export const ADMIN_STORE_INVENTORY_KEY = 'ccw_store_inventory_v1';

export interface StoreStockEntry {
  isAvailable: boolean;
  stockCount: number;
  dailyCapacity: number;
  branchPrice?: number;
  updatedAt?: string;
}

export function readAllStoreInventory(): Record<string, Record<string, StoreStockEntry>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(ADMIN_STORE_INVENTORY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function readStoreInventory(branchCode: string): Record<string, StoreStockEntry> {
  if (!branchCode) return {};
  const all = readAllStoreInventory();
  return all[branchCode.toUpperCase()] || {};
}

export function writeStoreInventory(branchCode: string, entries: Record<string, StoreStockEntry>): void {
  if (typeof window === 'undefined' || !branchCode) return;
  try {
    const all = readAllStoreInventory();
    all[branchCode.toUpperCase()] = entries;
    localStorage.setItem(ADMIN_STORE_INVENTORY_KEY, JSON.stringify(all));
    window.dispatchEvent(new Event('ccw:store-inventory-updated'));
  } catch {
    // Ignore storage quota errors
  }
}

/** Resolves effective stock status, quantity, and store price for a product at a branch. */
export function getProductStockForBranch(
  product: { slug?: string; _id?: string; basePrice?: number; availableBranches?: string[] },
  branchCode?: string | null
): StoreStockEntry {
  const defaultAvailable = checkDefaultBranchStock(product, branchCode);
  if (!branchCode) {
    return {
      isAvailable: defaultAvailable,
      stockCount: defaultAvailable ? 25 : 0,
      dailyCapacity: 50,
    };
  }

  const invMap = readStoreInventory(branchCode);
  const override =
    (product.slug && invMap[product.slug]) ||
    (product._id && invMap[product._id]);

  if (override) {
    return {
      ...override,
      isAvailable: Boolean(override.isAvailable) && override.stockCount > 0,
    };
  }

  return {
    isAvailable: defaultAvailable,
    stockCount: defaultAvailable ? 20 : 0,
    dailyCapacity: 40,
  };
}

function checkDefaultBranchStock(
  product: { slug?: string; _id?: string; availableBranches?: string[] },
  branchCode?: string | null
): boolean {
  if (!branchCode) return true;
  if (Array.isArray(product.availableBranches) && product.availableBranches.length > 0) {
    return product.availableBranches.includes(branchCode);
  }
  const slug = product.slug || '';
  if (slug && UNIVERSAL_CORE_SLUGS.has(slug)) return true;

  const excluded = BRANCH_UNAVAILABLE_SLUGS[branchCode];
  if (excluded && slug && excluded.includes(slug)) {
    return false;
  }
  return true;
}

/** Checks whether a cake or pastry is stocked at the given branch (including live store stock updates). */
export function isProductAvailableAtBranch(
  product: { slug?: string; _id?: string; availableBranches?: string[] },
  branchCode?: string | null
): boolean {
  if (!branchCode) return true;
  const stock = getProductStockForBranch(product, branchCode);
  return stock.isAvailable && stock.stockCount > 0;
}

export const STORE_ADMINS_STORAGE_KEY = 'ccw_store_admins_v1';

/** Normalize a branch phone string to a WhatsApp `wa.me` 91-prefixed digit string. */
export function formatWhatsAppDigits(rawPhone?: string): string {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  if (digits.length > 10) return `91${digits.slice(-10)}`;
  return '919847960677';
}

export interface StoreAdminAccount {
  _id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  branchCode: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'BRANCH_MANAGER' | 'BRANCH_STAFF' | 'DELIVERY_STAFF';
  permissions?: string[];
  isActive: boolean;
  updatedAt?: string;
}

export const DEFAULT_STORE_ADMINS: StoreAdminAccount[] = OFFICIAL_BRANCHES.map((b) => ({
  _id: `admin_${b.branchCode}`,
  name: `${b.shortName} Store Admin`,
  email: `${b.shortName.toLowerCase().split(' ')[0].replace(/[^a-z0-9]/g, '')}@chefscakeworld.com`,
  phone: b.rawPhone,
  password: 'Store@123',
  branchCode: b.branchCode,
  role: 'BRANCH_MANAGER',
  isActive: true,
}));

export function readStoreAdmins(): StoreAdminAccount[] {
  if (typeof window === 'undefined') return DEFAULT_STORE_ADMINS;
  try {
    const raw = localStorage.getItem(STORE_ADMINS_STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_ADMINS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_STORE_ADMINS;
  } catch {
    return DEFAULT_STORE_ADMINS;
  }
}

export function writeStoreAdmins(accounts: StoreAdminAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORE_ADMINS_STORAGE_KEY, JSON.stringify(accounts));
    window.dispatchEvent(new Event('ccw:store-admins-updated'));
  } catch {
    // Ignore storage quota errors
  }
}

export function findAssignedAdminByIdentifier(identifier: string): StoreAdminAccount | undefined {
  const clean = String(identifier || '').trim().toLowerCase();
  if (!clean) return undefined;
  const cleanDigits = clean.replace(/\D/g, '');
  const list = readStoreAdmins();
  return list.find(
    (a) =>
      a.email.toLowerCase() === clean ||
      (cleanDigits.length >= 8 && a.phone.replace(/\D/g, '').endsWith(cleanDigits.slice(-10))) ||
      a.branchCode.toLowerCase() === clean
  );
}

