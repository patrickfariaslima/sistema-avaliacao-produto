import type { NextConfig } from "next";

// Só o host público do Supabase e o bucket das imagens; nenhuma chave.
const supabaseUrl = process.env.SUPABASE_URL;
const productImages = supabaseUrl
  ? [new URL("/storage/v1/object/public/product-images/**", supabaseUrl)]
  : [];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: productImages,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
        ],
      },
    ];
  },
  // O Mastra é carregado do node_modules em vez de entrar no bundle.
  serverExternalPackages: ["@mastra/*"],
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
