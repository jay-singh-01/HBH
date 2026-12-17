import { ViewTransition } from "react";
import {
  useLocation,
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
import displayFont from "@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url";
import displayItalic from "@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2?url";
import { bootScript } from "./motion/tier";
import { MotionProvider } from "./motion/MotionProvider";
import { splashCss, splashHtml } from "./components/splash";
import { Header } from "./components/Header";
import { BottomBar } from "./components/BottomBar";
import { Footer } from "./components/Footer";
import { StitchProgress } from "./components/StitchProgress";
import { PullToRefresh } from "./components/PullToRefresh";
import { ServiceWorker } from "./components/ServiceWorker";
import { t } from "@content/strings";
import { meta as seoMeta } from "./lib/seo";

export const links: Route.LinksFunction = () => [
  { rel: "preload", href: displayFont, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  // The hero's second line is italic, so both faces are needed on first view.
  { rel: "preload", href: displayItalic, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
  { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
  { rel: "manifest", href: "/manifest.webmanifest" },
];

/** iOS launch screens for common iPhone sizes (portrait). */
const startup = [
  [430, 932, 3],
  [393, 852, 3],
  [390, 844, 3],
  [428, 926, 3],
  [375, 812, 3],
  [414, 896, 2],
  [375, 667, 2],
  [402, 874, 3],
  [440, 956, 3],
] as const;

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#0b0908" />
        <meta name="color-scheme" content="light" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Hinglaj Bags" />
        {startup.map(([w, h, r]) => (
          <link
            key={`${w}x${h}`}
            rel="apple-touch-startup-image"
            href={`/splash/iphone-${w * r}x${h * r}.png`}
            media={`(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`}
          />
        ))}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <style dangerouslySetInnerHTML={{ __html: splashCss }} />
        <Meta />
        <Links />
      </head>
      <body>
        <div
          id="sp"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: splashHtml }}
          suppressHydrationWarning
        />
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <MotionProvider>
      <a
        href="#main"
        className="fixed top-2 left-2 z-[95] -translate-y-24 rounded-full bg-brass px-4 py-3 font-semibold text-ink focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <StitchProgress />
      <Header />
      {/* Keyed by page and update="none": only navigations (exit + enter) animate.
          In-page updates (lazy sections mounting, filters) never start a
          page-wide view transition. */}
      <ViewTransition key={pathname} update="none">
        <Outlet />
      </ViewTransition>
      <Footer />
      <BottomBar />
      <PullToRefresh />
      <ServiceWorker />
    </MotionProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <MotionProvider>
      <Header />
      <NotFoundBody
        title={notFound ? t.notFound.title : "Something came unstitched"}
        body={notFound ? t.notFound.body : "Please try again in a moment."}
      />
      <Footer />
    </MotionProvider>
  );
}

export function NotFoundBody({ title, body }: { title: string; body: string }) {
  return (
    <main id="main" className="tex-canvas min-h-[80svh] pt-32 pb-20">
      <div className="wrap">
        <p className="outline-num text-[9rem] text-ink/70">404</p>
        <h1 className="mt-4 text-5xl">{title}</h1>
        <p className="mt-4 max-w-md text-lg text-muted">{body}</p>
        <Link to="/" className="btn btn-primary mt-8">
          {t.notFound.home}
        </Link>
      </div>
    </main>
  );
}

export const meta: Route.MetaFunction = () =>
  seoMeta({
    title: "Hinglaj Bags",
    description: "Bag wholesaler in Durgad Bail, Hubballi.",
    path: "/",
  });
