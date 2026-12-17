import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { t } from "@content/strings";
import { directionsUrl, telUrl, whatsappUrl } from "~/lib/links";
import { priceListMessage } from "~/lib/messages";
import { tick } from "~/lib/haptics";
import {
  DirectionsIcon,
  ListIcon,
  PhoneIcon,
  PinIcon,
  TagIcon,
  TrolleyIcon,
  WhatsAppIcon,
} from "./Icons";

interface Action {
  key: string;
  label: string;
  href: string;
  icon: ReactNode;
  internal?: boolean;
  primary?: boolean;
}

/**
 * Thumb bar: Price list · Call · WhatsApp · Directions. Missing numbers drop
 * out and internal shortcuts fill the gaps, so the bar never has dead buttons.
 */
export function bottomActions(): Action[] {
  const a: Action[] = [];
  const wa = whatsappUrl(priceListMessage());
  if (wa)
    a.push({
      key: "price",
      label: t.actions.priceList,
      href: wa,
      icon: <TagIcon size={22} />,
      primary: true,
    });
  if (telUrl)
    a.push({ key: "call", label: t.actions.call, href: telUrl, icon: <PhoneIcon size={22} /> });
  const chat = whatsappUrl("Namaste!");
  if (chat)
    a.push({ key: "wa", label: t.actions.whatsapp, href: chat, icon: <WhatsAppIcon size={22} /> });
  a.push({
    key: "dir",
    label: t.actions.directions,
    href: directionsUrl,
    icon: <DirectionsIcon size={22} />,
    primary: !wa,
  });
  const fill: Action[] = [
    {
      key: "list",
      label: t.nav.orderList,
      href: "/order-list",
      icon: <ListIcon size={22} />,
      internal: true,
    },
    {
      key: "bulk",
      label: t.nav.bulkOrder,
      href: "/bulk-order",
      icon: <TrolleyIcon size={22} />,
      internal: true,
    },
    {
      key: "visit",
      label: t.nav.visit,
      href: "/visit",
      icon: <PinIcon size={22} />,
      internal: true,
    },
  ];
  while (a.length < 4 && fill.length) a.push(fill.shift()!);
  return a;
}

export function BottomBar() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [pastHero, setPastHero] = useState(!isHome);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!isHome) {
      setPastHero(true);
      return;
    }
    setPastHero(false);
    const hero = document.getElementById("hero");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setPastHero(!e!.isIntersecting), {
      rootMargin: "-40% 0px 0px 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, [isHome]);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const nearBottom = window.innerHeight + y > document.documentElement.scrollHeight - 120;
        if (Math.abs(y - last) > 8) {
          setHidden(y > last && y > 200 && !nearBottom);
          last = y;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const show = pastHero && !hidden;
  const actions = bottomActions();
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(.6rem,env(safe-area-inset-bottom))] transition-transform duration-[320ms] ease-[var(--ease-snap)] lg:hidden"
      style={{ transform: show ? "translateY(0)" : "translateY(130%)" }}
      inert={!show}
    >
      <ul className="mx-auto grid max-w-md grid-cols-4 gap-1 rounded-[22px] bg-ink/92 p-1.5 text-chalk shadow-2xl ring-1 ring-chalk/10 backdrop-blur-md">
        {actions.map((a) => {
          const cls = `flex h-[58px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[.78rem] leading-none font-semibold transition-transform active:scale-95 ${a.primary ? "bg-brass text-ink" : "hover:bg-chalk/10"}`;
          const inner = (
            <>
              {a.icon}
              <span>{a.label}</span>
            </>
          );
          return (
            <li key={a.key}>
              {a.internal ? (
                <Link to={a.href} className={cls} onClick={() => tick()}>
                  {inner}
                </Link>
              ) : (
                <a
                  href={a.href}
                  className={cls}
                  onClick={() => tick()}
                  {...(a.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
                >
                  {inner}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
