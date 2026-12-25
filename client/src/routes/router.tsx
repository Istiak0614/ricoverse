// client/src/routes/router.tsx
// All app routes. Pages other than Home are lazy-loaded.
// Guards (routes/guards.tsx) are layout routes: everything inside them is protected.
// Give every route a `handle: { title }` — it becomes the browser tab title (see RootRoute).
//
//   RootRoute (scroll, titles, announcements)
//   ├ MainLayout ─ public shop pages
//   │            └ RequireAuth ─ /checkout, /checkout/payment/:orderNumber, /checkout/success/:orderNumber
//   │                          └ AccountLayout ─ /account/* (orders, orders/:orderNumber…)
//   ├ RequireAuth(admin) ─ AdminLayout ─ /admin/*      (own layout, no shop header)
//   └ GuestOnly ─ AuthLayout ─ /login, /register
import { createBrowserRouter } from 'react-router';
import { AccountLayout } from '@/layouts/AccountLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { ErrorPage } from '@/pages/ErrorPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { GuestOnly, RequireAuth, SessionLoader } from '@/routes/guards';
import { RootRoute, type RouteHandle } from '@/routes/RootRoute';

const title = (value: string): RouteHandle => ({ title: value });

/** Placeholder route for a page whose module isn't built yet */
export const router = createBrowserRouter([
  {
    element: <RootRoute />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <SessionLoader />,
    children: [
      {
        path: '/',
        element: <MainLayout />,
        errorElement: <ErrorPage />,
        children: [
          // Public
          { index: true, element: <HomePage /> },
          {
            path: 'styleguide',
            handle: title('Style guide'),
            lazy: async () => ({
              Component: (await import('@/pages/StyleGuidePage')).StyleGuidePage,
            }),
          },
          {
            path: '403',
            handle: title('Access denied'),
            lazy: async () => ({
              Component: (await import('@/pages/ForbiddenPage')).ForbiddenPage,
            }),
          },
          {
            path: 'shop',
            handle: { title: 'Shop', dynamicTitle: true } satisfies RouteHandle,
            lazy: async () => ({ Component: (await import('@/pages/ShopPage')).ShopPage }),
          },
          {
            path: 'cart',
            handle: { title: 'Your bag', noindex: true } satisfies RouteHandle,
            lazy: async () => ({ Component: (await import('@/pages/CartPage')).CartPage }),
          },
          {
            path: 'help',
            handle: { title: 'Help & delivery', dynamicTitle: true } satisfies RouteHandle,
            lazy: async () => ({ Component: (await import('@/pages/InfoPages')).HelpPage }),
          },
          {
            path: 'about',
            handle: { title: 'Our story', dynamicTitle: true } satisfies RouteHandle,
            lazy: async () => ({ Component: (await import('@/pages/InfoPages')).AboutPage }),
          },
          {
            path: 'privacy',
            handle: { title: 'Privacy policy', dynamicTitle: true } satisfies RouteHandle,
            lazy: async () => ({ Component: (await import('@/pages/InfoPages')).PrivacyPage }),
          },
          {
            path: 'terms',
            handle: { title: 'Terms & conditions', dynamicTitle: true } satisfies RouteHandle,
            lazy: async () => ({ Component: (await import('@/pages/InfoPages')).TermsPage }),
          },
          {
            path: 'refund-policy',
            handle: { title: 'Refund policy', dynamicTitle: true } satisfies RouteHandle,
            lazy: async () => ({ Component: (await import('@/pages/InfoPages')).RefundPolicyPage }),
          },
          {
            path: 'track-order',
            handle: { title: 'Track my order', noindex: true } satisfies RouteHandle,
            lazy: async () => ({
              Component: (await import('@/pages/TrackOrderPage')).TrackOrderPage,
            }),
          },
          {
            path: 'product/:slug',
            handle: { title: 'Product', dynamicTitle: true } satisfies RouteHandle,
            lazy: async () => ({ Component: (await import('@/pages/ProductPage')).ProductPage }),
          },

          // Any signed-in user (customer or admin) — never in Google
          {
            element: <RequireAuth />,
            handle: { noindex: true } satisfies RouteHandle,
            children: [
              {
                path: 'checkout',
                handle: title('Checkout'),
                lazy: async () => ({
                  Component: (await import('@/pages/CheckoutPage')).CheckoutPage,
                }),
              },
              {
                path: 'checkout/payment/:orderNumber',
                handle: title('Payment'),
                lazy: async () => ({
                  Component: (await import('@/pages/PaymentResultPage')).PaymentResultPage,
                }),
              },
              {
                path: 'checkout/success/:orderNumber',
                handle: title('Thank you'),
                lazy: async () => ({
                  Component: (await import('@/pages/OrderSuccessPage')).OrderSuccessPage,
                }),
              },
              {
                path: 'account',
                element: <AccountLayout />,
                handle: title('My account'),
                children: [
                  {
                    index: true,
                    lazy: async () => ({
                      Component: (await import('@/pages/account/AccountPage')).AccountPage,
                    }),
                  },
                  {
                    path: 'orders',
                    handle: title('Orders'),
                    lazy: async () => ({
                      Component: (await import('@/pages/account/OrdersPage')).OrdersPage,
                    }),
                  },
                  {
                    path: 'orders/:orderNumber',
                    handle: { title: 'Order', dynamicTitle: true } satisfies RouteHandle,
                    lazy: async () => ({
                      Component: (await import('@/pages/account/OrderDetailPage')).OrderDetailPage,
                    }),
                  },
                  {
                    path: 'wishlist',
                    handle: title('Wishlist'),
                    lazy: async () => ({
                      Component: (await import('@/pages/account/WishlistPage')).WishlistPage,
                    }),
                  },
                  {
                    path: 'addresses',
                    handle: title('Addresses'),
                    lazy: async () => ({
                      Component: (await import('@/pages/account/AddressesPage')).AddressesPage,
                    }),
                  },
                  {
                    path: 'password',
                    handle: title('Change password'),
                    lazy: async () => ({
                      Component: (await import('@/pages/account/PasswordPage')).PasswordPage,
                    }),
                  },
                ],
              },
            ],
          },

          { path: '*', handle: title('Page not found'), element: <NotFoundPage /> },
        ],
      },

      // Admins only — own layout without the shop header/footer
      {
        path: 'admin',
        element: <RequireAuth roles={['admin']} />,
        handle: { title: 'Admin', noindex: true } satisfies RouteHandle,
        children: [
          // Printable invoice / packing slip — full page, no admin menu (CR-3)
          {
            path: 'orders/:orderNumber/invoice',
            handle: title('Invoice'),
            lazy: async () => ({
              Component: (await import('@/pages/admin/AdminInvoicePage')).AdminInvoicePage,
            }),
          },
          {
            element: <AdminLayout />,
            children: [
              {
                index: true,
                handle: title('Admin dashboard'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminDashboardPage')).AdminDashboardPage,
                }),
              },
              {
                path: 'products',
                handle: title('Products'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminProductsPage')).AdminProductsPage,
                }),
              },
              {
                path: 'products/new',
                handle: title('Add product'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminProductEditPage'))
                    .AdminProductEditPage,
                }),
              },
              {
                path: 'products/:id',
                handle: title('Edit product'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminProductEditPage'))
                    .AdminProductEditPage,
                }),
              },
              {
                path: 'orders',
                handle: title('Orders'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminOrdersPage')).AdminOrdersPage,
                }),
              },
              {
                path: 'orders/:orderNumber',
                handle: title('Order'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminOrderDetailPage'))
                    .AdminOrderDetailPage,
                }),
              },
              {
                path: 'categories',
                handle: title('Categories'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminCategoriesPage'))
                    .AdminCategoriesPage,
                }),
              },
              {
                path: 'coupons',
                handle: title('Coupons'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminCouponsPage')).AdminCouponsPage,
                }),
              },
              {
                path: 'users',
                handle: title('Customers'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminUsersPage')).AdminUsersPage,
                }),
              },
              {
                path: 'reviews',
                handle: title('Reviews'),
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminReviewsPage')).AdminReviewsPage,
                }),
              },
            ],
          },
        ],
      },

      // Signed-out users only (signed-in users are sent home)
      {
        element: <GuestOnly />,
        handle: { noindex: true } satisfies RouteHandle,
        children: [
          {
            element: <AuthLayout />,
            children: [
              {
                path: 'login',
                handle: title('Sign in'),
                lazy: async () => ({
                  Component: (await import('@/pages/auth/LoginPage')).LoginPage,
                }),
              },
              {
                path: 'register',
                handle: title('Create account'),
                lazy: async () => ({
                  Component: (await import('@/pages/auth/RegisterPage')).RegisterPage,
                }),
              },
            ],
          },
        ],
      },
    ],
  },
]);
