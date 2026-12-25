import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Register',
  ...NOINDEX_METADATA,
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
