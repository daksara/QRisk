import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAddress } from "./address";

const type = (a: string) => {
  const r = parseAddress(a);
  return r.ok ? r.type : r.reason;
};

test("detects all mainnet address types", () => {
  assert.equal(type("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"), "p2pkh");
  assert.equal(type("3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy"), "p2sh");
  assert.equal(type("bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq"), "p2wpkh");
  assert.equal(type("bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3"), "p2wsh");
  assert.equal(type("bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0"), "p2tr");
});

test("accepts uppercase bech32 and normalizes it", () => {
  const r = parseAddress("BC1QAR0SRRR7XFKVY5L643LYDNW9RE59GTZZWF5MDQ");
  assert.ok(r.ok && r.address === "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq");
});

test("rejects bad input", () => {
  assert.equal(type(""), "empty");
  assert.equal(type("tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx"), "testnet");
  assert.equal(type("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNb"), "invalid"); // bad checksum
  assert.equal(type("bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdp"), "invalid"); // bad checksum
  assert.equal(type("Bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq"), "invalid"); // mixed case
  assert.equal(type("hello"), "invalid");
});

test("cleans pasted input: bitcoin: URI, spaces, zero-width characters", () => {
  const a = "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq";
  for (const input of [`bitcoin:${a}?amount=0.1&label=x`, `  ${a}\n`, `\u200B${a}`, `bc1qar0srrr7xfkvy5l643l ydnw9re59gtzzwf5mdq`]) {
    const r = parseAddress(input);
    assert.ok(r.ok && r.address === a, input);
  }
});
