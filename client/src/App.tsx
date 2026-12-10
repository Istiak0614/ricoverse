// client/src/App.tsx
// App-wide providers live here (Integration owns this file).
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
// The react-router/dom version supports flushSync navigation (used by sign-out)
import { RouterProvider } from 'react-router/dom';
import { Toaster } from 'sonner';
import { ApiStatusBadge } from '@/components/dev/ApiStatusBadge';
import { useAuthBootstrap } from '@/hooks/useAuth';
import { useCartSync } from '@/hooks/useCart';
import { queryClient } from '@/lib/queryClient';
import { router } from '@/routes/router';

export default function App() {
  useAuthBootstrap(); // restore the session from the refresh cookie on page load
  useCartSync(); // move the guest bag into the account after sign-in

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast: 'rounded-none! border-line! bg-paper! font-sans! shadow-card!',
            title: 'text-ink!',
            // sonner's default grey description is too faint (WCAG contrast)
            description: 'text-ink-soft!',
          },
        }}
      />
      {import.meta.env.DEV && (
        <>
          <ApiStatusBadge />
          <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
        </>
      )}
    </QueryClientProvider>
  );
}
