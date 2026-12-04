import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  eslint: {
    // ESLint is not part of this MVP; keep builds fast and dependency-light.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;