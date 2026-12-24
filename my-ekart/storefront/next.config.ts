import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Next.js 16 rendering model: Partial Prerendering by default, explicit
  // caching with 'use cache', and prefetching of each route's static shell.
  cacheComponents: true,
  partialPrefetching: true,
  // React Compiler 1.0 (Phase 16), through Next's own SWC integration.
  reactCompiler: true,
  poweredByHeader: false,
  // Baseline security headers for every response. A Content-Security-Policy
  // with nonces is Phase 19's topic.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
