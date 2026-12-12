import { directionsUrl, telUrl, whatsappUrl } from "~/lib/links";
import { priceListMessage } from "~/lib/messages";

/**
 * Directions always; Call and WhatsApp only once their numbers are filled in
 * content/store.ts. A button never shows for a number we don't have.
 */
export function ContactButtons({ message = priceListMessage() }: { message?: string }) {
  const wa = whatsappUrl(message);
  return (
    <div className="flex flex-wrap gap-2">
      {wa && (
        <a href={wa} target="_blank" rel="noopener" className="btn btn-wa">
          WhatsApp us
        </a>
      )}
      {telUrl && (
        <a href={telUrl} className="btn btn-red">
          Call the shop
        </a>
      )}
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener"
        className={wa || telUrl ? "btn btn-line" : "btn btn-red"}
      >
        Directions
      </a>
    </div>
  );
}
