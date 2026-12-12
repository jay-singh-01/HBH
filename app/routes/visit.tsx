import type { Route } from "./+types/visit";
import { store } from "@content/store";
import { slotImage } from "~/lib/images";
import { meta as seo, storeJsonLd, fullAddress } from "~/lib/seo";
import { mapsPlaceUrl } from "~/lib/links";
import { JsonLd } from "~/components/JsonLd";
import { PageTitle } from "~/components/PageTitle";
import { ContactButtons } from "~/components/ContactButtons";
import { Hours } from "~/components/Hours";
import { OpenNow } from "~/components/OpenNow";
import { Picture } from "~/components/Picture";

export function loader() {
  return { shopfront: slotImage("shopfront") ?? null };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Visit the shop | Hinglaj Bags, Durgad Bail, Hubballi",
    description: `${fullAddress}. Open 9 AM to 9 PM, closed Wednesdays. In-store shopping and delivery.`,
    path: "/visit",
  });

export default function Visit({ loaderData }: Route.ComponentProps) {
  const { shopfront } = loaderData;
  return (
    <main id="main" className="wrap">
      <JsonLd data={storeJsonLd()} />
      <PageTitle title="Visit the shop" />
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="label">Address</h2>
          <p className="mt-1 text-lg">
            {store.name}
            <br />
            {store.address.street}
            <br />
            {store.address.locality}, {store.address.city} {store.address.postalCode}
            <br />
            {store.address.region}
          </p>
          {store.landmark && <p className="mt-2 text-muted">Near {store.landmark}</p>}
          <div className="mt-4">
            <ContactButtons />
          </div>
          <p className="mt-3 text-sm">
            <a href={mapsPlaceUrl} target="_blank" rel="noopener" className="link">
              See the shop on Google Maps
            </a>
          </p>

          <h2 className="label mt-8">Delivery</h2>
          <p className="mt-1 text-muted">{store.deliveryNote}</p>
        </div>

        <div>
          <h2 className="label">Hours</h2>
          <p className="mt-1 mb-3 min-h-6">
            <OpenNow />
          </p>
          <Hours />
          {(store.quieterTimes || store.busiestTimes) && (
            <p className="mt-4 text-sm text-muted">
              {store.quieterTimes && <>Usually quieter: {store.quieterTimes}. </>}
              {store.busiestTimes && <>Busiest: {store.busiestTimes}.</>}
            </p>
          )}
          {shopfront && (
            <div className="mt-6 overflow-hidden rounded border border-line">
              <Picture
                img={shopfront}
                alt="The Hinglaj Bags shop"
                fit="cover"
                sizes="(min-width: 768px) 520px, 100vw"
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
