import type { Route } from "./+types/credits";
import { suppliers } from "@content/suppliers";
import { stockPhotos } from "~/lib/images";
import { meta as seo } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Photo credits | Hinglaj Bags, Hubballi",
    description: "Where the photos on this site come from, and their licences.",
    path: "/credits",
  });

/** Every stock photo used on the site, with its source and licence. */
export default function Credits() {
  const list = Object.entries(stockPhotos);
  return (
    <main id="main">
      <PageHeader
        kicker="Photo credits"
        title="Where our photos come from"
        sub="Branded products are shown with their brand's own catalogue photos and videos. Category pictures and our own range use representative photos from Unsplash until our shop photos are ready."
        crumbs={[{ name: "Photo credits", path: "/credits" }]}
      />
      <section className="py-12" aria-labelledby="brand-media">
        <div className="wrap">
          <h2 id="brand-media" className="text-3xl">
            Brand catalogue photos and videos
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            Photos and videos of branded products come from each brand&rsquo;s official online
            catalogue and remain the property of the brand. Ask us which models and colours we can
            supply.
          </p>
          <ul className="mt-6 grid gap-px overflow-hidden rounded-2xl bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {suppliers
              .filter((s) => s.feed)
              .map((s) => (
                <li key={s.id} className="bg-chalk p-4">
                  <p className="font-semibold">{s.brands.join(", ")}</p>
                  <p className="mt-1 text-sm text-muted">
                    {s.company} · {new URL(s.feed!.url).host}
                  </p>
                </li>
              ))}
          </ul>
        </div>
      </section>
      <section className="tex-canvas py-12" aria-labelledby="stock-photos">
        <div className="wrap">
          <h2 id="stock-photos" className="mb-6 text-3xl">
            Representative photos
          </h2>
          <ul className="grid gap-px overflow-hidden rounded-2xl bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2">
            {list.map(([name, p]) => (
              <li key={name} className="bg-chalk p-4">
                <p className="font-semibold">{p.alt}</p>
                <p className="mt-1 text-sm text-muted">
                  {p.photographer ? `${p.photographer} · ` : ""}
                  <a
                    href={p.url}
                    rel="noopener"
                    target="_blank"
                    className="underline underline-offset-2"
                  >
                    {p.source}
                  </a>{" "}
                  ·{" "}
                  <a
                    href={p.licenseUrl}
                    rel="noopener"
                    target="_blank"
                    className="underline underline-offset-2"
                  >
                    {p.license}
                  </a>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
