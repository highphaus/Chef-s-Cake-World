import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'My Account',
  ...NOINDEX_METADATA,
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
