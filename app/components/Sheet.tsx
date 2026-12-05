import { useEffect, useRef, type ReactNode } from "react";
import { t } from "@content/strings";
import { CloseIcon } from "./Icons";

/**
 * Bottom sheet on the native <dialog>: focus trap, Esc and inert background
 * for free, no extra dependency. Slides up with the sheet easing.
 */
interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: "bottom" | "right";
}

export function Sheet({ open, onClose, title, children, side = "bottom" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={`sheet sheet-${side} text-ink`}
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="flex items-center justify-between gap-4 px-5 pt-3 pb-2">
          {side === "bottom" && (
            <span
              aria-hidden="true"
              className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/20"
            />
          )}
          <h2 className="mt-3 text-2xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="mt-2 grid size-11 place-items-center rounded-full bg-ink/5 hover:bg-ink/10"
            aria-label={t.nav.close}
          >
            <CloseIcon />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </dialog>
  );
}
