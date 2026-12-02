import type { NextConfig } from "next";

// Static export: `npm run build` writes the whole site as plain files to out/.
const nextConfig: NextConfig = { output: "export", images: { unoptimized: true } };

export default nextConfig;
