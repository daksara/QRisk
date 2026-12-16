"use client";
import { useEffect, useRef, useState } from "react";

export default function PwaRegister() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const wantReload = useRef(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;

    const onChange = () => {
      if (wantReload.current) location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onChange);

    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        const check = () => {
          if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
        };
        check();
        reg.addEventListener("updatefound", () => {
          const w = reg.installing;
          w?.addEventListener("statechange", () => {
            if (w.state === "installed") check();
          });
        });
      })
      .catch(() => {});

    return () => navigator.serviceWorker.removeEventListener("controllerchange", onChange);
  }, []);

  if (!waiting) return null;
  return (
    <div className="toast" role="status">
      <span>A new version is ready.</span>
      <button
        type="button"
        onClick={() => {
          wantReload.current = true;
          waiting.postMessage("SKIP_WAITING");
        }}
      >
        Reload
      </button>
    </div>
  );
}
