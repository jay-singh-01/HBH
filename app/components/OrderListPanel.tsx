import { useEffect, useState } from "react";
import { Link } from "react-router";
import { buyerDetails, orderList, useOrderList } from "~/lib/order-list";
import { orderMessage } from "~/lib/messages";
import { t } from "@content/strings";
import { AskButton } from "./AskButton";
import { CloseIcon, CopyIcon } from "./Icons";
import { QtyStepper } from "./QtyStepper";
import { PressButton } from "./Press";

/** The order list: items, quantities, notes, and one tap to send. */
export function OrderListPanel({ onNavigate }: { onNavigate?: () => void }) {
  const lines = useOrderList();
  const [details, setDetails] = useState({ name: "", town: "" });
  const [copied, setCopied] = useState(false);
  useEffect(() => setDetails(buyerDetails.get()), []);
  const update = (d: typeof details) => {
    setDetails(d);
    buyerDetails.set(d);
  };
  const message = orderMessage(lines, details);
  const total = lines.reduce((s, l) => s + l.qty, 0);

  if (!lines.length) {
    return (
      <div className="py-6">
        <p className="text-muted">{t.orderList.empty}</p>
        <Link to="/bags" className="btn btn-dark mt-5" onClick={onNavigate}>
          {t.orderList.browse}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 py-2">
      <p className="text-sm text-muted">
        {t.orderList.count(lines.length)} · {t.orderList.total(total)} · {t.orderList.saved}
      </p>
      <ul className="divide-y divide-dashed divide-ink/20">
        {lines.map((l) => (
          <li key={l.id} className="py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="leading-tight font-semibold">{l.name}</p>
                <p className="text-sm text-muted">
                  {[l.brand, l.category && l.id !== l.category ? `ref ${l.id}` : null]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <button
                type="button"
                className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/5"
                aria-label={`${t.actions.remove} ${l.name}`}
                onClick={() => orderList.remove(l.id)}
              >
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <QtyStepper
                value={l.qty}
                onChange={(n) => orderList.setQty(l.id, n)}
                label={l.name}
              />
              <label className="min-w-40 flex-1">
                <span className="sr-only">{t.bulk.note}</span>
                <input
                  className="h-11 w-full rounded-xl border border-ink/15 bg-white px-3 text-base"
                  placeholder={t.bulk.note}
                  defaultValue={l.note ?? ""}
                  onBlur={(e) => orderList.setNote(l.id, e.target.value)}
                />
              </label>
            </div>
          </li>
        ))}
      </ul>
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="mb-2 text-sm font-semibold">{t.orderList.details}</legend>
        <label className="text-sm">
          <span className="mb-1 block text-muted">{t.bulk.yourName}</span>
          <input
            className="h-11 w-full rounded-xl border border-ink/15 bg-white px-3 text-base"
            value={details.name}
            autoComplete="name"
            onChange={(e) => update({ ...details, name: e.target.value })}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">{t.bulk.town}</span>
          <input
            className="h-11 w-full rounded-xl border border-ink/15 bg-white px-3 text-base"
            value={details.town}
            autoComplete="address-level2"
            onChange={(e) => update({ ...details, town: e.target.value })}
          />
        </label>
      </fieldset>
      <details className="rounded-xl bg-ink/[.04] p-3 text-sm">
        <summary className="cursor-pointer font-semibold">{t.bulk.preview}</summary>
        <pre className="mt-2 font-sans whitespace-pre-wrap">{message}</pre>
      </details>
      <div className="flex flex-wrap gap-2">
        <AskButton
          message={message}
          className="btn btn-wa flex-1"
          labels={{ whatsapp: t.actions.sendListWhatsApp }}
          hint
        />
        <PressButton
          type="button"
          className="btn btn-ghost"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(message);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {
              /* clipboard blocked */
            }
          }}
        >
          <CopyIcon size={20} />
          {copied ? t.actions.copied : t.actions.copy}
        </PressButton>
      </div>
      <button
        type="button"
        className="text-sm text-muted underline underline-offset-4"
        onClick={() => orderList.clear()}
      >
        {t.actions.clear}
      </button>
    </div>
  );
}
