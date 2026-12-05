import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("bags", "routes/bags.tsx"),
  route("bags/:category", "routes/category.tsx"),
  route("brands", "routes/brands.tsx"),
  route("brands/:brand", "routes/brand.tsx"),
  route("wholesale", "routes/wholesale.tsx"),
  route("bulk-order", "routes/bulk-order.tsx"),
  route("visit", "routes/visit.tsx"),
  route("order-list", "routes/order-list.tsx"),
  route("about", "routes/about.tsx"),
  route("credits", "routes/credits.tsx"),
  route("offline", "routes/offline.tsx"),
  route("og/:file", "routes/og.tsx"),
  route("sitemap.xml", "routes/sitemap.tsx"),
  route("robots.txt", "routes/robots.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
