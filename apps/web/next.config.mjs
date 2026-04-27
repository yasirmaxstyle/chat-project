/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['ui'],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['localhost'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  async rewrites() {
    return [
      {
        source: '/api/auth/:path*',
        destination: 'http://api-auth:3001/auth/:path*',
      },
      {
        source: '/api/me/:path*',
        destination: 'http://api-auth:3001/me/:path*',
      },
      {
        source: '/api/messages/:path*',
        destination: 'http://api-chat:3002/messages/:path*',
      },
      {
        source: '/api/conversations/:path*',
        destination: 'http://api-chat:3002/conversations/:path*',
      },
      {
        source: '/socket.io/:path*',
        destination: 'http://ws-gateway:3005/socket.io/:path*',
      },
      {
        source: '/api/profile/:path*',
        destination: 'http://api-auth:3001/profile/:path*',
      },
      {
        source: '/api/chat/:path*',
        destination: 'http://api-chat:3002/chat/:path*',
      },
      {
        source: '/api/:path*',
        destination: 'http://api-auth:3001/:path*',
      }
    ];
  },
};

export default nextConfig;