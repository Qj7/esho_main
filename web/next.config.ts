import type { NextConfig } from "next";
import path from "path";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(path.join(__dirname, ".."));

const nextConfig: NextConfig = {
  // Prevent Turbopack from picking the parent repo as root (extra lockfile there).
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "esho.odoo.com",
        pathname: "/web/image/**",
      },
    ],
  },
};

export default nextConfig;
