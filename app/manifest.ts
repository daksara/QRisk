import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "QRisk: is your Bitcoin quantum-ready?",
    short_name: "QRisk",
    description: "Check if a Bitcoin address has its public key exposed on-chain. Read-only, no login, no wallet connect.",
    lang: "en",
    dir: "ltr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#0A0A0A",
    theme_color: "#0A0A0A",
    categories: ["finance", "utilities", "security"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
    shortcuts: [
      {
        name: "Check an address",
        short_name: "Check",
        url: "/?source=shortcut&focus=1",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
    screenshots: [
      { src: "/screenshots/narrow.png", sizes: "540x960", type: "image/png", form_factor: "narrow", label: "Exposure result on a phone" },
      { src: "/screenshots/wide.png", sizes: "1280x720", type: "image/png", form_factor: "wide", label: "Exposure result on desktop" },
    ],
  };
}
