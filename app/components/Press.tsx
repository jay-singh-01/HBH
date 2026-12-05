import { m, type HTMLMotionProps } from "motion/react";
import { forwardRef } from "react";
import { spring } from "~/motion/tokens";

/** Spring press-scale for tappable things. */
export const PressButton = forwardRef<HTMLButtonElement, HTMLMotionProps<"button">>(
  function PressButton(props, ref) {
    return <m.button ref={ref} whileTap={{ scale: 0.92 }} transition={spring.tap} {...props} />;
  },
);

export const PressLink = forwardRef<HTMLAnchorElement, HTMLMotionProps<"a">>(
  function PressLink(props, ref) {
    return <m.a ref={ref} whileTap={{ scale: 0.95 }} transition={spring.tap} {...props} />;
  },
);
