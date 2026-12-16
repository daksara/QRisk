import type { Metadata } from "next";
import LatticeLogo from "@/components/LatticeLogo";

export const metadata: Metadata = { title: "Offline · QRisk" };

export default function Offline() {
  return (
    <main className="offline-page">
      <LatticeLogo size={56} />
      <h1>You're offline</h1>
      <p>QRisk needs a connection to read the blockchain. Reconnect, then try again.</p>
      <a className="btn solid" href="/">Try again</a>
    </main>
  );
}
