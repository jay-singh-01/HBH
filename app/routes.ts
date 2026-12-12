import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("bags", "routes/bags.tsx"),
  route("bags/:category", "routes/category.tsx"),
  route("brands", "routes/brands.tsx"),
  route("brands/:brand", "routes/brand.tsx"),
  route("wholesale", "routes/wholesale.tsx"),
  route("visit", "routes/visit.tsx"),
  route("sitemap.xml", "routes/sitemap.tsx"),
  route("robots.txt", "routes/robots.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
