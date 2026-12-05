import type { Route } from "./+types/not-found";
import { t } from "@content/strings";
import { NotFoundBody } from "~/root";

export const meta: Route.MetaFunction = () => [
  { title: "Not found | Hinglaj Bags" },
  { name: "robots", content: "noindex" },
];

export default function NotFound() {
  return <NotFoundBody title={t.notFound.title} body={t.notFound.body} />;
}
