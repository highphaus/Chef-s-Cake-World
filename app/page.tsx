import React from 'react';
import type { Metadata } from 'next';
import HomeClient from '@/components/home/HomeClient';
import { OFFICIAL_BRANCHES } from '@/lib/branchesData';
import { getCanonicalSiteUrl } from '@/lib/seo';
import {
  MASTER_PRODUCTS,
  MASTER_CATEGORIES,
  HOMEPAGE_DISPLAY_CATEGORIES,
  compareProductsDefault,
  ProductItem,
} from '@/lib/productsData';

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getCanonicalSiteUrl();
  return {
    alternates: {
      canonical: `${siteUrl}/`,
    },
  };
}

function getInitialHomepageCakes(): ProductItem[] {
  const cakesOnly = MASTER_PRODUCTS.filter((p) => p.itemType !== 'pastry');
  const sorted = [...cakesOnly].sort(compareProductsDefault);
  const photographed = sorted.filter((p) => p.images && p.images.length > 0);
  const unphotographed = sorted.filter((p) => !p.images || p.images.length === 0);
  const plumFirst = photographed.filter((p) => p.category?.slug === 'plum-cakes');
  const otherPhotographed = photographed.filter((p) => p.category?.slug !== 'plum-cakes');

  const buckets = new Map<string, ProductItem[]>();
  for (const item of otherPhotographed) {
    const key = item.category?.slug || 'other';
    const list = buckets.get(key) || [];
    list.push(item);
    buckets.set(key, list);
  }

  const mixed: ProductItem[] = [];
  const iterators = Array.from(buckets.values());
  let added = true;
  let round = 0;
  while (added) {
    added = false;
    for (const list of iterators) {
      if (round < list.length) {
        mixed.push(list[round]);
        added = true;
      }
    }
    round++;
  }

  return [...plumFirst, ...mixed, ...unphotographed].slice(0, 8);
}

export default function HomePage() {
  const siteUrl = getCanonicalSiteUrl();
  const initialCakes = getInitialHomepageCakes();
  const displayCategories = HOMEPAGE_DISPLAY_CATEGORIES.map((c) => ({
    slug: c.slug,
    name: c.name,
    image: c.image,
    imagePosition: c.imagePosition,
    href: c.href,
  }));
  const categories = MASTER_CATEGORIES.map((c) => ({
    slug: c.slug,
    name: c.name,
  }));

  const bakerySchema = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    '@id': `${siteUrl}/#bakery`,
    name: "Chef's Cake World",
    url: `${siteUrl}/`,
    logo: `${siteUrl}/logo/chefcake.png`,
    image: `${siteUrl}/logo/chefcake.png`,
    email: 'chefs.cakeworld@gmail.com',
    telephone: '+91 98479 60677',
    priceRange: '₹₹',
    servesCuisine: 'Bakery, Celebration Cakes, Pastries',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Alamcode Junction, NH66',
      addressLocality: 'Alamcode, Thiruvananthapuram',
      addressRegion: 'Kerala',
      postalCode: '695102',
      addressCountry: 'IN',
    },
    areaServed: {
      '@type': 'State',
      name: 'Kerala',
    },
    department: OFFICIAL_BRANCHES.map((branch) => ({
      '@type': 'Bakery',
      name: branch.name,
      telephone: branch.phone,
      email: branch.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: branch.address,
        addressLocality: branch.city,
        addressRegion: 'Kerala',
        postalCode: branch.serviceablePincodes?.[0] || '695102',
        addressCountry: 'IN',
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bakerySchema) }}
      />
      <HomeClient
        initialCakes={initialCakes}
        displayCategories={displayCategories}
        categories={categories}
      />
    </>
  );
}
