import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  transpilePackages: ["@evenrealities/even_hub_sdk", "@evenrealities/pretext"],
};

export default nextConfig;
