"use client";
import { useRef, useState } from "react";
import type { CheckResult } from "@/lib/exposure";
import ExposureMeter from "./ExposureMeter";
import GuideSheet from "./GuideSheet";
import ShareButton from "./ShareButton";

function explanation(d: CheckResult): string {
  if (d.keyVisible && d.balanceSats === 0)
    return "Its public key is visible, but this address holds no funds, so there is nothing to take. Avoid sending anything new to it.";
  if (d.keyReason === "taproot")
    return "Taproot addresses carry their public key by design, so it is visible even before spending. No quantum threat exists today, but visible keys are first in line if one ever does.";
  if (d.keyReason === "spent")
    return "This address has spent before, so its public key is already visible. No quantum threat exists today, but exposed keys are first in line if one ever does.";
  return "This address has never spent, so its public key is still hidden behind a hash. Keep it that way: don't reuse it after spending.";
}

export default function ResultCard({ data }: { data: CheckResult }) {
  const guide = useRef<HTMLDialogElement>(null);
  const exposed = data.status === "exposed";
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(data.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <section className={`card ${data.status}`} aria-label="Result">
      <div className="card-top">
        <span className={`status ${data.status}`}>
          <i />
          {exposed ? "EXPOSED" : "SHIELDED"}
        </span>
        <span className="net">Bitcoin mainnet</span>
      </div>

      <button type="button" className="addr" onClick={copy} title={data.address} aria-label={`Copy full address ${data.short}`}>
        <span>{data.short}</span>
        <small aria-live="polite">{copied ? "Copied" : "Copy"}</small>
      </button>

      <div className="meter-head">
        <span>Key exposure</span>
        <b className={exposed ? "hot" : ""}>{data.score} / 10</b>
      </div>
      <ExposureMeter score={data.score} shielded={!exposed} />

      <dl className="rows">
        <div><dt>Balance</dt><dd>{data.balanceBtc} BTC</dd></div>
        <div><dt>Public key</dt><dd className={exposed ? "hot" : ""}>{exposed ? "Visible on-chain" : "Not exposed"}</dd></div>
        <div><dt>Has sent funds</dt><dd>{data.hasSent ? "Yes" : "No"}</dd></div>
        <div><dt>Address type</dt><dd>{data.typeLabel}</dd></div>
      </dl>

      <p className="note">{explanation(data)}</p>

      <details className="how">
        <summary>How is the score calculated?</summary>
        {data.breakdown.length === 0 ? (
          <p>A hidden public key scores 0. Points are added only when the key is visible.</p>
        ) : (
          <ul>
            {data.breakdown.map((b) => (
              <li key={b.label}><span>{b.label}</span><b>+{b.points}</b></li>
            ))}
          </ul>
        )}
        <p>The check reads this address on-chain only. It can't see keys shared elsewhere, such as an xpub or a signed message, or old pay-to-public-key outputs. Shielded means no on-chain exposure was found.</p>
        <p>The score shows how much would be at stake if a future quantum computer could derive keys from public keys. It does not predict that one exists.</p>
      </details>

      <button type="button" className="btn solid" onClick={() => guide.current?.showModal()}>
        {exposed ? "What should I do?" : "How to stay shielded"}
      </button>
      <ShareButton data={data} />
      <GuideSheet ref={guide} data={data} />
    </section>
  );
}
