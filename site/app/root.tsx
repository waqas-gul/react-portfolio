import archivoUrl from "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url";
import { useEffect, useRef } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useMatches,
} from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import "./styles/site.css";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { MOTION_BOOT, MotionProvider } from "./lib/motion";
import { observeReveals } from "./lib/reveal";
import { canonicalUrl, INDEXABLE } from "./lib/site";
import { THEME_BOOT, THEME_COLOR, ThemeProvider } from "./lib/theme";

export const links: Route.LinksFunction = () => [
  { rel: "preload", href: archivoUrl, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

// Netlify adds a line break and an HTML comment to the <head> of production pages. React hydrates the
// whole document and would count both as a mismatch, so comments and blank text are removed from
// <head> before hydration (React puts neither there itself). Runs inline, as the head is parsed,
// ahead of the deferred module scripts.
const HEAD_CLEAN =
  "for(var n=document.head.firstChild,x;n;n=x){x=n.nextSibling;if(n.nodeType===8||n.nodeType===3&&!n.data.trim())n.remove()};";

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  // Every address the site knows has its own route; the catch-all is the 404 page.
  const page = useMatches().at(-1)?.id !== "routes/not-found";
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {/* Indexing and the canonical address live here, not in a route `meta` export, because
            React Router uses only the deepest route's meta. Only the production build is indexed,
            and never its 404 page (app/lib/site.ts). */}
        {!(INDEXABLE && page) && <meta name="robots" content="noindex, nofollow" />}
        {page && <link rel="canonical" href={canonicalUrl(pathname)} />}
        {/* THEME_BOOT sets this to the visitor's theme; it must come before the script. */}
        <meta name="theme-color" content={THEME_COLOR.dark} />
        <script dangerouslySetInnerHTML={{ __html: HEAD_CLEAN + MOTION_BOOT + THEME_BOOT }} />
        <Meta />
        <Links />
      </head>
      <body className="grain">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** Moves focus to the new page's heading after client-side navigation, and re-arms reveals. */
function useRouteAnnouncer() {
  const location = useLocation();
  const first = useRef(true);
  useEffect(() => {
    const cleanup = observeReveals();
    if (first.current) {
      first.current = false;
      return cleanup;
    }
    if (!location.hash) {
      const h1 = document.querySelector<HTMLElement>("main h1");
      if (h1) {
        h1.setAttribute("tabindex", "-1");
        h1.focus({ preventScroll: true });
      }
    }
    return cleanup;
  }, [location.pathname, location.hash]);
}

export default function App() {
  useRouteAnnouncer();
  return (
    <MotionProvider>
      <ThemeProvider>
        <Header />
        <main id="main">
          <Outlet />
        </main>
        <Footer />
      </ThemeProvider>
    </MotionProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Something went wrong";
  let detail = "The page could not be shown.";
  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Page not found" : `Error ${error.status}`;
    detail = error.statusText || detail;
  }
  return (
    <main id="main" className="wrap band">
      <h1 className="t-title">{title}</h1>
      <p className="t-body" style={{ marginTop: 16 }}>
        {detail}
      </p>
    </main>
  );
}
