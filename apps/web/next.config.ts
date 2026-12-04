import type { NextConfig } from "next";

// `output: "standalone"` permet au Dockerfile de ne copier que le strict
// nécessaire (serveur Next + dépendances utilisées) dans l'image finale.
const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
