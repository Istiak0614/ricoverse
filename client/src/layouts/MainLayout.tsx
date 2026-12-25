// client/src/layouts/MainLayout.tsx
// Page shell for the customer site: sticky header, page, footer.
import { Outlet, useMatch } from 'react-router';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { WishlistProvider } from '@/components/wishlist/WishlistProvider';

export function MainLayout() {
  // Product pages show their own WhatsApp button that names the product (CR-3)
  const onProductPage = useMatch('/product/:slug');
  return (
    // WishlistProvider: hearts on every product card and the product page
    <WishlistProvider>
      <div className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <Footer />
        {!onProductPage && <WhatsAppButton />}
      </div>
    </WishlistProvider>
  );
}
