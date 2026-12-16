"use client";
import { useEffect, useState } from "react";

const COLS = 16;
const ROWS = 7;
const STEPS = ["Reading chain history", "Looking for the public key", "Scoring exposure"];

export default function Scan() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 750);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="scan" aria-busy="true">
      <div className="scan-grid" aria-hidden="true">
        {Array.from({ length: COLS * ROWS }, (_, n) => (
          <i key={n} style={{ ["--c" as string]: n % COLS, ["--r" as string]: Math.floor(n / COLS) }} />
        ))}
      </div>
      <p className="scan-text" role="status" aria-live="polite">
        {STEPS[step]}
      </p>
    </section>
  );
}
