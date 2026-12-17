import { useRef } from "react";
import { store } from "@content/store";
import { t } from "@content/strings";
import { useScene } from "~/motion/useScene";

/**
 * The page's type moment: one statement set large on maroon, its words
 * lighting up as it scrolls through. Static (fully lit) on tier C.
 */
export function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, () => import("./manifesto.motion"), { near: true });
  const words = t.hero.sub.split(" ");
  return (
    <section
      ref={ref}
      aria-labelledby="manifesto-title"
      className="flex min-h-[100svh] items-center bg-maroon py-28 text-chalk"
    >
      <div className="wrap">
        <h2 id="manifesto-title" className="sr-only">
          {store.name}
        </h2>
        <p className="kicker text-brass">{t.hero.kicker}</p>
        <p className="mt-10 max-w-5xl font-display text-[clamp(2.4rem,6.4vw,5.6rem)] leading-[1.04] tracking-[-0.02em]">
          {words.map((w, i) => (
            <span key={i} className="mf-word">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
