// client/src/pages/account/AccountPage.tsx
// Account overview (inside AccountLayout, which shows the greeting and menu).
// Editing the profile comes in WEB-9. This route is wrapped in <RequireAuth />.
import { formatPhone } from '@/lib/user';
import { selectUser, useAuthStore } from '@/store/authStore';
import type { User } from '@/types/user';

const memberSince = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

export function AccountView({ user }: { user: User }) {
  const rows = [
    { label: 'Name', value: user.name || 'Not added yet' },
    { label: 'Email', value: user.email || '—' },
    { label: 'Phone', value: user.phone ? formatPhone(user.phone) : '—' },
    { label: 'Member since', value: memberSince(user.createdAt) },
  ];

  return (
    <section aria-labelledby="profile-heading">
      <h2 id="profile-heading" className="text-2xl">
        Profile
      </h2>
      <dl className="mt-4 divide-y divide-line border border-line bg-paper">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-1 px-6 py-4 sm:grid-cols-[180px_1fr]">
            <dt className="font-mono text-eyebrow text-muted uppercase">{row.label}</dt>
            <dd className="text-sm">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AccountPage() {
  const user = useAuthStore(selectUser);
  if (!user) return null;
  return <AccountView user={user} />;
}
