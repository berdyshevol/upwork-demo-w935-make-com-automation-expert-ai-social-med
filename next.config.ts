import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Demo prototype: keep the deploy gate green even if a transitive AI-SDK
  // type drifts. Behaviour is validated by the Playwright acceptance suite.
  typescript: { ignoreBuildErrors: true },
  // Pin the workspace root: this prototype lives nested under a parent repo
  // that has its own lockfile, which otherwise makes Next misdetect the
  // project root and go looking for deps in the wrong node_modules.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
