import type { Route } from "./+types/about";
import { site } from "@content/site";
import { slot } from "~/lib/images";
import { meta as seo } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";
import { Picture } from "~/components/Picture";
import { Todo } from "~/components/Todo";
import { t } from "@content/strings";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "About Hinglaj Bags | Durgad Bail, Hubballi",
    description:
      "Hinglaj Bags is a bag wholesaler with a retail counter in Durgad Bail, the old market quarter of Hubballi.",
    path: "/about",
  });

/**
 * Placeholder copy only: the owner will supply the story, years and photos.
 * Never invent founders, dates, awards or milestones here.
 */
export default function About() {
  // Only the shop's own photos, once they exist: never placeholder drawings.
  const photos = ["shopfront", "stock-wall", "staff-demo", "trolley-lineup"]
    .map((id) => ({ id, ...slot(id) }))
    .filter((s) => s.img);
  return (
    <main id="main">
      <PageHeader
        kicker="Our story"
        title={
          <>
            A bag shop in the heart of{" "}
            <span lang="kn" className="text-tag-dark">
              {t.script.hubballiKn}
            </span>
          </>
        }
        sub={`${site.brandName} is a bag wholesaler with a retail counter in Belgaum Galli, Durgad Bail, the old market quarter of Hubballi. Shops, schools, companies and families come to us for every kind of bag.`}
        crumbs={[{ name: "About", path: "/about" }]}
      />
      <section className="py-10 md:py-14">
        <div className={`wrap grid gap-8 ${photos.length ? "md:grid-cols-2" : "max-w-3xl"}`}>
          <div className="space-y-4 text-lg">
            <Todo>the owner's story: how the shop started, who runs it, years in the market</Todo>
            <p>
              We stock branded bags alongside our own {site.houseLabel} range, and sell both in bulk
              to shopkeepers across North Karnataka and one at a time at our counter.
            </p>
            <Todo>photos of the shop, the team and the street (see docs/PHOTO_SHOT_LIST.md)</Todo>
          </div>
          {photos.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {photos.map((s) => (
                <Picture
                  key={s.id}
                  img={s.img}
                  alt={s.meta.alt}
                  art={s.meta.art}
                  aspect="4 / 5"
                  className="rounded-2xl"
                  sizes="(min-width: 768px) 25vw, 50vw"
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
