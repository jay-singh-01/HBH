import type { Route } from "./+types/credits";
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
        sub="Until our own shop photos are ready, product and category pictures are representative photos from Unsplash, used under the Unsplash License (free for commercial use). They show the kind of bag, not a specific model in our stock."
        crumbs={[{ name: "Photo credits", path: "/credits" }]}
      />
      <section className="tex-canvas py-12">
        <div className="wrap">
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
