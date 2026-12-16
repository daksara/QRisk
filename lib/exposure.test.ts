import { test } from "node:test";
import assert from "node:assert/strict";
import { assess, formatBtc } from "./exposure";

test("unspent non-Taproot address is shielded with score 0", () => {
  const r = assess("bc1qx", "p2wpkh", { fundedCount: 1, spentCount: 0, balanceSats: 120_000_000 });
  assert.equal(r.status, "shielded");
  assert.equal(r.score, 0);
  assert.equal(r.keyVisible, false);
});

test("spent address with 0.42 BTC and reuse scores 8 (matches the mockup)", () => {
  const r = assess("bc1qx", "p2wpkh", { fundedCount: 3, spentCount: 1, balanceSats: 42_000_000 });
  assert.equal(r.status, "exposed");
  assert.equal(r.score, 8);
});

test("Taproot is exposed by design even before spending", () => {
  const r = assess("bc1px", "p2tr", { fundedCount: 1, spentCount: 0, balanceSats: 0 });
  assert.equal(r.status, "exposed");
  assert.equal(r.keyReason, "taproot");
  assert.equal(r.score, 1); // key visible, but nothing at stake
});

test("exposed but empty address scores 1: nothing to take", () => {
  const r = assess("bc1qx", "p2wpkh", { fundedCount: 4, spentCount: 4, balanceSats: 0 });
  assert.equal(r.status, "exposed");
  assert.equal(r.score, 1);
});

test("funded Taproot address scores 7", () => {
  const r = assess("bc1px", "p2tr", { fundedCount: 1, spentCount: 0, balanceSats: 50_000_000 });
  assert.equal(r.score, 7);
});

test("score is capped at 10", () => {
  const r = assess("1x", "p2pkh", { fundedCount: 9, spentCount: 9, balanceSats: 500_000_000 });
  assert.equal(r.score, 10);
});

test("formats BTC amounts", () => {
  assert.equal(formatBtc(42_000_000), "0.42");
  assert.equal(formatBtc(120_000_000), "1.20");
  assert.equal(formatBtc(0), "0.00");
  assert.equal(formatBtc(1), "0.00000001");
});
