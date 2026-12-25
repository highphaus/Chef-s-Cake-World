import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Custom Birthday & Wedding Cakes',
  description:
    "Design your custom birthday, anniversary, or multi-tier wedding cake at Chef's Cake World. Upload your reference image and order from your nearest Kerala branch.",
  alternates: {
    canonical: '/custom-cakes',
  },
  openGraph: {
    title: "Custom Birthday & Wedding Cakes | Chef's Cake World",
    description:
      "Bespoke theme cakes, wedding tiers, and custom birthday cakes handcrafted fresh across Alamcode, Kazhakootam & Trivandrum.",
    url: '/custom-cakes',
  },
};

export default function CustomCakesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
