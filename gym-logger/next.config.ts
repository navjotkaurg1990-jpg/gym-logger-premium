import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    // @ts-expect-error TypeScript configuration is experimental
    reactCompiler: true,
  },
};

export default nextConfig;
