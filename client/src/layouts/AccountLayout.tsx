// client/src/layouts/AccountLayout.tsx
// "My account" area: side menu on desktop, scrollable tabs on mobile. Lives inside MainLayout.
import { NavLink, Outlet } from 'react-router';
import { cn } from '@/lib/cn';
import { accountNav } from '@/lib/navigation';
import { getFirstName } from '@/lib/user';
import { selectUser, useAuthStore } from '@/store/authStore';

export function AccountLayout() {
  const user = useAuthStore(selectUser);

  return (
    <div className="bg-cream">
      <div className="container-site py-10 lg:py-16">
        <header className="mb-8 lg:mb-12">
          <p className="eyebrow">My account</p>
          <h1 className="mt-2 text-4xl">Hello, {(user && getFirstName(user)) ?? 'there'}.</h1>
        </header>

        {/* grid-cols-1 (= minmax(0, 1fr)) lets the tab row scroll on phones instead of widening the page */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[13rem_1fr] lg:gap-12">
          <nav aria-label="Account" className="min-w-0">
            <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
              {accountNav.map((item) => (
                <li key={item.href} className="shrink-0">
                  <NavLink
                    to={item.href}
                    end={item.href === '/account'}
                    className={({ isActive }) =>
                      cn(
                        'block border-b-2 px-3 py-2 text-sm transition-colors lg:border-b-0 lg:border-l-2',
                        isActive
                          ? 'border-ink font-medium text-ink'
                          : 'border-transparent text-ink-soft hover:text-ink',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
