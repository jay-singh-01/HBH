import { heroScript } from "./hero-script.generated";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { categories, categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import { priceListMessage } from "~/lib/messages";
import { useScene } from "~/motion/useScene";
import { getTier } from "~/motion/tier";
import { AskButton } from "~/components/AskButton";
import { CategoryPhoto } from "~/components/CategoryPhoto";
import { ArrowIcon, PinIcon, TiltIcon } from "~/components/Icons";
import { HeroBag } from "./HeroBag";

/** The five departments that burst out of the bag. */
const BURST = ["college-backpacks", "trolley-bags", "ladies-handbags", "wallets", "duffel-bags"];

/**
 * S1 "Unpack the market". Real content is in the HTML from the first byte;
 * the unzip choreography is layered on by hero.motion.ts (tier A pins it,
 * tier B scrubs it unpinned, tier C keeps it static).
 */
export function Hero({ heroLine }: { heroLine?: string }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, () => import("./hero.motion"));
  return (
    <section
      ref={ref}
      id="hero"
      aria-labelledby="hero-title"
      className="tex-ink relative isolate overflow-hidden text-chalk"
    >
      {/* supergraphic */}
      <svg
        aria-hidden="true"
        viewBox={heroScript.viewBox}
        className="hero-script pointer-events-none absolute top-[8svh] -right-[12%] -z-10 h-auto w-[min(142vw,71rem)] fill-chalk/[.035]"
      >
        <path d={heroScript.d} />
      </svg>
      <div className="hero-pin wrap relative flex min-h-[100svh] flex-col pt-[max(5.5rem,calc(env(safe-area-inset-top)+4.75rem))] pb-6 lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-10 lg:pt-28">
        <div className="hero-copy relative z-10">
          <p className="kicker intro-rise text-brass">{t.hero.kicker}</p>
          <h1
            id="hero-title"
            className="hero-title mt-4 text-[clamp(2.65rem,11.4vw,6.4rem)] leading-[.92]"
          >
            {t.hero.headline.map((line, i) => (
              <span
                key={line}
                className={`block ${i === 1 ? "text-brass" : ""} ${i === 2 ? "text-[.62em] leading-[1.05] text-chalk/75" : ""}`}
              >
                {line}
              </span>
            ))}
          </h1>
          <p className="intro-rise mt-4 hidden max-w-md text-lg text-chalk/75 lg:block">
            {heroLine ? `${heroLine} ${t.hero.sub}` : t.hero.sub}
          </p>
          <div className="mt-7 hidden flex-wrap gap-3 lg:flex">
            <HeroCtas />
          </div>
        </div>

        <div className="hero-stage relative mx-auto mt-2 w-[min(84vw,30rem)] flex-1 [perspective:900px] lg:mt-0 lg:w-full lg:max-w-[34rem]">
          <div
            className="hero-tilt relative h-full"
            style={{
              transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))",
              transition: "transform 400ms var(--ease-snap)",
            }}
          >
            <div className="intro-bag relative">
              <HeroBag />
              {/* luggage tag on the handle, cycling ಚೀಲ → Bags → थैला */}
              <div className="hero-tag absolute top-[30%] right-[8%] origin-top" aria-hidden="true">
                <span className="mx-auto block h-7 w-px bg-chalk/60" />
                <span
                  className="tag-card block w-[5.6rem] px-2 pt-6 pb-2 text-center"
                  style={{ animation: "swing 3.6s ease-in-out infinite" }}
                >
                  <span className="tag-hole" style={{ top: 6, ["--hole" as string]: "5px" }} />
                  <span className="cycle h-[1.5em] text-[1.35rem] leading-[1.5em] font-bold">
                    <span lang="kn">{t.script.bagKn}</span>
                    <span>Bags</span>
                    <span lang="hi">{t.script.bagHi}</span>
                  </span>
                  <span className="block font-mono text-[9px] tracking-[.25em] text-muted">
                    HBX
                  </span>
                </span>
              </div>
            </div>
          </div>
          <TiltButton />
        </div>

        <div className="relative z-10 mt-4 lg:hidden">
          <div className="flex flex-col gap-2.5">
            <HeroCtas />
          </div>
          <p lang="hi" className="mt-3 text-center text-[.95rem] text-chalk/60">
            {t.script.traderLineHi}
          </p>
        </div>
      </div>
    </section>
  );
}

