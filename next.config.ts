import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@prisma/client", "prisma"],
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Allow preview panel cross-origin requests
  allowedDevOrigins: [
    'preview-chat-0b8d8ff9-d951-4d1e-bf57-942c96c2f468.space.z.ai',
    '.space.z.ai',
    'localhost',
  ],
};

export default nextConfig;
