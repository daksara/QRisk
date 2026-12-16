"use client";
import { useEffect, useRef, useState } from "react";
import type { CheckResult } from "@/lib/exposure";
import { clearRecent, loadRecent, saveRecent, type Recent } from "@/lib/recent";
import AppBar from "./AppBar";
import HowItWorks from "./HowItWorks";
import { useOnline } from "./hooks";
import ResultCard from "./ResultCard";
import Scan from "./Scan";

type View =
  | { kind: "idle" }
  | { kind: "scanning" }
  | { kind: "result"; data: CheckResult }
  | { kind: "error"; message: string };

const MIN_SCAN_MS = 2300;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Checker() {
  const [value, setValue] = useState("");
  const [view, setView] = useState<View>({ kind: "idle" });
  const [recent, setRecent] = useState<Recent[]>([]);
  const online = useOnline();
  const input = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const runId = useRef(0);

  useEffect(() => {
    setRecent(loadRecent());
    const wantsFocus = new URLSearchParams(location.search).has("focus");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (wantsFocus || finePointer) input.current?.focus();
  }, []);

  async function run(raw: string) {
    const address = raw.trim();
    if (view.kind === "scanning") return;
    if (!online) {
      setView({ kind: "error", message: "You're offline. Reconnect to check an address." });
      return;
    }
    const id = ++runId.current;
    const started = Date.now();
    setView({ kind: "scanning" });

    let res: Response | null = null;
    let body: (CheckResult & { error?: string }) | null = null;
    try {
      res = await fetch(`/api/check?address=${encodeURIComponent(address)}`);
      body = await res.json();
    } catch {
      /* handled below */
    }
    if (res?.ok && body) await sleep(Math.max(0, MIN_SCAN_MS - (Date.now() - started)));
    if (id !== runId.current) return;

    if (res?.ok && body) {
      setView({ kind: "result", data: body });
      setRecent(saveRecent({ address: body.address, short: body.short, status: body.status, score: body.score }));
    } else {
      setView({ kind: "error", message: body?.error ?? "Couldn't complete the check. Try again." });
    }

    requestAnimationFrame(() => {
      if (matchMedia("(min-width: 1024px)").matches) return; // desktop shows results beside the form
      out.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setValue(text.trim());
        input.current?.focus();
      }
    } catch {
      input.current?.focus(); // clipboard blocked: let the person paste manually
    }
  }

  const scanning = view.kind === "scanning";
  const error = view.kind === "error" ? view.message : null;

  return (
    <div className="app">
      <AppBar />
      <main className="main">
        <div className="wrap layout">
          <div className="left">
            <h1>Is your Bitcoin <span>quantum-ready?</span></h1>
            <p className="sub">Paste any address. See if your public key is already exposed on-chain.</p>

            {!online && (
              <p className="offline" role="status">
                You're offline. Reconnect to check an address.
              </p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(value);
              }}
              noValidate
            >
              <label htmlFor="addr">Wallet address</label>
              <div className="field">
                <input
                  ref={input}
                  id="addr"
                  name="address"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="bc1q..."
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  aria-describedby={error ? "addr-error" : undefined}
                  aria-invalid={!!error}
                />
                {value ? (
                  <button type="button" className="field-btn" aria-label="Clear address" onClick={() => { setValue(""); input.current?.focus(); }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  </button>
                ) : (
                  <button type="button" className="field-btn text" onClick={paste}>Paste</button>
                )}
              </div>
              {error && <p id="addr-error" className="error" role="alert">{error}</p>}
              <button className="btn go" type="submit" disabled={scanning || !online}>
                {scanning ? "Scanning" : online ? "Check address" : "Offline"}
              </button>
            </form>

            {recent.length > 0 && (
              <section className="recent" aria-label="Recent checks on this device">
                <div className="recent-head">
                  <span>Recent on this device</span>
                  <button type="button" onClick={() => { clearRecent(); setRecent([]); }}>Clear</button>
                </div>
                <div className="recent-list">
                  {recent.map((r) => (
                    <button
                      key={r.address}
                      type="button"
                      className="recent-item"
                      disabled={scanning}
                      onClick={() => { setValue(r.address); run(r.address); }}
                    >
                      <i className={r.status} aria-hidden="true" />
                      <span>{r.short}</span>
                      <em>{r.status === "exposed" ? `${r.score}/10` : "safe"}</em>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div ref={out} className="right">
            {scanning && <Scan />}
            {view.kind === "result" && <ResultCard key={view.data.address} data={view.data} />}
            {(view.kind === "idle" || view.kind === "error") && <HowItWorks />}
          </div>
        </div>
      </main>
      <footer className="foot">No login. No wallet connect.</footer>
    </div>
  );
}
