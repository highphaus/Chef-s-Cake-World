/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1536, 1920, 2048],
    imageSizes: [64, 96, 128, 192, 256, 384],
    minimumCacheTTL: 31536000,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns'],
  },
  async redirects() {
    return [
      {
        source: '/contact',
        destination: '/contactus',
        statusCode: 301,
      },
      {
        source: '/contact-us',
        destination: '/contactus',
        statusCode: 301,
      },
      {
        source: '/categories',
        destination: '/cakes',
        statusCode: 301,
      },
      {
        source: '/pastries',
        destination: '/cakes',
        statusCode: 301,
      },
    ];
  },
  async headers() {
    const immutableAssets = [
      'public, max-age=31536000, immutable',
    ];
    return [
      {
        source: '/sitemap.xml',
        headers: [
          { key: 'Content-Type', value: 'application/xml' },
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
        ],
      },
      {
        source: '/Hero/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/Cakes/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/Branches/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/logo/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/favicon.ico',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/api-proxy/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0' }],
      },
      {
        source: '/(admin|account|checkout|cart)/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0' }],
      },
    ];
  },
};

export default nextConfig;
