import { bech32, bech32m } from "bech32";
import bs58check from "bs58check";

export type AddressType = "p2pkh" | "p2sh" | "p2wpkh" | "p2wsh" | "p2tr";

export const TYPE_LABEL: Record<AddressType, string> = {
  p2pkh: "Legacy (P2PKH)",
  p2sh: "Script hash (P2SH)",
  p2wpkh: "Native SegWit (P2WPKH)",
  p2wsh: "Native SegWit script (P2WSH)",
  p2tr: "Taproot (P2TR)",
};

export type ParseResult =
  | { ok: true; address: string; type: AddressType }
  | { ok: false; reason: "empty" | "testnet" | "invalid" };

const TESTNET_HINT = /^(tb1|bcrt1|[2mn])/i;

/** Cleans pasted input: zero-width characters, spaces, and `bitcoin:` payment URIs (BIP21). */
export function normalizeInput(input: string): string {
  const s = input.replace(/[\u200B-\u200D\uFEFF]/g, "").trim().replace(/^bitcoin:/i, "");
  return s.split("?")[0].replace(/\s+/g, "");
}

/** Validates a Bitcoin mainnet address (checksum included) and detects its type. */
export function parseAddress(input: string): ParseResult {
  if (input.length > 300) return { ok: false, reason: "invalid" };
  const raw = normalizeInput(input);
  if (!raw) return { ok: false, reason: "empty" };

  if (/^bc1/i.test(raw)) return parseBech32(raw);
  if (/^(tb1|bcrt1)/i.test(raw)) return { ok: false, reason: "testnet" };

  if (/^[13]/.test(raw)) {
    try {
      const payload = bs58check.decode(raw);
      if (payload.length !== 21) return { ok: false, reason: "invalid" };
      if (payload[0] === 0x00) return { ok: true, address: raw, type: "p2pkh" };
      if (payload[0] === 0x05) return { ok: true, address: raw, type: "p2sh" };
    } catch {
      /* fall through */
    }
    return { ok: false, reason: "invalid" };
  }

  if (TESTNET_HINT.test(raw)) return { ok: false, reason: "testnet" };
  return { ok: false, reason: "invalid" };
}

function parseBech32(raw: string): ParseResult {
  // BIP173: all lowercase or all uppercase, never mixed.
  if (raw !== raw.toLowerCase() && raw !== raw.toUpperCase()) {
    return { ok: false, reason: "invalid" };
  }
  const address = raw.toLowerCase();

  let encoding: "bech32" | "bech32m" | null = null;
  let words: number[] = [];
  try {
    words = bech32.decode(address, 90).words;
    encoding = "bech32";
  } catch {
    try {
      words = bech32m.decode(address, 90).words;
      encoding = "bech32m";
    } catch {
      return { ok: false, reason: "invalid" };
    }
  }

  const version = words[0];
  let program: number[];
  try {
    program = bech32.fromWords(words.slice(1));
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (version === 0 && encoding === "bech32") {
    if (program.length === 20) return { ok: true, address, type: "p2wpkh" };
    if (program.length === 32) return { ok: true, address, type: "p2wsh" };
  }
  if (version === 1 && encoding === "bech32m" && program.length === 32) {
    return { ok: true, address, type: "p2tr" };
  }
  return { ok: false, reason: "invalid" };
}

export function shortAddress(address: string): string {
  if (address.length <= 14) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}
