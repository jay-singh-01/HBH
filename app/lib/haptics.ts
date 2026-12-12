/** A tiny tap on supporting devices (Android Chrome); silently skipped elsewhere. */
export function tick(ms = 8) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
  } catch {
    /* unsupported */
  }
}
