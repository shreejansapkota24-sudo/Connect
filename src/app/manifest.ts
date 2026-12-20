import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.brandName} | Nepal Local Guides`,
    short_name: siteConfig.brandName,
    description: "Nepal's marketplace linking travellers with verified local guides.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#F25400",
    icons: [
      { src: "/connect-app-icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/connect-app-icon.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
    ],
  };
}
