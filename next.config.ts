import { existsSync, readdirSync } from "node:fs";
import type { NextConfig } from "next";

const PHOTOS = "public/guests";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // Which guests have a photo is written down at build time, because the live
  // server that refreshes the pages can't look inside the public folder.
  env: { GUEST_PHOTOS: existsSync(PHOTOS) ? readdirSync(PHOTOS).filter((file) => file.endsWith(".jpg")).join(" ") : "" },
  // Share pictures are drawn on request, so their fonts and backgrounds ship with them.
  outputFileTracingIncludes: { "/line/**": ["./assets/**"] },
};

export default nextConfig;
