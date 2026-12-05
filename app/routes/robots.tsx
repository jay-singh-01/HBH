import { absolute } from "~/lib/seo";

/** /robots.txt, prerendered at build time. */
export function loader() {
  const body = `User-agent: *
Allow: /
Disallow: /order-list
Disallow: /offline

Sitemap: ${absolute("/sitemap.xml")}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
