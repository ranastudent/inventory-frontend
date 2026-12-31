import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "StockSathi",
    short_name: "StockSathi",
    description: "Inventory, sales, purchase and due management for Bangladeshi businesses",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#ffffff",
    theme_color: "#059669",
    lang: "bn",
    categories: ["business", "productivity", "finance"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ],
    shortcuts: [
      { name: "POS", short_name: "POS", url: "/pos", icons: [{ src: "/icons/icon-96.png", sizes: "96x96" }] },
      { name: "New sale", url: "/sales/new", icons: [{ src: "/icons/icon-96.png", sizes: "96x96" }] },
      { name: "Products", url: "/products", icons: [{ src: "/icons/icon-96.png", sizes: "96x96" }] }
    ]
  };
}
