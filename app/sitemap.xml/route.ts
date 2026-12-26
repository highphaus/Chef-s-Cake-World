import { NextResponse } from 'next/server';
import { MASTER_PRODUCTS } from '@/lib/productsData';
import { getCanonicalSiteUrl, getRealLastModified } from '@/lib/seo';

export const dynamic = 'force-static';

interface SitemapEntry {
  url: string;
  lastModified: Date;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const baseUrl = getCanonicalSiteUrl();

  const homeLastMod = getRealLastModified([
    'app/page.tsx',
    'components/home/HeroImageCarousel.tsx',
  ]);
  const cakesLastMod = getRealLastModified([
    'app/cakes/page.tsx',
    'lib/excelProductsData.ts',
    'lib/productsData.ts',
  ]);
  const customCakesLastMod = getRealLastModified([
    'app/custom-cakes/page.tsx',
    'lib/customCakeConfig.ts',
  ]);
  const branchesLastMod = getRealLastModified([
    'app/branches/page.tsx',
    'lib/branchesData.ts',
  ]);
  const aboutLastMod = getRealLastModified(['app/about/page.tsx']);
  const contactLastMod = getRealLastModified([
    'app/contactus/page.tsx',
    'lib/branchesData.ts',
  ]);

  const entries: SitemapEntry[] = [
    { url: `${baseUrl}/`, lastModified: homeLastMod, changeFrequency: 'daily', priority: '1.0' },
    { url: `${baseUrl}/cakes`, lastModified: cakesLastMod, changeFrequency: 'daily', priority: '0.9' },
    { url: `${baseUrl}/custom-cakes`, lastModified: customCakesLastMod, changeFrequency: 'weekly', priority: '0.9' },
    { url: `${baseUrl}/branches`, lastModified: branchesLastMod, changeFrequency: 'weekly', priority: '0.8' },
    { url: `${baseUrl}/about`, lastModified: aboutLastMod, changeFrequency: 'monthly', priority: '0.7' },
    { url: `${baseUrl}/contactus`, lastModified: contactLastMod, changeFrequency: 'monthly', priority: '0.7' },
  ];

  const seenSlugs = new Set<string>();
  for (const product of MASTER_PRODUCTS) {
    if (!product.slug || product.itemType === 'pastry' || product.isActive === false) {
      continue;
    }
    const cleanSlug = encodeURIComponent(product.slug.trim());
    if (!cleanSlug || seenSlugs.has(cleanSlug)) continue;
    seenSlugs.add(cleanSlug);

    entries.push({
      url: `${baseUrl}/cakes/${cleanSlug}`,
      lastModified: cakesLastMod,
      changeFrequency: 'weekly',
      priority: '0.8',
    });
  }

  const urlNodes = entries
    .map(
      (entry) =>
        `  <url>\n` +
        `    <loc>${escapeXml(entry.url)}</loc>\n` +
        `    <lastmod>${entry.lastModified.toISOString().replace(/\.\d{3}Z$/, 'Z')}</lastmod>\n` +
        `    <changefreq>${entry.changeFrequency}</changefreq>\n` +
        `    <priority>${entry.priority}</priority>\n` +
        `  </url>`
    )
    .join('\n');

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${urlNodes}\n` +
    `</urlset>\n`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
