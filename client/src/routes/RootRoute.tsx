// client/src/routes/RootRoute.tsx
// Wraps every page. Handles three things a single-page app doesn't do by itself:
// 1. Scroll: new pages start at the top; Back/Forward restores the previous position.
// 2. Title: each route can set `handle: { title: 'Sign in' }` → tab shows "Sign in — RICOVERSE".
//    Pages whose title depends on data (a product name) set `dynamicTitle: true` and render
//    their own <title>; RootRoute then leaves the title to them.
// 3. Announce: screen readers hear the new page title after each navigation.
// 4. Search engines (CR-3): a default description, and `noindex` for private pages.
import { Outlet, ScrollRestoration, useMatches } from 'react-router';
import { PageMeta } from '@/components/PageMeta';

const SITE = 'RICOVERSE';
const DEFAULT_TITLE = `${SITE} — Considered Clothing`;

export interface RouteHandle {
  title?: string;
  /** The page renders its own <title> (e.g. the product name) — and its own <PageMeta> */
  dynamicTitle?: boolean;
  /** Keep out of Google: account, admin, checkout, sign-in… Any matching route counts (CR-3) */
  noindex?: boolean;
}

function usePageTitle() {
  const matches = useMatches();
  // The deepest route with a title wins (e.g. "Orders" inside the account layout)
  const handle = [...matches]
    .reverse()
    .map((match) => match.handle as RouteHandle | undefined)
    .find((h) => h?.title || h?.dynamicTitle);
  return {
    title: handle?.title ? `${handle.title} — ${SITE}` : DEFAULT_TITLE,
    isDynamic: Boolean(handle?.dynamicTitle),
    noindex: matches.some((m) => (m.handle as RouteHandle | undefined)?.noindex),
  };
}

export function RootRoute() {
  const { title, isDynamic, noindex } = usePageTitle();

  return (
    <>
      {/* React 19 moves <title> into <head> automatically */}
      {!isDynamic && <title>{title}</title>}
      {!isDynamic && <PageMeta noindex={noindex} />}
      {/* Pages with their own meta (an account order) still stay out of Google */}
      {isDynamic && noindex && <meta name="robots" content="noindex, nofollow" />}
      <ScrollRestoration />
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {title}
      </p>
      <Outlet />
    </>
  );
}
