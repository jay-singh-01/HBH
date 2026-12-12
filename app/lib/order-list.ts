import { useSyncExternalStore } from "react";
import { readJSON, writeJSON } from "./storage";

export interface OrderLine {
  /** Catalogue item id or category slug. */
  id: string;
  name: string;
  brand?: string;
  category?: string;
  qty: number;
  note?: string;
}

const KEY = "hb:order-list:v1";
const DETAILS_KEY = "hb:details:v1";
let lines: OrderLine[] | null = null;
const listeners = new Set<() => void>();
const EMPTY: OrderLine[] = [];

function load() {
  if (lines === null) lines = readJSON<OrderLine[]>(KEY, []);
  return lines;
}

function commit(next: OrderLine[]) {
  lines = next;
  writeJSON(KEY, next);
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      lines = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export const orderList = {
  get: () => load(),
  add(line: Omit<OrderLine, "qty"> & { qty?: number }) {
    const cur = load();
    const qty = line.qty ?? 1;
    const existing = cur.find((l) => l.id === line.id);
    commit(
      existing
        ? cur.map((l) => (l.id === line.id ? { ...l, qty: l.qty + qty } : l))
        : [...cur, { ...line, qty }],
    );
  },
  setQty(id: string, qty: number) {
    commit(
      qty <= 0
        ? load().filter((l) => l.id !== id)
        : load().map((l) => (l.id === id ? { ...l, qty } : l)),
    );
  },
  setNote(id: string, note: string) {
    commit(load().map((l) => (l.id === id ? { ...l, note } : l)));
  },
  remove(id: string) {
    commit(load().filter((l) => l.id !== id));
  },
  clear() {
    commit([]);
  },
};

/** Live order list. Empty during prerender and hydration, then the saved list. */
export function useOrderList() {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

export interface BuyerDetails {
  name: string;
  town: string;
}
export const buyerDetails = {
  get: () => readJSON<BuyerDetails>(DETAILS_KEY, { name: "", town: "" }),
  set: (d: BuyerDetails) => writeJSON(DETAILS_KEY, d),
};

/**
 * Quantity steps: 1s up to 10, 5s up to 50, 10s beyond.
 */
export function stepUp(n: number) {
  if (n < 10) return n + 1;
  if (n < 50) return Math.min(50, Math.floor(n / 5) * 5 + 5);
  return Math.floor(n / 10) * 10 + 10;
}
export function stepDown(n: number) {
  if (n <= 10) return Math.max(0, n - 1);
  if (n <= 50) return Math.max(10, Math.ceil(n / 5) * 5 - 5);
  return Math.max(50, Math.ceil(n / 10) * 10 - 10);
}
