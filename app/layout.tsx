import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { BranchProvider } from '@/context/BranchContext';
import { ProductQuickViewProvider } from '@/context/ProductQuickViewContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WelcomePincodePopup from '@/components/common/WelcomePincodePopup';
import ProductQuickViewModal from '@/components/products/ProductQuickViewModal';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#420600',
};

const comfortaa = localFont({
  src: './fonts/comfortaa-latin.woff2',
  weight: '500 700',
  style: 'normal',
  variable: '--font-heading',
  display: 'swap',
});

const quicksand = localFont({
  src: './fonts/quicksand-latin.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-body',
  display: 'swap',
});

const fredoka = localFont({
  src: './fonts/fredoka-latin.woff2',
  weight: '500 700',
  style: 'normal',
  variable: '--font-rounded',
  display: 'swap',
});

const resolvedVercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (resolvedVercelUrl ? `https://${resolvedVercelUrl}` : 'https://chefscakeworld.vercel.app')
).replace(/\/+$/, '');

export const metadata: Metadata = {
  title: {
    default: "Chef's Cake World | Freshly Baked Celebration Cakes & Pastries",
    template: "%s | Chef's Cake World",
  },
  description:
    "Chef's Cake World delivers freshly baked birthday cakes, signature Belgian chocolate cakes, custom wedding cakes, French pastries, and 100% eggless cakes across Kerala (Attingal, Kazhakootam, Trivandrum).",
  keywords: [
    'cake shop Kerala',
    'bakery Attingal',
    'cake delivery Kazhakootam',
    'custom cakes Trivandrum',
    'birthday cake Kerala',
    'wedding cake',
    'eggless cakes',
    "Chef's Cake World",
  ],
  applicationName: "Chef's Cake World",
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/logo/chefcake.png', type: 'image/png', sizes: '256x256' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/logo/chefcake.png', sizes: '256x256', type: 'image/png' }],
  },
  openGraph: {
    title: "Chef's Cake World | Freshly Baked Celebration Cakes & Pastries",
    description:
      "Freshly baked birthday cakes, Belgian chocolate cakes, custom wedding tiers, French pastries, and 100% eggless cakes across Attingal, Kazhakootam & Trivandrum.",
    url: '/',
    siteName: "Chef's Cake World",
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: '/logo/og-preview.jpg',
        width: 1200,
        height: 630,
        alt: "Chef's Cake World — Freshly Baked Celebration Cakes & Pastries",
        type: 'image/jpeg',
      },
      {
        url: '/logo/chefcake.png',
        width: 256,
        height: 256,
        alt: "Chef's Cake World Logo",
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Chef's Cake World | Freshly Baked Celebration Cakes & Pastries",
    description:
      "Order freshly baked celebration cakes, Belgian chocolate cakes, custom wedding cakes & French pastries across Kerala.",
    images: ['/logo/og-preview.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${comfortaa.variable} ${quicksand.variable} ${fredoka.variable} font-sans`}
    >
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-brand-cream text-brand-chocolate antialiased selection:bg-brand-caramel selection:text-white relative">
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <BranchProvider>
                <ProductQuickViewProvider>
                  <Header />
                  <main className="flex-grow overflow-x-clip max-w-full">{children}</main>
                  <Footer />
                  <WelcomePincodePopup />
                  <ProductQuickViewModal />
                </ProductQuickViewProvider>
              </BranchProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

