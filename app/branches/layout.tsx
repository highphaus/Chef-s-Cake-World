import React from 'react';
import type { Metadata } from 'next';
import { OFFICIAL_BRANCHES } from '@/lib/branchesData';
import { getCanonicalSiteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Our Bakery Branches in Kerala',
  description:
    "Find your nearest Chef's Cake World shop across Alamcode, Kazhakootam, Ambalathinkara, Vetturoad, Mannanthala, Chanthavila, Ulloor, Kumarapuram & Vattappara.",
  alternates: {
    canonical: '/branches',
  },
  openGraph: {
    title: "Our Kerala Branches | Chef's Cake World",
    description:
      "Visit or order 2-hour cake delivery from our 8 signature Chef's Cake World shops across Thiruvananthapuram and Alamcode.",
    url: '/branches',
  },
};

export default function BranchesLayout({ children }: { children: React.ReactNode }) {
  const siteUrl = getCanonicalSiteUrl();
  const branchesSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: "Chef's Cake World Kerala Bakery Branches",
    url: `${siteUrl}/branches`,
    itemListElement: OFFICIAL_BRANCHES.map((branch, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'LocalBusiness',
        '@id': `${siteUrl}/branches#${branch.branchCode}`,
        name: branch.name,
        url: `${siteUrl}/branches`,
        telephone: branch.phone,
        email: branch.email,
        image: `${siteUrl}${branch.image || '/Branches/Alamcode.webp'}`,
        priceRange: '₹₹',
        openingHours: branch.openingHours,
        address: {
          '@type': 'PostalAddress',
          streetAddress: branch.address,
          addressLocality: branch.city,
          addressRegion: 'Kerala',
          postalCode: branch.serviceablePincodes?.[0] || '695102',
          addressCountry: 'IN',
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(branchesSchema) }}
      />
      {children}
    </>
  );
}
