// client/src/layouts/AdminLayout.tsx
// Back-office shell: dark sidebar on desktop, drawer on mobile. Separate from the shop layout.
import {
  MessageSquareText,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Package,
  Store,
  Tags,
  TicketPercent,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { HeaderAccount } from '@/components/auth/HeaderAccount';
import { Logo } from '@/components/Logo';
import { Drawer } from '@/components/ui/Drawer';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/cn';
import { adminNav } from '@/lib/navigation';

const icons = {
  dashboard: LayoutDashboard,
  products: Package,
  orders: ClipboardList,
  categories: Tags,
  coupons: TicketPercent,
  users: Users,
  reviews: MessageSquareText,
} as const;

function AdminNavList({ onNavigate, dark }: { onNavigate?: () => void; dark?: boolean }) {
  return (
    <ul className="space-y-1">
      {adminNav.map((item) => {
        const Icon = icons[item.icon];
        return (
          <li key={item.href}>
            <NavLink
              to={item.href}
              end={item.href === '/admin'}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 text-sm transition-colors',
                  dark
                    ? isActive
                      ? 'bg-paper/10 text-paper'
                      : 'text-paper/65 hover:bg-paper/5 hover:text-paper'
                    : isActive
                      ? 'bg-cream font-medium text-ink'
                      : 'text-ink-soft hover:bg-cream',
                )
              }
            >
              <Icon className="size-4 stroke-[1.5]" aria-hidden="true" />
              {item.label}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

export function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const current = adminNav.find((item) =>
    item.href === '/admin'
      ? location.pathname === '/admin'
      : location.pathname.startsWith(item.href),
  );

  return (
    <div className="min-h-dvh bg-cream lg:grid lg:grid-cols-[15rem_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-ink px-4 py-6 lg:flex">
        <Logo to="/admin" tone="light" className="px-3" />
        <p className="mt-1 px-3 font-mono text-[0.625rem] tracking-[0.14em] text-paper/50 uppercase">
          Admin
        </p>
        <nav aria-label="Admin" className="mt-8 flex-1">
          <AdminNavList dark />
        </nav>
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2.5 text-sm text-paper/65 hover:text-paper"
        >
          <Store className="size-4 stroke-[1.5]" aria-hidden="true" />
          View store
        </Link>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-paper px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <IconButton
              label="Open admin menu"
              onClick={() => setMenuOpen(true)}
              className="-ml-2 lg:hidden"
            >
              <Menu />
            </IconButton>
            <p className="font-display text-xl">{current?.label ?? 'Admin'}</p>
          </div>
          <HeaderAccount />
        </header>

        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Sidebar (mobile) */}
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} title="Admin menu" side="left">
        <nav aria-label="Admin mobile" className="p-4">
          <AdminNavList onNavigate={() => setMenuOpen(false)} />
          <Link to="/" className="mt-6 flex items-center gap-3 px-3 py-2.5 text-sm text-ink-soft">
            <Store className="size-4 stroke-[1.5]" aria-hidden="true" />
            View store
          </Link>
        </nav>
      </Drawer>
    </div>
  );
}
