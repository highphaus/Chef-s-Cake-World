import type { Metadata, Viewport } from 'next';
import React, { Suspense } from 'react';
import localFont from 'next/font/local';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { BranchProvider } from '@/context/BranchContext';
import { ProductQuickViewProvider } from '@/context/ProductQuickViewContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import GlobalModals from '@/components/common/GlobalModals';
import PageBackBar from '@/components/common/PageBackBar';
import MetaPixel from '@/components/analytics/MetaPixel';
import { getCanonicalSiteUrl } from '@/lib/seo';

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

const siteUrl = getCanonicalSiteUrl();

export const metadata: Metadata = {
  title: {
    default: "Chef's Cake World | Freshly Baked Celebration & Custom Cakes",
    template: "%s | Chef's Cake World",
  },
  description:
    "Chef's Cake World delivers freshly baked birthday cakes, signature Belgian chocolate cakes, custom wedding cakes, festive plum cakes, and 100% eggless cakes across Kerala (Alamcode, Kazhakootam, Trivandrum).",
  keywords: [
    'cake shop Kerala',
    'bakery Alamcode',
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
    canonical: `${siteUrl}/`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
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
    title: "Chef's Cake World | Freshly Baked Celebration & Custom Cakes",
    description:
      "Freshly baked birthday cakes, Belgian chocolate cakes, custom wedding tiers, festive plum cakes, and 100% eggless cakes across Alamcode, Kazhakootam & Trivandrum.",
    url: `${siteUrl}/`,
    siteName: "Chef's Cake World",
    locale: 'en_IN',
    type: 'website',
    images: [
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
    card: 'summary',
    title: "Chef's Cake World | Freshly Baked Celebration & Custom Cakes",
    description:
      "Order freshly baked celebration cakes, Belgian chocolate cakes, custom wedding cakes & 100% eggless cakes across Kerala.",
    images: ['/logo/chefcake.png'],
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
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <BranchProvider>
                <ProductQuickViewProvider>
                  <Header />
                  <main className="flex-grow overflow-x-clip max-w-full">
                    <PageBackBar />
                    {children}
                  </main>
                  <Footer />
                  <GlobalModals />
                </ProductQuickViewProvider>
              </BranchProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

