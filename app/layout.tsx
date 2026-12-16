import type { Metadata, Viewport } from "next";
import PwaRegister from "@/components/PwaRegister";
import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "QRisk: is your Bitcoin quantum-ready?",
  description: "Paste any Bitcoin address and see if its public key is already exposed on-chain. Read-only, no login, no wallet connect.",
  openGraph: {
    title: "QRisk: is your Bitcoin quantum-ready?",
    description: "Check if a Bitcoin address has its public key exposed on-chain.",
    images: ["/api/og"],
  },
  twitter: { card: "summary_large_image", images: ["/api/og"] },
  applicationName: "QRisk",
  appleWebApp: { capable: true, title: "QRisk", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript><p style={{ padding: 24 }}>QRisk needs JavaScript to check an address.</p></noscript>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
