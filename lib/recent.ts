export type Recent = { address: string; short: string; status: "exposed" | "shielded"; score: number };
const KEY = "qrisk.recent.v1";

export function loadRecent(): Recent[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function saveRecent(item: Recent): Recent[] {
  const next = [item, ...loadRecent().filter((r) => r.address !== item.address)].slice(0, 5);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable (private mode): keep working without it */
  }
  return next;
}

export function clearRecent(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
