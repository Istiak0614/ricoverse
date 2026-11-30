// client/src/pages/admin/AdminDashboardPage.tsx
// Layout preview of the dashboard. Real numbers and charts arrive in WEB-12 (analytics API).
import { ClipboardList, Package, TrendingUp, Users } from 'lucide-react';

const stats = [
  { label: 'Revenue today', value: '—', icon: TrendingUp },
  { label: 'Orders to ship', value: '—', icon: ClipboardList },
  { label: 'New customers', value: '—', icon: Users },
  { label: 'Low-stock items', value: '—', icon: Package },
];

export function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <li key={label} className="border border-line bg-paper p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">{label}</p>
              <Icon className="size-4 text-muted" aria-hidden="true" />
            </div>
            <p className="mt-3 font-display text-3xl">{value}</p>
          </li>
        ))}
      </ul>

      <section className="border border-line bg-paper p-6">
        <h2 className="text-2xl">Welcome to the back office</h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          Only admins can see this area. Products, orders, categories, coupons, users and live
          analytics are added module by module (WEB-4, WEB-7, WEB-11, WEB-12).
        </p>
      </section>
    </div>
  );
}
