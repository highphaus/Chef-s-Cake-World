import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import dynamic from 'next/dynamic';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { BranchProvider } from '@/context/BranchContext';
import { ProductQuickViewProvider } from '@/context/ProductQuickViewContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const WelcomePincodePopup = dynamic(() => import('@/components/common/WelcomePincodePopup'), {
  ssr: false,
});
const ProductQuickViewModal = dynamic(() => import('@/components/products/ProductQuickViewModal'), {
  ssr: false,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#420600',
};

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-heading',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Chef's Cake World | Freshly Baked Celebration Cakes & Pastries",
  description:
    "Chef's Cake World delivers freshly baked birthday cakes, custom wedding cakes, and 100% eggless cakes across Kerala (Attingal, Kazhakootam, Trivandrum).",
  keywords: "cake shop Kerala, bakery Attingal, cake delivery Kazhakootam, custom cakes Kerala, birthday cake, wedding cake, eggless cakes, Chef's Cake World",
  metadataBase: new URL('https://www.chefscakeworld.com'),
  icons: {
    icon: '/logo/chefcake.png',
    apple: '/logo/chefcake.png',
  },
  openGraph: {
    title: "Chef's Cake World | Freshly Baked Celebration Cakes",
    description: "Freshly baked cakes made with pure Belgian chocolate and fresh farm dairy ingredients.",
    url: 'https://www.chefscakeworld.com',
    siteName: "Chef's Cake World",
    locale: 'en_IN',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${plusJakartaSans.variable} ${inter.variable} font-sans`}>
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

