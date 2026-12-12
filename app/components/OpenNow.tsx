import { useEffect, useState } from "react";
import { openState, type OpenState } from "~/lib/hours";

/**
 * "Open now, closes 9 PM" in IST. Worked out in the browser after load, because
 * the pages are built ahead of time and the build doesn't know the visitor's time.
 */
export function OpenNow({ className = "" }: { className?: string }) {
  const [state, setState] = useState<OpenState | null>(null);
  useEffect(() => {
    setState(openState());
    const id = setInterval(() => setState(openState()), 60_000);
    return () => clearInterval(id);
  }, []);
  if (!state) return null;
  return (
    <span className={className}>
      {state.open ? (
        <>
          <span className="font-semibold text-wa">Open now</span>, closes {state.closes}
        </>
      ) : (
        <>
          <span className="font-semibold text-red">Closed now</span>
          {state.opens && <>, opens {state.opens}</>}
        </>
      )}
    </span>
  );
}
