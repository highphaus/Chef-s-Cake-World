import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';
import AdminShell from '@/components/admin/AdminShell';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  ...NOINDEX_METADATA,
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
