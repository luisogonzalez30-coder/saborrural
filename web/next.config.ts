import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: { "/carta": ["./theme/**/*"] },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
  async redirects() {
    // URLs de la tienda Shopify anterior → rutas nuevas (conserva enlaces ya compartidos).
    return [
      { source: "/pages/tortas", destination: "/tortas", permanent: true },
      { source: "/pages/carta", destination: "/carta", permanent: true },
      { source: "/pages/gift-cards", destination: "/gift-cards", permanent: true },
      { source: "/products/kuchen-tarta-entera", destination: "/kuchen", permanent: true },
      { source: "/products/torta-encargo", destination: "/tortas", permanent: true },
    ];
  },
};
export default config;
