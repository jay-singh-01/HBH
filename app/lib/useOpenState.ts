import { useEffect, useState } from "react";
import { openState, type OpenState } from "./hours";

/** Live open/closed state in IST. null during prerender + hydration (no mismatch). */
export function useOpenState() {
  const [state, setState] = useState<OpenState | null>(null);
  useEffect(() => {
    const update = () => setState(openState());
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);
  return state;
}
