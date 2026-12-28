import { normalizeLocalAssetPath } from '@/lib/imageUtils';

export interface InspirationPreset {
  id: string;
  label: string;
  src: string;
}

export const CUSTOM_OCCASIONS = [
  'Birthday Celebration',
  'Wedding Reception',
  'Anniversary Milestone',
  'Baby Shower / Gender Reveal',
  'Engagement / Ring Ceremony',
  'Kids Fantasy Theme',
  'Corporate Milestone',
  'Bespoke Sculpted Art',
];

export const CUSTOM_FLAVOURS = [
  'Belgian Chocolate Truffle',
  'Dutch Dark Couverture Ganache',
  'Fresh Red Velvet Cream Cheese',
  'Lotus Biscoff Speculoos',
  'Tahitian Vanilla & Fresh Fruit',
  'Ferrero Hazelnut Praline',
  'Kesar Pista Royal Heritage',
  'Espresso Mocha Caramel',
];

export const CUSTOM_SHAPES = [
  'Classic Round',
  'Square Tier',
  'Romantic Heart',
  'Multi-Tier Grand Luxe',
  'Sculpted 3D Fondant',
];

export const CUSTOM_WEIGHTS = [
  '1.5 kg (Serves 10-12)',
  '2 kg (Serves 15-18)',
  '3 kg (Serves 25-30)',
  '4 kg (Serves 35-40)',
  '5+ kg (Grand Event)',
];

export const CUSTOM_WEIGHT_ESTIMATES: Record<string, number> = {
  '1.5 kg (Serves 10-12)': 1850,
  '2 kg (Serves 15-18)': 2400,
  '3 kg (Serves 25-30)': 3550,
  '4 kg (Serves 35-40)': 4650,
  '5+ kg (Grand Event)': 5900,
};

export const CUSTOM_SHAPE_SURCHARGE: Record<string, number> = {
  'Classic Round': 0,
  'Square Tier': 150,
  'Romantic Heart': 150,
  'Multi-Tier Grand Luxe': 600,
  'Sculpted 3D Fondant': 750,
};

export const CUSTOM_INSPIRATION_PRESETS: InspirationPreset[] = [
  {
    id: 'preset-black-forest',
    label: 'Black Forest Gateau',
    src: '/Cakes/black forest.webp',
  },
  {
    id: 'preset-white-forest',
    label: 'White Forest Cherry',
    src: '/Cakes/White Forest.webp',
  },
  {
    id: 'preset-belgian-milk',
    label: 'Belgian Chocolate Flake',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 4.25.44 PM.webp',
  },
  {
    id: 'preset-pista-glaze',
    label: 'Pistachio Nutty Glaze',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM (1).webp',
  },
  {
    id: 'preset-mango-glaze',
    label: 'Fresh Mango Glaze',
    src: '/Cakes/Mango.webp',
  },
  {
    id: 'preset-cashew-nut',
    label: 'Nutty Bubble Crunch',
    src: '/Cakes/Nutty Bubble.webp',
  },
  {
    id: 'preset-white-truffle',
    label: 'White Truffle Almond',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 4.25.45 PM.webp',
  },
  {
    id: 'preset-vancho',
    label: 'Vancho Fantasy',
    src: '/Cakes/Vancho.webp',
  },
  {
    id: 'preset-choco-pista',
    label: 'Choco Pista Nutty',
    src: '/Cakes/6.webp',
  },
  {
    id: 'preset-italian-fudge',
    label: 'Italian Fudge',
    src: '/Cakes/Italian fudge.webp',
  },
  {
    id: 'preset-mexican-coffee',
    label: 'Mexican Coffee',
    src: '/Cakes/Mexican coffee.webp',
  },
  {
    id: 'preset-red-velvet-blossom',
    label: 'Red Velvet Blossom',
    src: '/Cakes/Red Velvet.webp',
  },
  {
    id: 'preset-caramel-butterscotch',
    label: 'Caramel Butterscotch Crunch',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 8.05.34 PM.webp',
  },
  {
    id: 'preset-rainbow-slice',
    label: 'Rainbow Layer Slice',
    src: '/Cakes/9.jpg.webp',
  },
  {
    id: 'preset-chocolate-ganache-slice',
    label: 'Dark Chocolate Ganache Slice',
    src: '/Cakes/10.jpg.webp',
  },
  {
    id: 'preset-strawberry-swirl',
    label: 'Strawberry Swirl Mirror',
    src: '/Cakes/11.jpg.webp',
  },
  {
    id: 'preset-milky-nut',
    label: 'Milky Nut White Truffle',
    src: '/Cakes/12.webp',
  },
  {
    id: 'preset-butterscotch-cashew',
    label: 'Caramel Butterscotch Cashew',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 8.05.34 PM.webp',
  },
  {
    id: 'preset-choco-butterscotch-crunch',
    label: 'Choco Butterscotch Crunch',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 8.57.43 PM.webp',
  },
  {
    id: 'preset-dark-chocochip',
    label: 'Dark Chocochip Ganache',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 9.01.25 PM.webp',
  },
  {
    id: 'preset-milk-chocochip',
    label: 'Milk Chocolate Truffle',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 9.12.19 PM.webp',
  },
  {
    id: 'preset-golden-pineapple',
    label: 'Golden Pineapple Drip',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 9.18.19 PM.webp',
  },
  {
    id: 'preset-ferrero-rocher',
    label: 'Ferrero Rocher Praline',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 9.22.21 PM.webp',
  },
  {
    id: 'preset-raffaello-coconut',
    label: 'Raffaello Coconut Cream',
    src: '/Cakes/WhatsApp Image 2026-12-23 at 9.29.50 PM.webp',
  },
  {
    id: 'preset-custom-theme-kids',
    label: 'Custom Theme & Kids Tiers',
    src: '/Hero/Mobiles/06m.webp',
  },
];

