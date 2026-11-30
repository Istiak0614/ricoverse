// client/src/pages/ErrorPage.tsx
// Shown by React Router when a page crashes while rendering or loading.
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function ErrorPage() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error';

  return (
    <section className="flex min-h-dvh flex-col items-center justify-center bg-cream px-4 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-3 text-4xl">We dropped a stitch.</h1>
      <p className="mt-4 max-w-md font-mono text-sm text-muted">{message}</p>
      <Link to="/" className="mt-8 text-bronze underline underline-offset-4">
        Back to home
      </Link>
    </section>
  );
}
