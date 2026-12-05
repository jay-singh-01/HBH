import { data } from "react-router";
import type { Route } from "./+types/og";
import { categories } from "@content/categories";
import { suppliers } from "@content/suppliers";
import { ogImage } from "~/lib/og.server";

/** Resource route, prerendered to /og/<kind>-<id>.png at build time. */
export async function loader({ params }: Route.LoaderArgs) {
  const file = params.file.replace(/\.png$/, "");
  let spec: Parameters<typeof ogImage>[0] | null = null;
  if (file === "default") {
    spec = {
      kicker: "Bag wholesale · Hubballi",
      title: "Every bag. Wholesale rates.",
      sub: "Hinglaj Bags · Durgad Bail, Hubballi",
      art: "duffel",
      code: "HBX",
    };
  } else if (file.startsWith("bags-")) {
    const c = categories.find((x) => `bags-${x.slug}` === file);
    if (c)
      spec = {
        kicker: "Hinglaj Bags · Hubballi",
        title: c.name,
        sub: c.short,
        art: c.art,
        code: c.code,
      };
  } else if (file.startsWith("brands-")) {
    const s = suppliers.find((x) => `brands-${x.id}` === file);
    if (s)
      spec = {
        kicker: `${s.house ? "Our own range" : "Brand"} · Hinglaj Bags`,
        title: s.name,
        sub: s.knownFor.slice(0, 60),
        art: s.house ? "school" : "trolley",
        code: s.id.slice(0, 3).toUpperCase(),
      };
  }
  if (!spec) throw data("Not found", { status: 404 });
  const png = await ogImage(spec);
  return new Response(new Uint8Array(png), {
    headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" },
  });
}
