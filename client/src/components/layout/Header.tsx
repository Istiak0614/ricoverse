// client/src/components/layout/Header.tsx
// Sticky site header.
// Desktop (xl+): logo · mega menu (centred) · search, wishlist, bag, account
// Smaller:       menu, logo · search, wishlist, bag
import { Heart, Menu, Search, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { HeaderAccount } from '@/components/auth/HeaderAccount';
import { Logo } from '@/components/Logo';
import { IconButton } from '@/components/ui/IconButton';
import { useCart } from '@/hooks/useCart';
import { useSearchSuggestions } from '@/hooks/useProducts';
import { useWishlistIds } from '@/hooks/useWishlist';
import { cn } from '@/lib/cn';
import { useUiStore } from '@/store/uiStore';
import { BagDrawer } from './BagDrawer';
import { MegaMenu } from './MegaMenu';
import { MobileNav } from './MobileNav';
import { SearchDialog } from './SearchDialog';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // In a store so "Add to bag" on the product page can open the drawer too
  const bagOpen = useUiStore((s) => s.bagOpen);
  const openBag = useUiStore((s) => s.openBag);
  const closeBag = useUiStore((s) => s.closeBag);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  // Live suggestions from the API (debounced inside the hook)
  const suggestions = useSearchSuggestions(searchQuery);
  const bag = useCart();
  const bagCount = bag.cart?.itemCount ?? 0;
  const wishlistCount = useWishlistIds().length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-paper/95 backdrop-blur transition-shadow',
        scrolled ? 'border-line shadow-[0_1px_12px_rgb(18_17_16/0.06)]' : 'border-line/70',
      )}
    >
      <div className="container-site flex h-[var(--header-height)] items-center gap-6 xl:grid xl:grid-cols-[auto_1fr_auto]">
        {/* Left: logo (with the menu button before it on smaller screens) */}
        <div className="flex items-center gap-1">
          <IconButton
            label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="-ml-2 xl:hidden"
          >
            <Menu />
          </IconButton>
          <Logo />
        </div>

        {/* Centre: main navigation (desktop) */}
        <div className="hidden justify-center xl:flex">
          <MegaMenu />
        </div>

        {/* Right */}
        <div className="ml-auto flex items-center justify-end gap-1 sm:gap-2">
          <IconButton label="Search" onClick={() => setSearchOpen(true)} className="xl:hidden">
            <Search />
          </IconButton>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="mr-2 hidden h-9 w-48 items-center gap-2 rounded-pill border border-line px-4 text-sm text-muted transition-colors hover:border-taupe xl:flex"
          >
            <Search className="size-4" aria-hidden="true" />
            Search
          </button>

          <Link
            to="/account/wishlist"
            aria-label={wishlistCount ? `Wishlist (${wishlistCount})` : 'Wishlist'}
            title="Wishlist"
            className="relative hidden size-10 place-items-center transition-colors hover:bg-sand/50 sm:grid"
          >
            <Heart className="size-5 stroke-[1.5]" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-pill bg-ink px-1 font-mono text-[0.625rem] leading-none text-paper"
              >
                {wishlistCount}
              </span>
            )}
          </Link>

          <IconButton label="Open bag" count={bagCount} onClick={openBag}>
            <ShoppingBag />
          </IconButton>

          <div className="ml-2 hidden border-l border-line pl-4 lg:block">
            <HeaderAccount />
          </div>
        </div>
      </div>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        suggestions={suggestions.data}
        isLoadingSuggestions={suggestions.isLoading}
      />
      <BagDrawer
        open={bagOpen}
        onClose={closeBag}
        cart={bag.cart}
        isLoading={bag.isLoading}
        isUpdating={bag.isUpdating}
        onQuantityChange={bag.setQuantity}
        onRemove={bag.removeLine}
      />
    </header>
  );
}
