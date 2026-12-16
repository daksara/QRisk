import type { ChainStats } from "./exposure";

const BASE = process.env.MEMPOOL_API ?? "https://mempool.space/api";

type Side = {
  funded_txo_count: number;
  funded_txo_sum: number;
  spent_txo_count: number;
  spent_txo_sum: number;
};

export class UpstreamError extends Error {}

/** Reads public address statistics (confirmed and unconfirmed) from a mempool.space-compatible API. */
export async function fetchChainStats(address: string): Promise<ChainStats> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/address/${encodeURIComponent(address)}`, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 60 },
    });
  } catch {
    throw new UpstreamError("Data source unreachable");
  }
  if (!res.ok) throw new UpstreamError(`Data source returned ${res.status}`);

  const json = (await res.json()) as { chain_stats: Side; mempool_stats: Side };
  const c = json.chain_stats;
  const m = json.mempool_stats;
  return {
    fundedCount: c.funded_txo_count + m.funded_txo_count,
    spentCount: c.spent_txo_count + m.spent_txo_count,
    balanceSats: c.funded_txo_sum - c.spent_txo_sum + (m.funded_txo_sum - m.spent_txo_sum),
  };
}
