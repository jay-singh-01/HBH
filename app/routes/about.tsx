import type { Route } from "./+types/about";
import { site } from "@content/site";
import { slot, stockPhoto } from "~/lib/images";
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
  return (
    <main id="main">
      <PageHeader
        kicker="Our story"
        title={
          <>
            A bag shop in the heart of{" "}
            <span lang="kn" className="text-brass">
              {t.script.hubballiKn}
            </span>
          </>
        }
        sub={`${site.brandName} is a bag wholesaler with a retail counter in Belgaum Galli, Durgad Bail, the old market quarter of Hubballi. Shops, schools, companies and families come to us for every kind of bag.`}
        crumbs={[{ name: "About", path: "/about" }]}
        tone="leather"
      />
      <section className="tex-canvas py-12">
        <div className="wrap grid gap-8 md:grid-cols-2">
          <div className="space-y-4 text-lg">
            <Todo>the owner's story: how the shop started, who runs it, years in the market</Todo>
            <p>
              We stock branded bags alongside our own {site.houseLabel} range, and sell both in bulk
              to shopkeepers across North Karnataka and one at a time at our counter.
            </p>
            <Todo>photos of the shop, the team and the street (see docs/PHOTO_SHOT_LIST.md)</Todo>
            <p className="text-sm text-muted">{t.item.repPhotos}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {/* Until the shop photos arrive, labelled stand-ins of the stock replace the drawings. */}
            {(
              [
                ["shopfront", "handbag-7"],
                ["stock-wall", "office-5"],
                ["staff-demo", "school-3"],
                ["trolley-lineup", "trolley-1"],
              ] as const
            ).map(([id, stand]) => {
              const s = slot(id);
              const p = s.img ? { img: s.img, alt: s.meta.alt } : stockPhoto(stand)!;
              return (
                <Picture
                  key={id}
                  img={p.img}
                  alt={p.alt}
                  art={s.meta.art}
                  aspect="4 / 5"
                  slot={id}
                  className="rounded-2xl"
                  sizes="(min-width: 768px) 25vw, 50vw"
                />
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
