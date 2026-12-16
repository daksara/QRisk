import { NextRequest, NextResponse } from "next/server";
import { parseAddress } from "@/lib/address";
import { assess } from "@/lib/exposure";
import { fetchChainStats, UpstreamError } from "@/lib/mempool";

// Small in-memory limiter: 30 checks per minute per IP. Replace with a shared store when scaling out.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 30;
}

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many checks. Wait a minute and try again." }, { status: 429 });
  }

  const parsed = parseAddress(req.nextUrl.searchParams.get("address") ?? "");
  if (!parsed.ok) {
    const error =
      parsed.reason === "empty"
        ? "Paste a Bitcoin address to check."
        : parsed.reason === "testnet"
          ? "QRisk checks Bitcoin mainnet only. This looks like a testnet address."
          : "That doesn't look like a valid Bitcoin address. Check for typos and try again.";
    return NextResponse.json({ error }, { status: 400 });
  }

  try {
    const stats = await fetchChainStats(parsed.address);
    return NextResponse.json(assess(parsed.address, parsed.type, stats), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof UpstreamError) {
      return NextResponse.json(
        { error: "Couldn't reach the blockchain data source. Try again in a moment." },
        { status: 502 },
      );
    }
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
