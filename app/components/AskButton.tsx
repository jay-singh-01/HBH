import type { ReactNode } from "react";
import { askLink, type AskKind } from "~/lib/links";
import { tick } from "~/lib/haptics";
import { t } from "@content/strings";
import { DirectionsIcon, PhoneIcon, WhatsAppIcon } from "./Icons";
import { PressLink } from "./Press";
import { Todo } from "./Todo";

/**
 * "Ask on WhatsApp" with the agreed fallback: WhatsApp → Call → Directions.
 * Labels change with the fallback so a button never promises what it can't do.
 */
interface Props {
  message: string;
  labels?: Partial<Record<AskKind, ReactNode>>;
  className?: string;
  /** Show the missing-number TODO hint in development. */
  hint?: boolean;
  onClick?: () => void;
}

const icons: Record<AskKind, ReactNode> = {
  whatsapp: <WhatsAppIcon size={20} />,
  call: <PhoneIcon size={20} />,
  directions: <DirectionsIcon size={20} />,
};

const defaultLabels: Record<AskKind, ReactNode> = {
  whatsapp: t.actions.askWhatsApp,
  call: t.actions.call,
  directions: t.actions.directions,
};

export function AskButton({ message, labels, className = "btn btn-wa", hint, onClick }: Props) {
  const { kind, href } = askLink(message);
  const label = labels?.[kind] ?? defaultLabels[kind];
  const external = kind !== "call";
  // Never dress a Call/Directions fallback in WhatsApp green.
  const cls = kind === "whatsapp" ? className : className.replace("btn-wa", "btn-ghost");
  return (
    <>
      <PressLink
        href={href}
        className={cls}
        data-ask={kind}
        {...(external ? { target: "_blank", rel: "noopener" } : {})}
        onClick={() => {
          tick();
          onClick?.();
        }}
      >
        {icons[kind]}
        <span>{label}</span>
      </PressLink>
      {hint && kind !== "whatsapp" && <Todo>add store.whatsapp in content/store.ts</Todo>}
    </>
  );
}
