import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  Link,
} from "react-router";
import type { Route } from "./+types/root";
import "./styles/app.css";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { meta as seoMeta } from "./lib/seo";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
  { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <>
      <Header />
      <NotFoundBody
        title={notFound ? "Page not found" : "Something went wrong"}
        body={
          notFound
            ? "This page doesn't exist. It may have moved."
            : "Please reload the page or try again in a moment."
        }
      />
      <Footer />
    </>
  );
}

export function NotFoundBody({ title, body }: { title: string; body: string }) {
  return (
    <main id="main" className="wrap min-h-[50vh] py-12">
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-3 text-muted">{body}</p>
      <p className="mt-6">
        <Link to="/bags" className="link">
          See all bags
        </Link>{" "}
        or{" "}
        <Link to="/" className="link">
          go to the home page
        </Link>
        .
      </p>
    </main>
  );
}

export const meta: Route.MetaFunction = () =>
  seoMeta({
    title: "Hinglaj Bags",
    description: "Bag wholesale and retail in Durgad Bail, Hubballi.",
    path: "/",
  });
