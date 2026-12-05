import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  allowedDevOrigins: ["local-origin.dev", "*.local-origin.dev", "172.20.10.3"],
  images: {
    remotePatterns: [
      { hostname: "images.pexels.com" },
      { hostname: "images.unsplash.com" },
      { hostname: "i.ibb.co" },
      { hostname: "picsum.photos" },
    ],
  },
};

export default nextConfig;
