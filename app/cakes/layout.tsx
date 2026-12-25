import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Freshly Baked Cakes Menu',
  description:
    "Explore Plum Cakes, Premium Cakes, Special Cakes, Belgian Chocolate Cakes, Fresh Cream Cakes, French Cheesecakes & 100% Eggless Cakes across Kerala.",
  alternates: {
    canonical: '/cakes',
  },
  openGraph: {
    title: "Cakes Menu | Chef's Cake World",
    description:
      "Browse 120+ freshly baked plum cakes, signature Belgian chocolate cakes, fruit cakes, and eggless celebration cakes across Alamcode, Kazhakootam & Trivandrum.",
    url: '/cakes',
  },
};

export default function CakesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
