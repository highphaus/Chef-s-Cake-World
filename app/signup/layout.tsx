import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Sign Up',
  ...NOINDEX_METADATA,
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
