import { stepDown, stepUp } from "~/lib/order-list";
import { tick } from "~/lib/haptics";
import { t } from "@content/strings";
import { MinusIcon, PlusIcon } from "./Icons";
import { PressButton } from "./Press";

/** Thumb-sized stepper: 1s up to 10, 5s up to 50, 10s beyond. 44×44 targets. */
interface Props {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  label: string;
  tone?: "light" | "dark";
}

export function QtyStepper({ value, onChange, min = 1, label, tone = "light" }: Props) {
  const surface = tone === "dark" ? "bg-chalk/10 text-chalk" : "bg-ink/[.06] text-ink";
  const btn =
    "grid size-11 place-items-center rounded-full disabled:opacity-35 " +
    (tone === "dark" ? "bg-chalk/15 hover:bg-chalk/25" : "bg-chalk hover:bg-white shadow-sm");
  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full p-1 ${surface}`}
      role="group"
      aria-label={`${t.item.qty}: ${label}`}
    >
      <PressButton
        type="button"
        className={btn}
        aria-label={`${t.item.decrease}, ${label}`}
        disabled={value <= min}
        onClick={() => {
          tick();
          onChange(Math.max(min, stepDown(value)));
        }}
      >
        <MinusIcon size={20} />
      </PressButton>
      <output
        className="min-w-[3ch] text-center text-lg font-semibold tabular-nums"
        aria-live="polite"
      >
        {value}
      </output>
      <PressButton
        type="button"
        className={btn}
        aria-label={`${t.item.increase}, ${label}`}
        onClick={() => {
          tick();
          onChange(stepUp(value));
        }}
      >
        <PlusIcon size={20} />
      </PressButton>
    </div>
  );
}
