"use client";
import { useState } from "react";
import type { CheckResult } from "@/lib/exposure";

export default function ShareButton({ data }: { data: CheckResult }) {
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    try {
      const q = new URLSearchParams({
        s: data.status,
        n: String(data.score),
        a: data.short,
        b: data.balanceBtc,
      });
      const res = await fetch(`/api/og?${q}`);
      const blob = await res.blob();
      const file = new File([blob], "qrisk-result.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: "Checked with QRisk", url: location.origin });
      } else {
        const href = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = href;
        a.download = "qrisk-result.png";
        a.click();
        URL.revokeObjectURL(href);
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) console.error(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className="btn ghost" onClick={share} disabled={busy}>
      {busy ? "Preparing card" : "Share result card"}
    </button>
  );
}
