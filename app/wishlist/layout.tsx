import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Wishlist',
  ...NOINDEX_METADATA,
};

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
