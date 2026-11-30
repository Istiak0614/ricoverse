// client/src/routes/router.tsx
// All app routes. Pages other than Home are lazy-loaded.
// Guards (routes/guards.tsx) are layout routes: everything inside them is protected.
//
//   MainLayout  ─ public shop pages
//               └ RequireAuth ─ AccountLayout ─ /account/*
//   RequireAuth(admin) ─ AdminLayout ─ /admin/*      (own layout, no shop header)
//   GuestOnly ─ AuthLayout ─ /login, /register
import { createBrowserRouter } from 'react-router';
import { ComingSoon } from '@/components/ComingSoon';
import { AccountLayout } from '@/layouts/AccountLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { ErrorPage } from '@/pages/ErrorPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { GuestOnly, RequireAuth, SessionLoader } from '@/routes/guards';

/** Placeholder route for a page whose module isn't built yet */
const comingSoon = (path: string, title: string, module: string) => ({
  path,
  element: <ComingSoon title={title} module={module} />,
});

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <SessionLoader />,
    children: [
      // Public
      { index: true, element: <HomePage /> },
      {
        path: 'styleguide',
        lazy: async () => ({ Component: (await import('@/pages/StyleGuidePage')).StyleGuidePage }),
      },
      {
        path: '403',
        lazy: async () => ({ Component: (await import('@/pages/ForbiddenPage')).ForbiddenPage }),
      },
      {
        path: 'shop',
        element: (
          <div className="container-site py-16">
            <ComingSoon title="Shop" module="WEB-4 (Product Catalog)" />
          </div>
        ),
      },

      // Any signed-in user (customer or admin)
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'account',
            element: <AccountLayout />,
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await import('@/pages/account/AccountPage')).AccountPage,
                }),
              },
              comingSoon('orders', 'Orders', 'WEB-7 (Checkout & Orders)'),
              comingSoon('wishlist', 'Wishlist', 'WEB-6 (Cart & Wishlist)'),
              comingSoon('addresses', 'Addresses', 'WEB-9 (Customer Account)'),
              comingSoon('password', 'Change password', 'WEB-3 part 2 (Sprint 2)'),
            ],
          },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },

  // Admins only — own layout without the shop header/footer
  {
    path: '/admin',
    element: <RequireAuth roles={['admin']} />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <SessionLoader />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('@/pages/admin/AdminDashboardPage')).AdminDashboardPage,
            }),
          },
          comingSoon('products', 'Products', 'WEB-12 (Admin Dashboard)'),
          comingSoon('orders', 'Orders', 'WEB-12 (Admin Dashboard)'),
          comingSoon('categories', 'Categories', 'WEB-12 (Admin Dashboard)'),
          comingSoon('coupons', 'Coupons', 'WEB-11 (Coupons & Discounts)'),
          comingSoon('users', 'Users', 'WEB-12 (Admin Dashboard)'),
        ],
      },
    ],
  },

  // Signed-out users only (signed-in users are sent home)
  {
    element: <GuestOnly />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <SessionLoader />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: 'login',
            lazy: async () => ({ Component: (await import('@/pages/auth/LoginPage')).LoginPage }),
          },
          {
            path: 'register',
            lazy: async () => ({
              Component: (await import('@/pages/auth/RegisterPage')).RegisterPage,
            }),
          },
        ],
      },
    ],
  },
]);
