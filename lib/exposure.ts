import { TYPE_LABEL, shortAddress, type AddressType } from "./address";

export type ChainStats = {
  /** Number of outputs ever sent to this address (confirmed + unconfirmed). */
  fundedCount: number;
  /** Number of outputs ever spent from this address (confirmed + unconfirmed). */
  spentCount: number;
  balanceSats: number;
};

export type ScoreItem = { label: string; points: number };

export type CheckResult = {
  address: string;
  short: string;
  type: AddressType;
  typeLabel: string;
  balanceBtc: string;
  balanceSats: number;
  keyVisible: boolean;
  keyReason: "spent" | "taproot" | "hidden";
  hasSent: boolean;
  status: "exposed" | "shielded";
  score: number;
  breakdown: ScoreItem[];
};

const SATS_PER_BTC = 100_000_000;

export function formatBtc(sats: number): string {
  const trimmed = (Math.max(sats, 0) / SATS_PER_BTC).toFixed(8).replace(/0+$/, "");
  const [whole, frac = ""] = trimmed.split(".");
  return `${whole || "0"}.${frac.padEnd(2, "0")}`;
}

/**
 * Exposure score, 0 to 10. It measures how much would be at stake if a
 * future quantum computer could derive private keys from public keys.
 * It is NOT a prediction that such a computer exists.
 *
 *  - Public key hidden (never spent, not Taproot): 0
 *  - Public key visible: +1. With no funds left there is nothing to take, so it stops here.
 *  - Holds funds: +5, 0.1 BTC or more: +1, 1 BTC or more: +1
 *  - Address reused (received more than once): +1
 *  - Spent from more than once: +1
 */
export function assess(address: string, type: AddressType, stats: ChainStats): CheckResult {
  const hasSent = stats.spentCount > 0;
  const taproot = type === "p2tr";
  const keyVisible = taproot || hasSent;
  const keyReason = taproot ? "taproot" : hasSent ? "spent" : "hidden";

  const breakdown: ScoreItem[] = [];
  if (keyVisible) {
    breakdown.push({ label: taproot ? "Taproot shows its key by design" : "Public key visible after spending", points: 1 });
    if (stats.balanceSats > 0) {
      breakdown.push({ label: "Address still holds funds", points: 5 });
      if (stats.balanceSats >= 0.1 * SATS_PER_BTC) breakdown.push({ label: "Balance of 0.1 BTC or more", points: 1 });
      if (stats.balanceSats >= 1 * SATS_PER_BTC) breakdown.push({ label: "Balance of 1 BTC or more", points: 1 });
      if (stats.fundedCount > 1) breakdown.push({ label: "Address received funds more than once", points: 1 });
      if (stats.spentCount > 1) breakdown.push({ label: "Address spent more than once", points: 1 });
    }
  }
  const score = Math.min(10, breakdown.reduce((sum, i) => sum + i.points, 0));

  return {
    address,
    short: shortAddress(address),
    type,
    typeLabel: TYPE_LABEL[type],
    balanceBtc: formatBtc(stats.balanceSats),
    balanceSats: stats.balanceSats,
    keyVisible,
    keyReason,
    hasSent,
    status: keyVisible ? "exposed" : "shielded",
    score,
    breakdown,
  };
}
