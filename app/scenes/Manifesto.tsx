import { useRef } from "react";
import { Link } from "react-router";
import { categories } from "@content/categories";
import { store } from "@content/store";
import { t } from "@content/strings";
import { useScene } from "~/motion/useScene";

/**
 * A single statement whose words light up gold as it scrolls past, followed
 * by a velocity-skewed marquee of every category in giant serif.
 */
export function Manifesto({ line }: { line?: string }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, () => import("./manifesto.motion"), { near: true });
  const words = (line ? `${line} ${t.hero.sub}` : t.hero.sub).split(" ");
  return (
    <section
      ref={ref}
      aria-labelledby="manifesto-title"
      className="manifesto relative overflow-hidden bg-ink pt-28 pb-20 text-chalk"
    >
      <div className="wrap">
        <h2 id="manifesto-title" className="sr-only">
          {store.name}
        </h2>
        <p className="kicker text-brass">{store.address.street}</p>
        <p className="mt-8 font-display text-[clamp(2rem,5.6vw,4.4rem)] leading-[1.08] tracking-[-0.02em]">
          {words.map((w, i) => (
            <span key={i} className="mf-word">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
      <div className="mt-24 space-y-2" aria-label="All categories">
        {[0, 1].map((row) => (
          <div
            key={row}
            className="mf-row flex w-max gap-10 whitespace-nowrap"
            data-dir={row ? -1 : 1}
          >
            {[...categories, ...categories].map((c, i) => (
              <Link
                key={`${c.slug}-${i}`}
                to={`/bags/${c.slug}`}
                tabIndex={i >= categories.length || row ? -1 : undefined}
                aria-hidden={i >= categories.length || row ? true : undefined}
                className={`mf-item font-display text-[clamp(3.5rem,10vw,9rem)] leading-none italic transition-colors duration-500 hover:text-brass ${
                  (i + row) % 2 ? "outline-text" : ""
                }`}
              >
                {c.name.split(" &")[0]}
                <span
                  aria-hidden="true"
                  className="mx-6 inline-block align-middle text-[.4em] text-brass not-italic"
                >
                  ✦
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
