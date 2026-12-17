import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { site } from "@content/site";
import { t } from "@content/strings";
import { NAV } from "~/lib/nav";
import { useOrderList } from "~/lib/order-list";
import { ADDED_EVENT } from "./AddToList";
import { ListIcon, MenuIcon } from "./Icons";
import { OrderListPanel } from "./OrderListPanel";
import { Sheet } from "./Sheet";
import { AskButton } from "./AskButton";
import { priceListMessage } from "~/lib/messages";

/** Floating header: wordmark, the order-list button with a live count, menu. */
export function Header() {
  const lines = useOrderList();
  const count = lines.length;
  const [listOpen, setListOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [swing, setSwing] = useState(0);
  const location = useLocation();

  useEffect(() => {
    const onAdd = () => setSwing((s) => s + 1);
    window.addEventListener(ADDED_EVENT, onAdd);
    return () => window.removeEventListener(ADDED_EVENT, onAdd);
  }, []);
  // Close sheets on navigation.
  useEffect(() => {
    setListOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  const pill =
    "flex items-center rounded-full bg-ink/85 text-chalk shadow-lg ring-1 ring-chalk/10 backdrop-blur-md";

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 pt-[max(.75rem,env(safe-area-inset-top))]">
        <div className="wrap flex items-center justify-between gap-3">
          <Link
            to="/"
            className={`${pill} pointer-events-auto h-11 gap-2 pr-4 pl-1.5 font-display text-[1.05rem] font-bold tracking-tight`}
            aria-label={`${site.brandName}, home`}
          >
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-[#f6dfae] via-brass to-[#b98a45] font-display text-[.8rem] tracking-wide text-ink italic"
            >
              HB
            </span>
            {site.brandName}
          </Link>
          <nav
            aria-label="Main"
            className={`${pill} pointer-events-auto hidden h-11 gap-1 px-2 lg:flex`}
          >
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-[.95rem] font-medium transition-colors hover:bg-chalk/10 ${isActive ? "bg-chalk/15 text-brass" : ""}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setListOpen(true)}
              className={`${pill} relative h-11 gap-2 px-3.5`}
              aria-label={`${t.nav.orderList}, ${count} ${count === 1 ? "item" : "items"}`}
            >
              <span key={swing} className={swing ? "swing inline-block" : "inline-block"}>
                <ListIcon size={22} />
              </span>
              <span className="hidden text-[.95rem] font-medium sm:inline">{t.nav.orderList}</span>
              <span
                key={`c${count}`}
                className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-sm font-bold tabular-nums ${count ? "bg-tag text-ink" : "bg-chalk/15"}`}
                style={count ? { animation: "swing .5s var(--ease-snap)" } : undefined}
              >
                {count}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className={`${pill} size-11 justify-center lg:hidden`}
              aria-label={t.nav.menu}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      <Sheet open={listOpen} onClose={() => setListOpen(false)} title={t.orderList.title}>
        <OrderListPanel onNavigate={() => setListOpen(false)} />
      </Sheet>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={t.nav.menu}>
        <nav aria-label="Menu" className="pb-4">
          <ul className="divide-y divide-dashed divide-ink/20">
            {[
              { to: "/", label: t.nav.home },
              ...NAV,
              { to: "/order-list", label: t.nav.orderList },
            ].map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  end
                  className={({ isActive }) =>
                    `flex items-center justify-between py-3.5 font-display text-3xl font-bold tracking-tight ${isActive ? "text-tag-dark" : ""}`
                  }
                >
                  {n.label}
                  <span aria-hidden="true" className="text-base text-muted">
                    →
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <AskButton
              message={priceListMessage()}
              className="btn btn-primary w-full"
              labels={{ whatsapp: t.actions.getPriceList }}
            />
          </div>
        </nav>
      </Sheet>
    </>
  );
}
