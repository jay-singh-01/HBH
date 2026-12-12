import { useState } from "react";
import { orderList, useOrderList } from "~/lib/order-list";
import { tick } from "~/lib/haptics";
import { t } from "@content/strings";
import { PlusIcon, TagIcon } from "./Icons";
import { PressButton } from "./Press";
import { QtyStepper } from "./QtyStepper";

export interface ListableItem {
  id: string;
  name: string;
  brand?: string;
  category?: string;
}

/** Announces an add so the order-list button can do its tag swing. */
export const ADDED_EVENT = "hb:added";

export function addToOrderList(item: ListableItem, qty: number) {
  orderList.add({ ...item, qty });
  tick(12);
  window.dispatchEvent(new CustomEvent(ADDED_EVENT, { detail: item }));
}

/** "+ Add to order list" with a quantity stepper. */
export function AddToList({
  item,
  tone = "light",
  withStepper = true,
  initialQty = 1,
  compact = false,
}: {
  item: ListableItem;
  tone?: "light" | "dark";
  withStepper?: boolean;
  initialQty?: number;
  /** A small full-width "Add" for product cards: each tap adds one more. */
  compact?: boolean;
}) {
  const [qty, setQty] = useState(initialQty);
  const list = useOrderList();
  const inList = list.find((l) => l.id === item.id);
  const [pulse, setPulse] = useState(0);
  if (compact)
    return (
      // A stable button (no remount per tap) so quick repeat taps all count;
      // the icon pops on each add instead.
      <PressButton
        type="button"
        aria-label={`${t.actions.addToList}: ${item.name}`}
        className={`press flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full text-[.92rem] font-semibold ring-1 transition-colors ${inList ? "bg-olive text-white ring-olive" : "bg-white text-ink ring-ink/15 hover:bg-ink hover:text-white"}`}
        onClick={() => addToOrderList(item, 1)}
      >
        {inList ? (
          <span key={inList.qty} className="pop inline-flex">
            <TagIcon size={16} />
          </span>
        ) : (
          <PlusIcon size={16} />
        )}
        <span>{inList ? t.item.addedShort(inList.qty) : t.item.add}</span>
      </PressButton>
    );
  return (
    <div className="flex flex-wrap items-center gap-2">
      {withStepper && <QtyStepper value={qty} onChange={setQty} label={item.name} tone={tone} />}
      <PressButton
        type="button"
        key={pulse}
        className={`btn btn-sm ${tone === "dark" ? "bg-chalk text-ink" : "btn-dark"} ${pulse ? "swing" : ""}`}
        onClick={() => {
          addToOrderList(item, qty);
          setPulse((p) => p + 1);
        }}
      >
        {inList ? <TagIcon size={18} /> : <PlusIcon size={18} />}
        <span>{inList ? `${t.actions.added} · ${inList.qty}` : t.actions.addToList}</span>
      </PressButton>
    </div>
  );
}
