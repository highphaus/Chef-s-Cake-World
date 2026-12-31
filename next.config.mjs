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
    optimizePackageImports: ['lucide-react'],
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
    const isDev = process.env.NODE_ENV !== 'production';
    const immutableAssets = [
      'public, max-age=31536000, immutable',
    ];
    const cspDirectives = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://connect.facebook.net`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      `connect-src 'self' https://chef-s-cake-world-backend.onrender.com https://www.facebook.com https://connect.facebook.net${isDev ? ' http://localhost:5000 http://127.0.0.1:5000' : ''}`,
      "frame-src 'self'",
      "frame-ancestors 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://www.facebook.com",
      ...(isDev ? [] : ['upgrade-insecure-requests']),
    ].join('; ');

    const securityHeaders = [
      {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
      },
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'X-Frame-Options',
        value: 'SAMEORIGIN',
      },
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
      },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(self), interest-cohort=()',
      },
      {
        key: 'Content-Security-Policy',
        value: cspDirectives,
      },
    ];

    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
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
