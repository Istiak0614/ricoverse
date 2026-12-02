// client/src/routes/RootRoute.tsx
// Wraps every page. Handles three things a single-page app doesn't do by itself:
// 1. Scroll: new pages start at the top; Back/Forward restores the previous position.
// 2. Title: each route can set `handle: { title: 'Sign in' }` → tab shows "Sign in — RICOVERSE".
//    Pages whose title depends on data (a product name) set `dynamicTitle: true` and render
//    their own <title>; RootRoute then leaves the title to them.
// 3. Announce: screen readers hear the new page title after each navigation.
import { Outlet, ScrollRestoration, useMatches } from 'react-router';

const SITE = 'RICOVERSE';
const DEFAULT_TITLE = `${SITE} — Considered Clothing`;

export interface RouteHandle {
  title?: string;
  /** The page renders its own <title> (e.g. the product name) */
  dynamicTitle?: boolean;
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
  };
}

export function RootRoute() {
  const { title, isDynamic } = usePageTitle();

  return (
    <>
      {/* React 19 moves <title> into <head> automatically */}
      {!isDynamic && <title>{title}</title>}
      <ScrollRestoration />
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {title}
      </p>
      <Outlet />
    </>
  );
}
