import React from 'react';
import type { Metadata } from 'next';
import { findMasterProductExact } from '@/lib/productsData';
import { getCanonicalSiteUrl } from '@/lib/seo';

interface ProductLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }> | { slug: string };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }> | { slug: string };
}): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);
  const product = findMasterProductExact(resolvedParams?.slug || '');
  if (!product) {
    return {
      title: 'Cake Not Found',
      description: "Browse freshly baked celebration cakes at Chef's Cake World.",
      alternates: {
        canonical: null as unknown as string,
      },
      robots: {
        index: false,
        follow: false,
      },
    };
  }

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

export default async function ProductDetailLayout({ children, params }: ProductLayoutProps) {
  const resolvedParams = await Promise.resolve(params);
  const product = findMasterProductExact(resolvedParams?.slug || '');
  const siteUrl = getCanonicalSiteUrl();

  const productSchema = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description:
          product.description?.trim() ||
          `Freshly baked ${product.name} from Chef's Cake World.`,
        sku: product._id,
        category: product.category?.name || 'Celebration Cakes',
        image:
          Array.isArray(product.images) && product.images.length > 0
            ? product.images.map((img) =>
                img.startsWith('http') ? img : `${siteUrl}${encodeURI(img.startsWith('/') ? img : `/${img}`)}`
              )
            : [`${siteUrl}/logo/chefcake.png`],
        brand: {
          '@type': 'Brand',
          name: "Chef's Cake World",
        },
        offers: {
          '@type': 'Offer',
          url: `${siteUrl}/cakes/${encodeURIComponent(product.slug)}`,
          priceCurrency: 'INR',
          price: product.basePrice,
          availability: 'https://schema.org/InStock',
          seller: {
            '@type': 'Bakery',
            name: "Chef's Cake World",
          },
        },
      }
    : null;

  return (
    <>
      {productSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
      )}
      {children}
    </>
  );
}
