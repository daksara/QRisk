"use client";
import { useEffect, useRef, useState } from "react";
import { useStandalone } from "./hooks";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export default function InstallButton() {
  const standalone = useStandalone();
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const hint = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const ua = navigator.userAgent;
    const isIos = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    setIos(isIos);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
    };
    const onInstalled = () => setEvt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (standalone || (!evt && !ios)) return null;

  return (
    <>
      <button
        type="button"
        className="install"
        onClick={async () => {
          if (evt) {
            await evt.prompt();
            await evt.userChoice;
            setEvt(null);
          } else {
            hint.current?.showModal();
          }
        }}
      >
        Install
      </button>
      <dialog
        ref={hint}
        className="sheet"
        aria-labelledby="install-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="sheet-body">
          <h2 id="install-title">Add QRisk to your Home Screen</h2>
          <ol>
            <li><strong>Tap Share</strong><span>Use the Share button in Safari's toolbar.</span></li>
            <li><strong>Choose Add to Home Screen</strong><span>QRisk then opens like an app, full screen.</span></li>
          </ol>
          <button type="button" className="btn solid" onClick={(e) => e.currentTarget.closest("dialog")?.close()}>
            Got it
          </button>
        </div>
      </dialog>
    </>
  );
}
