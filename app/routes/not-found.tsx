import type { Route } from "./+types/not-found";
import { NotFoundBody } from "~/root";

export const meta: Route.MetaFunction = () => [
  { title: "Page not found | Hinglaj Bags" },
  { name: "robots", content: "noindex" },
];

export default function NotFound() {
  return <NotFoundBody title="Page not found" body="This page doesn't exist. It may have moved." />;
}
