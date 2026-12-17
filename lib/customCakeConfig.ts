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
    id: 'preset-vanilla-buttercream',
    label: 'Vanilla Rosette Cream',
    src: '/hero section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  },
  {
    id: 'preset-luxury-tier',
    label: 'Celebration Drip Tier',
    src: '/hero section/389b2411a02123d77893478f9f904dee.jpg',
  },
  {
    id: 'preset-floral-bespoke',
    label: 'Bespoke Floral Theme',
    src: '/hero section/c3704644895e682030e64e6b28158764.jpg',
  },
  {
    id: 'preset-chef-signature',
    label: 'Chef Signature Layer',
    src: '/hero section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  },
  {
    id: 'preset-caramel-peanut',
    label: 'Caramel Peanut Crunch',
    src: '/Cake image/glossy-caramel-peanut-crunch-cake.webp',
  },
  {
    id: 'preset-caramel-choc',
    label: 'Glossy Caramel Choco',
    src: '/Cake image/glossy-caramel-chocolate-cake.webp',
  },
];

export function calculateCustomCakeEstimate(weight: string, shape: string, isEggless: boolean): number {
  return (
    (CUSTOM_WEIGHT_ESTIMATES[weight] ?? 2400) +
    (CUSTOM_SHAPE_SURCHARGE[shape] ?? 0) +
    (isEggless ? 100 : 0)
  );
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
