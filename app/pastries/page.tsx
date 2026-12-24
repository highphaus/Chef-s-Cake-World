'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PastriesRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/cakes');
  }, [router]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center bg-brand-cream text-brand-chocolate font-body text-sm">
      Redirecting to our cake menu...
    </div>
  );
}
