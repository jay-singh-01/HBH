import type { ReactNode } from "react";

/** A visible TODO in development only. Never rendered in production builds. */
export function Todo({ children }: { children: ReactNode }) {
  if (!import.meta.env.DEV) return null;
  return (
    <span className="my-1 inline-block rounded-md border border-dashed border-tag bg-tag/10 px-2 py-1 font-mono text-xs text-tag-dark">
      TODO: {children}
    </span>
  );
}
