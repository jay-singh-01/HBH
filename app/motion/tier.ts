/**
 * Device tiers are decided once by the inline boot script in root.tsx and set
 * on <html data-tier="a|b|c">. This module only reads them.
 *  A: ≥6 cores, ≥6 GB (where known), no Save-Data, no reduced motion → full choreography
 *  B: mid-range → at most one pinned scene, lighter effects
 *  C: low-end, Save-Data or reduced motion → no pinning/scrub, tap-to-play video
 */
export type Tier = "a" | "b" | "c";

export function getTier(): Tier {
  if (typeof document === "undefined") return "c";
  const t = document.documentElement.dataset.tier;
  return t === "a" || t === "b" ? t : "c";
}

export const prefersReducedMotion = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Inline boot script: runs before first paint. Keep it tiny and dependency-free. */
export const bootScript = `(function(d,w){var h=d.documentElement,n=w.navigator,q=w.location.search,c=n.hardwareConcurrency||4,m=n.deviceMemory||8,s=!!(n.connection&&n.connection.saveData),r=w.matchMedia("(prefers-reduced-motion: reduce)").matches,t=/tier=([abc])/.exec(q);t=t?t[1]:(r||s||m<=2||c<=2)?"c":(c>=6&&m>=6)?"a":"b";h.dataset.tier=t;h.classList.add("js");if(/nosplash/.test(q)||r)h.classList.add("sp-off");else try{if(sessionStorage.getItem("hb-sp"))h.classList.add("sp-return");sessionStorage.setItem("hb-sp","1")}catch(e){}})(document,window)`;
