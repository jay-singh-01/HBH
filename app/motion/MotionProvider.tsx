import { LazyMotion } from "motion/react";
import type { ReactNode } from "react";

const features = () => import("./motion-features").then((m) => m.default);

/** Motion's gesture/spring features load asynchronously, off the critical path. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      {children}
    </LazyMotion>
  );
}
