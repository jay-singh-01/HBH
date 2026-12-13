import { useEffect } from "react";

/**
 * Registers the offline service worker (production only), once the page has
 * loaded and the phone is idle, so its downloads never compete with the page.
 * Skipped when the visitor has Data Saver on.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (import.meta.env.DEV || !("serviceWorker" in navigator)) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    // Safari has no requestIdleCallback.
    const whenIdle = () =>
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(register, { timeout: 5000 })
        : setTimeout(register, 2000);
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
  }, []);
  return null;
}
