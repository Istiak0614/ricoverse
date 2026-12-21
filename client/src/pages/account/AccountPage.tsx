// client/src/pages/account/AccountPage.tsx
// /account — overview: edit profile, latest order, quick links (WEB-9).
import { Link } from 'react-router';
import { getErrorCode, getErrorMessage } from '@/api/axios';
import { ProfileForm } from '@/components/account/ProfileForm';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { useUpdateProfile } from '@/hooks/useAccount';
import { useMyOrders } from '@/hooks/useOrders';
import { formatDate } from '@/lib/formatDate';
import { formatPrice } from '@/lib/formatPrice';
import { selectUser, useAuthStore } from '@/store/authStore';

const FIELD_FOR_CODE = {
  EMAIL_TAKEN: 'email',
  PHONE_TAKEN: 'phone',
  WRONG_PASSWORD: 'currentPassword',
  PASSWORD_REQUIRED: 'currentPassword',
} as const;

const memberSince = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  });

export function AccountPage() {
  const user = useAuthStore(selectUser);
  const update = useUpdateProfile();
  const orders = useMyOrders(1);
  if (!user) return null;

  const code = getErrorCode(update.error) as keyof typeof FIELD_FOR_CODE | undefined;
  const field = code ? FIELD_FOR_CODE[code] : undefined;
  const latest = orders.data?.orders[0];

  return (
    <div className="space-y-6">
      <section aria-labelledby="profile-heading" className="bg-paper p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="profile-heading" className="text-2xl">
            Profile
          </h2>
          <p className="text-xs text-muted">Member since {memberSince(user.createdAt)}</p>
        </div>
        <ProfileForm
          user={user}
          onSubmit={(changes) => update.mutate(changes)}
          isSubmitting={update.isPending}
          serverError={update.error && !field ? getErrorMessage(update.error) : null}
          fieldErrors={field ? { [field]: getErrorMessage(update.error) } : undefined}
        />
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="latest-order" className="bg-paper p-6">
          <h2 id="latest-order" className="mb-4 font-mono text-eyebrow tracking-[0.14em] uppercase">
            Latest order
          </h2>
          {latest ? (
            <div className="flex items-center justify-between gap-4">
              <div>
                <Link
                  to={`/account/orders/${latest.orderNumber}`}
                  className="font-mono text-sm hover:text-bronze"
                >
                  {latest.orderNumber}
                </Link>
                <p className="text-xs text-muted">
                  {formatDate(latest.createdAt)} · {formatPrice(latest.total)}
                </p>
              </div>
              <OrderStatusBadge status={latest.orderStatus} />
            </div>
          ) : (
            <p className="text-sm text-ink-soft">
              No orders yet.{' '}
              <Link to="/shop" className="text-ink underline underline-offset-4">
                Start shopping
              </Link>
            </p>
          )}
        </section>
        <section aria-labelledby="security" className="bg-paper p-6">
          <h2 id="security" className="mb-4 font-mono text-eyebrow tracking-[0.14em] uppercase">
            Sign-in &amp; security
          </h2>
          <p className="text-sm text-ink-soft">
            Change your password at any time — other devices get signed out.
          </p>
          <Link
            to="/account/password"
            className="mt-3 inline-block text-sm underline underline-offset-4 hover:text-bronze"
          >
            Change password
          </Link>
        </section>
      </div>
    </div>
  );
}
