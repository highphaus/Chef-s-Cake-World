import type { Metadata } from 'next';
import { findMasterProduct } from '@/lib/productsData';

interface ProductLayoutProps {
  children: React.ReactNode;
  params: { slug: string };
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = findMasterProduct(params?.slug || '');
  const slugPath = `/cakes/${encodeURIComponent(product.slug)}`;
  const primaryImage = product.images?.[0] || '/logo/chefcake.png';
  const description =
    product.description?.trim() ||
    `Order ${product.name} freshly baked at Chef's Cake World across Alamcode, Kazhakootam, and Trivandrum.`;

  return {
    title: product.name,
    description,
    alternates: {
      canonical: slugPath,
    },
    openGraph: {
      title: `${product.name} | Chef's Cake World`,
      description,
      url: slugPath,
      images: [
        {
          url: primaryImage,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | Chef's Cake World`,
      description,
      images: [primaryImage],
    },
  };
}

export default function ProductDetailLayout({ children }: ProductLayoutProps) {
  return children;
}
