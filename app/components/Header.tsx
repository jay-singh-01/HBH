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

/** Solid sticky header: shop name, main links, the order list with a live count, menu. */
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

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5" aria-label={`${site.brandName}, home`}>
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-ink font-display text-[.8rem] font-bold tracking-wide text-white"
            >
              HB
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[1.15rem] font-bold tracking-tight">
                {site.brandName}
              </span>
              <span className="block text-[.72rem] font-medium text-muted">{t.header.tagline}</span>
            </span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-[.95rem] font-medium transition-colors hover:bg-ink/5 ${isActive ? "text-tag-dark" : "text-ink/80"}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setListOpen(true)}
              className="relative flex h-11 items-center gap-2 rounded-lg px-2.5 hover:bg-ink/5"
              aria-label={`${t.nav.orderList}, ${count} ${count === 1 ? "item" : "items"}`}
            >
              <span key={swing} className={swing ? "swing inline-block" : "inline-block"}>
                <ListIcon size={22} />
              </span>
              <span className="hidden text-[.95rem] font-medium sm:inline">{t.nav.orderList}</span>
              <span
                key={`c${count}`}
                className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs font-bold tabular-nums ${count ? "bg-tag-dark text-white" : "bg-ink/10"}`}
              >
                {count}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="grid size-11 place-items-center rounded-lg hover:bg-ink/5 lg:hidden"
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
          <ul className="divide-y divide-ink/10">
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
                    `flex items-center justify-between py-3.5 font-display text-2xl font-semibold tracking-tight ${isActive ? "text-tag-dark" : ""}`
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
