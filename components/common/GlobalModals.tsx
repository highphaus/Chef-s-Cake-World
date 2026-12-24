'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useBranch } from '@/context/BranchContext';
import { useProductQuickView } from '@/context/ProductQuickViewContext';

const WelcomePincodePopup = dynamic(
  () => import('@/components/common/WelcomePincodePopup'),
  { ssr: false }
);

const ProductQuickViewModal = dynamic(
  () => import('@/components/products/ProductQuickViewModal'),
  { ssr: false }
);

/** Lazily mounts global interactive modals only when opened so initial route JS stays lean. */
export default function GlobalModals() {
  const { isPopupOpen } = useBranch();
  const { isOpen } = useProductQuickView();

  return (
    <>
      {isPopupOpen ? <WelcomePincodePopup /> : null}
      {isOpen ? <ProductQuickViewModal /> : null}
    </>
  );
}
