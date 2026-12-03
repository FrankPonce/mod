// Phone mode: an app opened from a QR code (?qr=1) on a real phone. It offers to go full screen (Android: install or
// Fullscreen API; iPhone: Add to Home Screen, which then launches standalone), and CREEM checkout opens as a sheet
// inside the app instead of a new tab. Desktop and the demo shell keep the normal behaviour.
import { useEffect, useState } from "react";
import { Maximize2, Share, X } from "lucide-react";

export const isPhoneMode = () => document.documentElement.dataset.phone === "1";
const standalone = () => matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || (navigator as { standalone?: boolean }).standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);

type InstallPrompt = Event & { prompt: () => Promise<void> };
let deferred: InstallPrompt | null = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e as InstallPrompt; });

/** One-time banner on QR-opened pages that aren't already running full screen. */
export function FullscreenHint() {
  const [show, setShow] = useState(() => isPhoneMode() && !standalone() && !sessionStorage.getItem("mod.fsHint"));
  const [canInstall, setCanInstall] = useState(Boolean(deferred));
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); deferred = e as InstallPrompt; setCanInstall(true); };
    addEventListener("beforeinstallprompt", on);
    return () => removeEventListener("beforeinstallprompt", on);
  }, []);
  if (!show) return null;
  const close = () => { sessionStorage.setItem("mod.fsHint", "1"); setShow(false); };
  const goFull = async () => {
    if (deferred) { await deferred.prompt(); deferred = null; close(); return; }
    await document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => undefined);
    close();
  };
  return (
    <div role="dialog" aria-label="Open full screen" className="mod-pop fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 flex items-center gap-3 rounded-mod border border-line bg-surface p-3 shadow-xl">
      {isIOS() ? (
        <p className="flex-1 text-[13px] leading-snug">For full screen, tap <Share size={14} className="inline -translate-y-0.5" aria-label="Share" /> then <b>Add to Home Screen</b> and open it from there.</p>
      ) : (
        <>
          <p className="flex-1 text-[13px] leading-snug">Play it like a real app, full screen.</p>
          <button onClick={goFull} className="flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-[13px] font-semibold text-on-accent">
            <Maximize2 size={15} /> {canInstall ? "Install" : "Full screen"}
          </button>
        </>
      )}
      <button aria-label="Dismiss" onClick={close} className="grid h-8 w-8 place-items-center rounded-full text-muted"><X size={16} /></button>
    </div>
  );
}

/** CREEM checkout inside the app (CREEM allows framing). Closes itself when CREEM redirects back (see main.tsx). */
export function CheckoutSheet({ url, onClose }: { url: string; onClose: (paid: boolean) => void }) {
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.origin === location.origin && (e.data as { mod?: string })?.mod === "topup-done") onClose(true); };
    addEventListener("message", on);
    return () => removeEventListener("message", on);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg" role="dialog" aria-label="Buy credits">
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 pb-2.5 pt-[max(12px,env(safe-area-inset-top))]">
        <div>
          <div className="text-[15px] font-semibold">Buy credits</div>
          <div className="text-[11px] text-muted">Secure checkout by CREEM · test card 4111 1111 1111 1111</div>
        </div>
        <button aria-label="Close checkout" onClick={() => onClose(false)} className="grid h-9 w-9 place-items-center rounded-full bg-surface2"><X size={18} /></button>
      </div>
      <iframe title="CREEM checkout" src={url} className="min-h-0 flex-1 border-0 bg-surface" allow="payment" />
    </div>
  );
}
