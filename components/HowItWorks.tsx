const ITEMS = [
  ["Reads public data only", "QRisk looks an address up on the blockchain. It never asks for keys, seed phrases, or a wallet connection."],
  ["Finds exposed public keys", "A key becomes visible once an address spends, and always for Taproot. Visible keys are the first a future quantum computer could target."],
  ["Scores what is at stake", "A 0 to 10 score from balance and address reuse. No quantum threat exists today."],
];

export default function HowItWorks() {
  return (
    <section className="how-it" aria-label="How QRisk works">
      {ITEMS.map(([head, body]) => (
        <div key={head} className="how-row">
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <g fill="#F5EBDD"><circle cx="5" cy="5" r="2"/><circle cx="11" cy="5" r="2"/><circle cx="17" cy="5" r="2"/><circle cx="5" cy="11" r="2"/><circle cx="17" cy="11" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="11" cy="17" r="2"/></g>
            <circle cx="17" cy="17" r="2.4" fill="#F7931A"/>
          </svg>
          <div><strong>{head}</strong><p>{body}</p></div>
        </div>
      ))}
    </section>
  );
}
