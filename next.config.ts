import type { NextConfig } from 'next';

const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Docker-образ: мінімальний сервер без node_modules (Vercel цю змінну не задає)
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  async redirects() {
    // Кабінет переїхав з /profile (+ хеш-вкладки) у /dashboard
    return [
      { source: '/:locale(uk|en)/profile', destination: '/:locale/dashboard', permanent: true },
      {
        source: '/:locale(uk|en)/dashboard/settings/notifications',
        destination: '/:locale/dashboard/notifications/settings',
        permanent: true,
      },
      {
        source: '/:locale(uk|en)/dashboard/settings',
        destination: '/:locale/dashboard/settings/profile',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }];
  },
  reactStrictMode: true,
  transpilePackages: ['@lingui/react', '@lingui/core'],
  experimental: {
    optimizePackageImports: ['@radix-ui/react-icons', 'lucide-react'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-01266f44ca124c0090fae66e4a34eabb.r2.dev',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