function HeroCtas() {
  return (
    <>
      <AskButton
        message={priceListMessage()}
        className="btn btn-primary text-[1.08rem]"
        labels={{
          whatsapp: t.actions.getPriceList,
          call: "Call for today's rates",
          directions: "Directions to the shop",
        }}
      />
      <Link to="/visit" className="btn btn-ghost text-chalk">
        <PinIcon size={20} />
        {t.actions.visitShop}
      </Link>
    </>
  );
}

/** Device tilt only after an explicit tap (iOS needs a permission prompt). */
function TiltButton() {
  const [show, setShow] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const touch = matchMedia("(hover: none)").matches;
    setShow(touch && getTier() === "a" && typeof DeviceOrientationEvent !== "undefined");
  }, []);
  useEffect(() => {
    if (!on) return;
    const el = document.querySelector<HTMLElement>(".hero-tilt");
    let raf = 0;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (raf || !el) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const ry = Math.max(-10, Math.min(10, (e.gamma ?? 0) / 3));
        const rx = Math.max(-10, Math.min(10, ((e.beta ?? 45) - 45) / -4));
        el.style.setProperty("--rx", `${rx}deg`);
        el.style.setProperty("--ry", `${ry}deg`);
      });
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, [on]);
  if (!show) return null;
  return (
    <button
      type="button"
      className="absolute bottom-1 left-0 flex min-h-11 items-center gap-1.5 rounded-full bg-chalk/10 px-3 text-sm text-chalk/80"
      aria-pressed={on}
      onClick={async () => {
        const D = DeviceOrientationEvent as unknown as {
          requestPermission?: () => Promise<string>;
        };
        try {
          if (D.requestPermission && (await D.requestPermission()) !== "granted") return;
          setOn((v) => !v);
        } catch {
          /* denied */
        }
      }}
    >
      <TiltIcon size={18} /> {on ? t.actions.tiltOn : t.actions.turnOnTilt}
    </button>
  );
}

/** The grid the categories settle into after bursting out of the bag. */
export function Unpacked({ counts }: { counts: Record<string, number> }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, () => import("./unpacked.motion"));
  return (
    <section
      ref={ref}
      aria-labelledby="unpacked-title"
      className="tex-ink relative pt-6 pb-16 text-chalk"
    >
      <div className="wrap">
        <h2 id="unpacked-title" className="kicker text-brass">
          {t.hero.unpacked}
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {BURST.map((slug) => {
            const c = categoryBySlug(slug)!;
            return (
              <li key={slug} className="burst-tile">
                <Link
                  to={`/bags/${slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[22px] bg-chalk p-3 text-ink transition-transform active:scale-[.97]"
                >
                  <span className="font-mono text-[10px] tracking-widest text-muted">
                    HBX · {c.code}
                  </span>
                  <span className="relative -mx-3 my-2 block aspect-[4/3] overflow-hidden">
                    <span className="absolute inset-0 block transition-transform duration-500 group-hover:scale-[1.04]">
                      <CategoryPhoto
                        category={c}
                        sizes="(min-width: 1024px) 16vw, 45vw"
                        note={false}
                      />
                    </span>
                  </span>
                  <span className="font-display text-lg leading-tight font-bold">
                    {c.name.split(" &")[0]}
                  </span>
                  <span className="text-sm text-muted">
                    {counts[slug] ? t.carousel.items(counts[slug]) : c.short}
                  </span>
                </Link>
              </li>
            );
          })}
          <li className="burst-tile">
            <Link
              to="/bags"
              className="flex h-full min-h-40 flex-col justify-between rounded-[22px] bg-tag p-4 text-ink transition-transform active:scale-[.97]"
            >
              <span className="outline-num text-6xl">{categories.length}</span>
              <span className="flex items-center justify-between font-display text-lg leading-tight font-bold">
                All categories <ArrowIcon size={20} />
              </span>
            </Link>
          </li>
        </ul>
        <p className="mt-3 text-xs text-chalk/50">{t.item.repPhotos}</p>
      </div>
    </section>
  );
}
