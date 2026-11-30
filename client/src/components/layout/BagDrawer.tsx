// client/src/components/layout/BagDrawer.tsx
// The shopping bag slide-in. Empty for now: the cart items, totals and
// checkout button are added in WEB-6 (Cart & Wishlist).
import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function BagDrawer({ open, onClose }: BagDrawerProps) {
  return (
    <Drawer open={open} onClose={onClose} title="Your bag" side="right">
      <EmptyState
        icon={<ShoppingBag />}
        title="Your bag is empty"
        description="Pieces you add will wait here for you."
        action={
          <Link
            to="/shop?sort=newest"
            onClick={onClose}
            className="inline-flex h-11 items-center bg-ink px-6 font-mono text-sm tracking-[0.12em] text-paper uppercase hover:bg-bronze-dark"
          >
            Shop new arrivals
          </Link>
        }
      />
    </Drawer>
  );
}
