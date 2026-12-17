/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ['image/webp'],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1536],
    imageSizes: [64, 96, 128, 192, 256, 384],
    minimumCacheTTL: 31536000,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns'],
  },
  async headers() {
    const immutableAssets = [
      'public, max-age=31536000, immutable',
    ];
    return [
      {
        source: '/Cakes/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/Cake image/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/Pastries/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/Branches/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/hero section/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/hero-cakes/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/logo/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/story/:path*',
        headers: [{ key: 'Cache-Control', value: immutableAssets[0] }],
      },
      {
        source: '/scroll-cake/:path*',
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
