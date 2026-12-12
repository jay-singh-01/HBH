import { useState } from "react";
import { t } from "@content/strings";
import { tick } from "~/lib/haptics";
import { ShareIcon } from "./Icons";
import { PressButton } from "./Press";

/**
 * Share this page: the Web Share API (the phone's share sheet, with WhatsApp in
 * it) where available, otherwise copy the link.
 */
export function ShareButton({
  title,
  text,
  className = "btn btn-ghost",
}: {
  title: string;
  text?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  async function share() {
    tick();
    const url = location.href.split("?")[0]!;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.actions.share, url);
    }
  }
  return (
    <PressButton type="button" className={className} onClick={share}>
      <ShareIcon size={18} />
      <span aria-live="polite">{copied ? t.actions.linkCopied : t.actions.share}</span>
    </PressButton>
  );
}
