import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

const ORANGE = "#F7931A";
const CREAM = "#F5EBDD";
const DIM = "#2B241C";
const CORAL = "#FF6B5A";

const safe = (v: string | null, max: number) => (v ?? "").replace(/[^A-Za-z0-9.]/g, "").slice(0, max);

export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const status = q.get("s") === "exposed" ? "exposed" : q.get("s") === "shielded" ? "shielded" : null;
  const score = Math.max(0, Math.min(10, parseInt(q.get("n") ?? "0", 10) || 0));
  const addr = safe(q.get("a"), 14);
  const bal = safe(q.get("b"), 12);
  const exposed = status === "exposed";

  const dots = Array.from({ length: 10 }, (_, i) => {
    const on = exposed && i < score;
    const ring = status === "shielded";
    return (
      <div
        key={i}
        style={{
          display: "flex",
          width: 44,
          height: 44,
          borderRadius: 22,
          background: ring ? "transparent" : on ? ORANGE : DIM,
          border: ring ? `4px solid ${CREAM}` : "none",
        }}
      />
    );
  });

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#0A0A0A", color: CREAM, padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", flexWrap: "wrap", width: 58, height: 58, gap: 8 }}>
            {Array.from({ length: 9 }, (_, i) => (
              <div
                key={i}
                style={{ display: "flex", width: 14, height: 14, borderRadius: 7, background: i === 4 ? "transparent" : i === 8 ? ORANGE : CREAM }}
              />
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 40 }}>QRisk</div>
        </div>

        {status ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div style={{ display: "flex", fontSize: 108, color: exposed ? CORAL : CREAM, letterSpacing: 2 }}>
              {exposed ? "EXPOSED" : "SHIELDED"}
            </div>
            <div style={{ display: "flex", gap: 14 }}>{dots}</div>
            <div style={{ display: "flex", fontSize: 34, color: "#A89C8A" }}>
              {`${addr}   ${bal} BTC   ${exposed ? score : 0} / 10 key exposure`}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", fontSize: 96, lineHeight: 1.05 }}>
            <div style={{ display: "flex" }}>Is your Bitcoin</div>
            <div style={{ display: "flex", color: ORANGE }}>quantum-ready?</div>
          </div>
        )}

        <div style={{ display: "flex", fontSize: 28, color: "#7A705F" }}>
          Read-only check of public blockchain data. No login. No wallet connect.
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
