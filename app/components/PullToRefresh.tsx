import { useEffect, useRef, useState } from "react";
import { t } from "@content/strings";

/**
 * Installed-app pull-to-refresh: in standalone display mode only, pull a zip
 * tab down; on release it zips back up and the page refreshes. Normal browser
 * tabs keep the browser's own pull-to-refresh.
 */
const THRESHOLD = 90;

export function PullToRefresh() {
  const [enabled, setEnabled] = useState(false);
  const [pull, setPull] = useState(0);
  const [releasing, setReleasing] = useState(false);
  const start = useRef<number | null>(null);

  useEffect(() => {
    const standalone =
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setEnabled(standalone);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.style.overscrollBehaviorY = "contain";
    const onStart = (e: TouchEvent) => {
      start.current = window.scrollY <= 0 ? e.touches[0]!.clientY : null;
    };
    const onMove = (e: TouchEvent) => {
      if (start.current === null) return;
      const d = e.touches[0]!.clientY - start.current;
      setPull(d > 0 ? Math.min(140, d * 0.55) : 0);
    };
    const onEnd = () => {
      if (start.current === null) return;
      start.current = null;
      setPull((p) => {
        if (p >= THRESHOLD) {
          setReleasing(true);
          setTimeout(() => location.reload(), 380);
        }
        return 0;
      });
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
  }, [enabled]);

  if (!enabled) return null;
  const ready = pull >= THRESHOLD;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-1/2 z-[60] -ml-6 flex w-12 flex-col items-center"
      style={{
        transform: `translateY(${releasing ? -80 : pull - 70}px)`,
        transition: pull === 0 ? "transform 380ms var(--ease-zip)" : "none",
      }}
    >
      <div className="h-14 w-2 bg-[repeating-linear-gradient(180deg,var(--color-brass)_0_5px,transparent_5px_10px)]" />
      <div
        className={`h-9 w-6 rounded-t-md rounded-b-xl bg-brass shadow-lg ${ready ? "scale-110" : ""}`}
      />
      <span className="mt-2 rounded-full bg-ink px-2 py-1 text-[11px] whitespace-nowrap text-chalk">
        {ready ? t.ptr.release : t.ptr.pull}
      </span>
    </div>
  );
}
