import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import * as z from "zod/mini";
import { bulkPresets } from "@content/bulk";
import { categories, categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import type { ItemLite } from "~/lib/catalogue-types";
import { askLink } from "~/lib/links";
import { orderMessage } from "~/lib/messages";
import type { OrderLine } from "~/lib/order-list";
import { orderList } from "~/lib/order-list";
import { readJSON, writeJSON } from "~/lib/storage";
import { tick } from "~/lib/haptics";
import { CloseIcon, CopyIcon, DirectionsIcon, PhoneIcon, PlusIcon, WhatsAppIcon } from "./Icons";
import { QtyStepper } from "./QtyStepper";
import { PressButton } from "./Press";
import { Todo } from "./Todo";

const DRAFT_KEY = "hb:bulk-draft:v1";

const schema = z.object({
  lines: z
    .array(
      z.object({
        ref: z.string().check(z.minLength(1, "Choose an item")),
        qty: z.number().check(z.int(), z.minimum(1)),
        note: z.optional(z.string().check(z.maxLength(140))),
      }),
    )
    .check(z.minLength(1, t.bulk.empty)),
  shop: z.string().check(z.trim(), z.minLength(2, "Add your shop or organisation name")),
  town: z.string().check(z.trim(), z.minLength(2, "Add your town")),
  name: z.optional(z.string().check(z.trim(), z.maxLength(60))),
  needBy: z.optional(z.string()),
  fulfilment: z.enum(["delivery", "pickup"]),
});
type FormValues = z.infer<typeof schema>;

const EMPTY: FormValues = {
  lines: [],
  shop: "",
  town: "",
  name: "",
  needBy: "",
  fulfilment: "pickup",
};

/**
 * The bulk-order builder. No backend: it produces one clean, itemised
 * WhatsApp message (or falls back to Call / Directions until a number exists).
 */
export function BulkBuilder({ items }: { items: ItemLite[] }) {
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const resolve = (ref: string): Omit<OrderLine, "qty"> => {
    const item = byId.get(ref);
    if (item) return { id: item.id, name: item.name, brand: item.brand, category: item.category };
    const c = categoryBySlug(ref);
    return { id: ref, name: c?.name ?? ref, category: ref };
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });
  const { control, register, handleSubmit, reset, formState } = form;
  const { fields, append, remove, replace } = useFieldArray({ control, name: "lines" });
  const values = useWatch({ control }) as FormValues;
  const [restored, setRestored] = useState(false);
  const [copied, setCopied] = useState(false);
  const [today, setToday] = useState<string>();
  const [picker, setPicker] = useState("");

  // Restore the draft (or the order list) once, after hydration.
  useEffect(() => {
    const draft = readJSON<FormValues | null>(DRAFT_KEY, null);
    if (draft?.lines) reset({ ...EMPTY, ...draft });
    else {
      const list = orderList.get();
      if (list.length)
        reset({
          ...EMPTY,
          lines: list.map((l) => ({ ref: l.id, qty: l.qty, note: l.note ?? "" })),
        });
    }
    setToday(new Date().toISOString().slice(0, 10));
    setRestored(true);
  }, [reset]);

  // Save the draft on every change.
  useEffect(() => {
    if (restored) writeJSON(DRAFT_KEY, values);
  }, [values, restored]);

  const lines: OrderLine[] = (values.lines ?? [])
    .filter((l) => l?.ref)
    .map((l) => ({ ...resolve(l.ref), qty: l.qty, note: l.note }));
  // A past "need by" date is a slip: leave it out of the message and say so.
  const pastDate = !!(values.needBy && today && values.needBy < today);
  const message = orderMessage(lines, {
    shop: values.shop,
    town: values.town,
    name: values.name,
    needBy: pastDate ? undefined : values.needBy,
    fulfilment: values.fulfilment,
  });
  const ask = askLink(message);

  const onSubmit = handleSubmit(() => {
    tick(12);
    if (ask.kind === "call") window.location.href = ask.href;
    else window.open(ask.href, "_blank", "noopener");
  });

  const field = "h-12 w-full rounded-xl border border-ink/15 bg-white px-3 text-base";
  const err = (m?: string) => m && <p className="mt-1 text-sm font-medium text-tag-dark">{m}</p>;
  const used = new Set((values.lines ?? []).map((l) => l?.ref));

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8" aria-label={t.bulk.title}>
      {/* Presets */}
      <fieldset>
        <legend className="mb-3 text-sm font-semibold tracking-[.14em] text-muted uppercase">
          {t.bulk.presets}
        </legend>
        <div className="scroller-x -mx-5 gap-3 px-5 pb-1">
          {bulkPresets.map((p) => (
            <PressButton
              key={p.id}
              type="button"
              onClick={() => {
                tick();
                replace(p.lines.map((l) => ({ ref: l.ref, qty: l.qty, note: l.note ?? "" })));
              }}
              className="tag-card w-56 px-4 pt-8 pb-4 text-left"
            >
              <span className="tag-hole" aria-hidden="true" />
              <span className="block font-display text-xl leading-tight font-bold">{p.name}</span>
              <span className="mt-1 block text-sm text-muted">{p.blurb}</span>
              <span className="mt-3 block font-mono text-[11px] tracking-widest text-muted">
                {p.lines.length} LINES · {p.lines.reduce((s, l) => s + l.qty, 0)} PCS
              </span>
            </PressButton>
          ))}
        </div>
      </fieldset>

      {/* Items */}
      <fieldset>
        <legend className="mb-3 font-display text-3xl font-bold">{t.bulk.items}</legend>
        {fields.length === 0 && (
          <p className="rounded-2xl border border-dashed border-ink/25 p-5 text-muted">
            {t.bulk.empty}.
          </p>
        )}
        <ul className="space-y-3">
          {fields.map((f, i) => {
            const ref = values.lines?.[i]?.ref ?? f.ref;
            const r = resolve(ref);
            return (
              <li key={f.id} className="rounded-2xl bg-white p-4 ring-1 ring-ink/10">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="leading-tight font-semibold">{r.name}</p>
                    <p className="text-sm text-muted">
                      {r.brand
                        ? `${r.brand} · ref ${r.id}`
                        : `Category · ${categoryBySlug(r.category ?? "")?.short ?? ""}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/5"
                    aria-label={`${t.actions.remove} ${r.name}`}
                  >
                    <CloseIcon size={20} />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Controller
                    control={control}
                    name={`lines.${i}.qty`}
                    render={({ field: q }) => (
                      <QtyStepper value={q.value} onChange={q.onChange} label={r.name} />
                    )}
                  />
                  <label className="min-w-44 flex-1">
                    <span className="sr-only">{t.bulk.note}</span>
                    <input
                      {...register(`lines.${i}.note`)}
                      placeholder={t.bulk.note}
                      className={field}
                    />
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
        {err(formState.errors.lines?.message ?? formState.errors.lines?.root?.message)}
        <label className="mt-4 block">
          <span className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <PlusIcon size={18} /> {t.bulk.addItem}
          </span>
          <select
            className={field}
            value={picker}
            onChange={(e) => {
              const ref = e.target.value;
              if (!ref) return;
              tick();
              append({ ref, qty: 1, note: "" });
              setPicker("");
            }}
          >
            <option value="">{t.bulk.chooseItem}</option>
            <optgroup label="Whole categories">
              {categories.map((c) => (
                <option key={c.slug} value={c.slug} disabled={used.has(c.slug)}>
                  {c.name}
                </option>
              ))}
            </optgroup>
            {categories.map((c) => {
              const opts = items.filter((i) => i.category === c.slug);
              if (!opts.length) return null;
              return (
                <optgroup key={c.slug} label={c.name}>
                  {opts.map((i) => (
                    <option key={i.id} value={i.id} disabled={used.has(i.id)}>
                      {i.name} · {i.brand}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </label>
      </fieldset>

      {/* Details */}
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-display text-3xl font-bold">{t.bulk.yourDetails}</legend>
        <label className="sm:col-span-2">
          <span className="mb-1 block text-sm font-semibold">{t.bulk.shopName}</span>
          <input
            {...register("shop")}
            className={field}
            autoComplete="organization"
            aria-invalid={!!formState.errors.shop}
          />
          {err(formState.errors.shop?.message)}
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold">{t.bulk.town}</span>
          <input
            {...register("town")}
            className={field}
            autoComplete="address-level2"
            list="towns"
            aria-invalid={!!formState.errors.town}
          />
          <datalist id="towns">
            {[
              "Hubballi",
              "Dharwad",
              "Gadag",
              "Haveri",
              "Belagavi",
              "Bagalkot",
              "Koppal",
              "Karwar",
              "Ballari",
            ].map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
          {err(formState.errors.town?.message)}
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold">{t.bulk.yourName}</span>
          <input {...register("name")} className={field} autoComplete="name" />
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold">{t.bulk.needBy}</span>
          <input
            type="date"
            {...register("needBy")}
            min={today}
            aria-invalid={pastDate || undefined}
            aria-describedby={pastDate ? "need-by-error" : undefined}
            className={field}
          />
          {pastDate && (
            <span id="need-by-error" className="mt-1 block text-sm font-semibold text-tag-dark">
              {t.bulk.pastDate}
            </span>
          )}
        </label>
        <fieldset>
          <legend className="mb-1 block text-sm font-semibold">{t.bulk.fulfilment}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["pickup", "delivery"] as const).map((v) => (
              <label
                key={v}
                className="flex h-12 cursor-pointer items-center justify-center rounded-xl bg-white text-[.95rem] font-semibold ring-1 ring-ink/15 has-checked:bg-ink has-checked:text-chalk has-focus-visible:outline-3 has-focus-visible:outline-brass"
              >
                <input type="radio" value={v} {...register("fulfilment")} className="sr-only" />
                {v === "pickup" ? "Pickup" : t.bulk.delivery}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>

      {/* Output */}
      <div className="rounded-[22px] bg-ink p-5 text-chalk">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold tracking-[.14em] text-muted-dark uppercase">
            {t.bulk.preview}
          </p>
          <p className="text-xs text-muted-dark" aria-live="polite">
            {restored && t.bulk.draftSaved}
          </p>
        </div>
        <pre className="mt-3 max-h-72 overflow-auto rounded-xl bg-chalk/5 p-4 font-sans text-[.95rem] leading-relaxed whitespace-pre-wrap">
          {message}
        </pre>
        <div className="mt-4 flex flex-wrap gap-2">
          <PressButton
            type="submit"
            className={`btn flex-1 ${ask.kind === "whatsapp" ? "btn-wa" : "btn-primary"}`}
          >
            {ask.kind === "whatsapp" ? (
              <WhatsAppIcon size={20} />
            ) : ask.kind === "call" ? (
              <PhoneIcon size={20} />
            ) : (
              <DirectionsIcon size={20} />
            )}
            {ask.kind === "whatsapp"
              ? t.bulk.send
              : ask.kind === "call"
                ? t.actions.call
                : t.actions.directions}
          </PressButton>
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
            <CopyIcon size={20} /> {copied ? t.actions.copied : t.actions.copy}
          </PressButton>
        </div>
        {ask.kind !== "whatsapp" && (
          <Todo>add store.whatsapp in content/store.ts to send on WhatsApp</Todo>
        )}
        <button
          type="button"
          className="mt-2 min-h-11 text-sm text-muted-dark underline underline-offset-4"
          onClick={() => {
            reset(EMPTY);
            writeJSON(DRAFT_KEY, null);
          }}
        >
          Start a new order
        </button>
      </div>
    </form>
  );
}
