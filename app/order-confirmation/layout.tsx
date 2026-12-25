import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Order Confirmation',
  ...NOINDEX_METADATA,
};

export default function OrderConfirmationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
