import path from "node:path";
import { data } from "react-router";
import type { Route } from "./+types/og";
import csvText from "@content/catalogue.csv?raw";
import { categories } from "@content/categories";
import { suppliers } from "@content/suppliers";
import { store } from "@content/store";
import { parseCSV } from "~/lib/csv";
import { supplierForBrand } from "~/lib/catalogue.server";
import { WEEK } from "~/lib/hours";
import { ogImage, type OgSpec } from "~/lib/og.server";

const content = path.join(process.cwd(), "content");
const stock = (name: string) => path.join(content, "photos/stock", `${name}.jpg`);

interface Row {
  brand: string;
  supplier: string;
  category: string;
  file: string;
  brandPhoto: boolean;
  featured: boolean;
}
let rowsCache: Row[] | null = null;
function rows(): Row[] {
  rowsCache ??= parseCSV(csvText)
    .filter((r) => r.image)
    .map((r) => ({
      brand: r.brand ?? "",
      supplier: supplierForBrand(r.brand ?? "").id,
      category: r.category ?? "",
      file: path.join(content, r.image!),
      brandPhoto: (r.image ?? "").startsWith("catalogues/"),
      featured: r.featured === "yes",
    }));
  return rowsCache;
}

/** Up to `n` brand catalogue photos, spread across brands (or categories). */
function pick(list: Row[], n: number, spreadBy: "supplier" | "category") {
  const sorted = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  const out: Row[] = [];
  const seen = new Set<string>();
  for (const r of sorted)
    if (!seen.has(r[spreadBy])) {
      seen.add(r[spreadBy]);
      out.push(r);
      if (out.length === n) return out.map((x) => x.file);
    }
  for (const r of sorted) {
    if (out.length === n) break;
    if (!out.includes(r)) out.push(r);
  }
  return out.map((x) => x.file);
}

const openDays = WEEK.filter((d) => store.hours[d]).length;
const footer = {
  cta: store.whatsapp ? "Wholesale rates on WhatsApp" : undefined,
  note: `Wholesale and retail · open ${openDays} days a week`,
};

/** Resource route, prerendered to /og/<kind>-<id>.jpg at build time (link previews). */
export async function loader({ params }: Route.LoaderArgs) {
  const file = params.file.replace(/\.(jpg|png)$/, "");
  const branded = rows().filter((r) => r.brandPhoto);
  let spec: OgSpec | null = null;
  if (file === "default") {
    spec = {
      kicker: "Bag wholesale",
      title: "Every bag. Wholesale rates.",
      sub: `${suppliers
        .filter((x) => !x.house)
        .slice(0, 3)
        .map((x) => x.name)
        .join(", ")} & more`,
      layout: "cover",
      cover: stock("trolley-1"),
      representative: true,
      products: pick(branded, 3, "supplier"),
      ...footer,
    };
  } else if (file.startsWith("bags-")) {
    const c = categories.find((x) => `bags-${x.slug}` === file);
    if (c)
      spec = {
        kicker: "Wholesale · retail",
        title: c.name,
        sub: c.short,
        layout: "cover",
        cover: c.photo ? stock(c.photo) : undefined,
        representative: true,
        products: pick(
          branded.filter((r) => r.category === c.slug),
          3,
          "supplier",
        ),
        ...footer,
      };
  } else if (file.startsWith("brands-")) {
    const s = suppliers.find((x) => `brands-${x.id}` === file);
    if (s) {
      const own = branded.filter((r) => r.supplier === s.id);
      spec = own.length
        ? {
            kicker: s.house ? "Our own range" : "Brand",
            title: s.name,
            sub: s.knownFor.split(";")[0]!.slice(0, 44),
            layout: "grid",
            products: pick(own, 4, "category"),
            credit: s.house ? undefined : `Product photos: ${s.name} catalogue`,
            ...footer,
          }
        : {
            kicker: s.house ? "Our own range" : "Brand",
            title: s.name,
            sub: s.knownFor.split(";")[0]!.slice(0, 44),
            layout: "cover",
            cover: stock(s.house ? "school-1" : "trolley-1"),
            representative: true,
            ...footer,
          };
    }
  }
  if (!spec) throw data("Not found", { status: 404 });
  const jpg = await ogImage(spec);
  return new Response(new Uint8Array(jpg), {
    headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400" },
  });
}