export function calculateCustomCakeEstimate(weight: string, shape: string, isEggless: boolean): number {
  const normalizedWeight = weight.trim().toLowerCase();
  let weightPrice = CUSTOM_WEIGHT_ESTIMATES[weight];

  if (weightPrice == null && normalizedWeight) {
    const match = normalizedWeight.match(/(\d+(?:\.\d+)?)\s*(kg|g|gram|grams)?/);
    if (match) {
      let kg = parseFloat(match[1]);
      if (match[2] && match[2].startsWith('g')) {
        kg = kg / 1000;
      }
      if (Number.isFinite(kg) && kg > 0) {
        weightPrice = Math.max(600, Math.round(kg * 1200));
      }
    }
  }

  const shapeKey = Object.keys(CUSTOM_SHAPE_SURCHARGE).find(
    (k) => k.toLowerCase() === shape.trim().toLowerCase()
  );

  return (
    (weightPrice ?? 2400) +
    (shapeKey ? CUSTOM_SHAPE_SURCHARGE[shapeKey] : 0) +
    (isEggless ? 100 : 0)
  );
}

export function isCustomCakeItem(
  item: { productSlug?: string; productId?: string; productName?: string } | null | undefined
): boolean {
  if (!item) return false;
  return (
    item.productSlug === 'custom-cake' ||
    String(item.productId || '').startsWith('custom-cake') ||
    String(item.productName || '').toLowerCase().startsWith('custom ')
  );
}

/** Resolves any cake image (uploaded data URL, /Cakes/... relative path, or https URL) to a clean WhatsApp-clickable URL. */
export function resolveWhatsAppImageUrl(
  imgSrc: string | undefined,
  siteOrigin: string,
  dataUrlProxyPath?: string
): string {
  const raw = String(imgSrc || '').trim();
  if (!raw) return '';
  if (raw.startsWith('data:image/')) {
    return dataUrlProxyPath ? `${siteOrigin.replace(/\/+$/, '')}${dataUrlProxyPath}` : '';
  }
  const normalizedOrigin = siteOrigin.replace(/\/+$/, '') || 'https://www.chefscakeworld.com';
  const normalizedLocal = raw.startsWith('/') ? normalizeLocalAssetPath(raw) : raw;
  try {
    const abs = new URL(normalizedLocal, `${normalizedOrigin}/`).href;
    // Escape parentheses so WhatsApp does not cut off auto-detected links
    return abs.replace(/\(/g, '%28').replace(/\)/g, '%29');
  } catch {
    return '';
  }
}

/** Converts a base64 data URL into a browser File object for native sharing or download. */
export function dataUrlToImageFile(dataUrl: string, filename = 'cake.jpg'): File | null {
  try {
    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) return null;
    const mime = match[1];
    const binary = atob(match[2]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], filename, { type: mime });
  } catch {
    return null;
  }
}

/** Converts any cake image source (data URL, relative /Cakes/... path, or HTTPS URL) into a JPEG/image File for WhatsApp sharing. */
export async function imageSourceToFile(src: string, filename = 'cake.jpg'): Promise<File | null> {
  const cleanSrc = String(src || '').trim();
  if (!cleanSrc) return null;

  if (cleanSrc.startsWith('data:image/')) {
    return dataUrlToImageFile(cleanSrc, filename);
  }

  try {
    const normalized = cleanSrc.startsWith('/') ? normalizeLocalAssetPath(cleanSrc) : cleanSrc;
    const resp = await fetch(normalized);
    if (!resp.ok) return null;
    const blob = await resp.blob();

    // Convert WebP or unknown formats to JPEG for widest WhatsApp mobile compatibility
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      try {
        const objUrl = URL.createObjectURL(blob);
        const jpegBlob = await new Promise<Blob | null>((resolve) => {
          const img = new window.Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth || img.width || 800;
            canvas.height = img.naturalHeight || img.height || 800;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              URL.revokeObjectURL(objUrl);
              resolve(null);
              return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(
              (out) => {
                URL.revokeObjectURL(objUrl);
                resolve(out);
              },
              'image/jpeg',
              0.9
            );
          };
          img.onerror = () => {
            URL.revokeObjectURL(objUrl);
            resolve(null);
          };
          img.src = objUrl;
        });
        if (jpegBlob) {
          const jpgName = filename.replace(/\.[a-z0-9]+$/i, '') + '.jpg';
          return new File([jpegBlob], jpgName, { type: 'image/jpeg' });
        }
      } catch {
        // Fallback to raw blob file below
      }
    }

    const mime = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg';
    return new File([blob], filename, { type: mime });
  } catch {
    return null;
  }
}

/** Attempts native mobile file share (attaches actual cake image(s) + text into WhatsApp on Android/iOS). */
export async function shareCustomImagesWithText(params: {
  title: string;
  text: string;
  imageSources: string[];
}): Promise<boolean> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
  try {
    const resolved = await Promise.all(
      params.imageSources.slice(0, 4).map((src, idx) => imageSourceToFile(src, `cake-${idx + 1}.jpg`))
    );
    const files = resolved.filter((f): f is File => Boolean(f));
    if (
      files.length > 0 &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files })
    ) {
      await navigator.share({
        title: params.title,
        text: params.text,
        files,
      });
      return true;
    }
  } catch {
    // User cancelled or unsupported on desktop
  }
  return false;
}

/** Resizes and compresses a user-selected image file into a compact JPEG data URL. */
export function compressCakeImageToDataUrl(file: File, maxDim = 900, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Unsupported image format'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
