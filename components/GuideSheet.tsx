"use client";
import { forwardRef } from "react";
import type { CheckResult } from "@/lib/exposure";

const EXPOSED = [
  ["Stay calm", "No quantum computer can break Bitcoin keys today. This is about preparing, not panicking."],
  ["Receive on fresh addresses", "A new address keeps its public key hidden until you spend from it. Let your wallet generate a new one for every payment."],
  ["Move savings when it suits you", "Send funds from an exposed address to a fresh address from your wallet. Check the network fee first."],
  ["Never reuse an address after spending", "Once you spend, the key is public. Treat every address as single-use."],
  ["Follow the upgrade discussion", "Bitcoin will need a protocol change to go post-quantum. That takes time and wide agreement."],
];

const SHIELDED = [
  ["Keep it single-use", "This address stays hidden until you spend from it. Spending reveals the key briefly, then leaves it public. Don't send anything to it again afterward."],
  ["Prefer fresh addresses", "Use a wallet that creates a new address for every receive."],
  ["Know the Taproot exception", "Taproot addresses (bc1p) show their key on-chain by design, even before spending."],
  ["Follow the upgrade discussion", "Bitcoin will need a protocol change to go post-quantum. That takes time and wide agreement."],
];

const GuideSheet = forwardRef<HTMLDialogElement, { data: CheckResult }>(function GuideSheet({ data }, ref) {
  const items =
    data.status === "exposed"
      ? EXPOSED.filter(([head]) => data.balanceSats > 0 || head !== "Move savings when it suits you")
      : SHIELDED;
  const title = data.status === "exposed" ? "What you can do" : "How to stay shielded";

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="sheet-body">
        <h2 id="guide-title">{title}</h2>
        <ol>
          {items.map(([head, body]) => (
            <li key={head}>
              <strong>{head}</strong>
              <span>{body}</span>
            </li>
          ))}
        </ol>
        <p className="fine">QRisk only reads public blockchain data. This is general information, not financial advice.</p>
        <button type="button" className="btn solid" onClick={(e) => e.currentTarget.closest("dialog")?.close()}>
          Got it
        </button>
      </div>
    </dialog>
  );
});

export default GuideSheet;
