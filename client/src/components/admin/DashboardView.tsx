// client/src/components/admin/DashboardView.tsx
import {
  AlertTriangle,
  ClipboardList,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/formatPrice';
import { toneFromId } from '@/lib/product';
import type { AdminStats } from '@/types/admin';
import { SalesChart } from './SalesChart';
import { StatCard } from './StatCard';

const RANGES = [7, 30, 90] as const;

interface DashboardViewProps {
  stats?: AdminStats;
  isLoading?: boolean;
  days: number;
  onDaysChange: (days: number) => void;
}

const panel = 'border border-line bg-paper p-6';
const heading = 'mb-4 font-mono text-eyebrow tracking-[0.14em] uppercase';

export function DashboardView({ stats, isLoading, days, onDaysChange }: DashboardViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl">Dashboard</h1>
        <div role="group" aria-label="Period" className="flex border border-line bg-paper">
          {RANGES.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={days === d}
              onClick={() => onDaysChange(d)}
              className={cn(
                'px-4 py-2 font-mono text-xs',
                days === d ? 'bg-ink text-paper' : 'hover:bg-sand/50',
              )}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>

      {stats && stats.refundsNeeded > 0 && (
        <Alert tone="warning">
          <span>
            {stats.refundsNeeded} online{' '}
            {stats.refundsNeeded === 1 ? 'payment needs' : 'payments need'} a refund.{' '}
            <Link to="/admin/orders?refunds=1" className="font-medium underline underline-offset-4">
              See refunds to do
            </Link>
          </span>
        </Alert>
      )}

      {isLoading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <li>
              <StatCard
                label="Revenue"
                value={formatPrice(stats.revenue)}
                icon={TrendingUp}
                hint={`Last ${stats.days} days · cancelled not counted`}
              />
            </li>
            <li>
              <StatCard
                label="Orders"
                value={stats.orders}
                icon={ShoppingBag}
                hint={`Average ${formatPrice(stats.averageOrderValue)}`}
              />
            </li>
            <li>
              <StatCard
                label="To ship"
                value={stats.pipeline.pending + stats.pipeline.processing}
                icon={ClipboardList}
                hint={`${stats.pipeline.pending} new · ${stats.pipeline.processing} being prepared`}
                to="/admin/orders?status=pending"
              />
            </li>
            <li>
              <StatCard
                label="New customers"
                value={stats.newCustomers}
                icon={Users}
                hint={`Last ${stats.days} days`}
                to="/admin/users"
              />
            </li>
          </ul>

          <section aria-labelledby="sales-heading" className={panel}>
            <h2 id="sales-heading" className={heading}>
              Sales per day
            </h2>
            <SalesChart daily={stats.daily} />
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="best-heading" className={panel}>
              <h2 id="best-heading" className={heading}>
                Best sellers
              </h2>
              {stats.bestSellers.length === 0 ? (
                <p className="text-sm text-ink-soft">No sales in this period yet.</p>
              ) : (
                <ol className="space-y-3">
                  {stats.bestSellers.map((b, i) => (
                    <li key={b.productId} className="flex items-center gap-3 text-sm">
                      <span className="w-5 font-mono text-muted">{i + 1}</span>
                      <Link
                        to={`/admin/products/${b.productId}`}
                        className="min-w-0 flex-1 truncate hover:text-bronze"
                      >
                        {b.title}
                      </Link>
                      <span className="font-mono text-xs text-muted">{b.quantity} sold</span>
                      <span className="w-20 text-right font-mono">{formatPrice(b.revenue)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section aria-labelledby="low-heading" className={panel}>
              <div className="mb-4 flex items-center justify-between">
                <h2 id="low-heading" className="font-mono text-eyebrow tracking-[0.14em] uppercase">
                  Low stock
                </h2>
                <Link
                  to="/admin/products?lowStock=true"
                  className="text-xs underline underline-offset-4"
                >
                  All low-stock products
                </Link>
              </div>
              {stats.lowStock.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-ink-soft">
                  <Package className="size-4" aria-hidden="true" /> Everything is well stocked.
                </p>
              ) : (
                <ul className="space-y-3">
                  {stats.lowStock.map((l) => (
                    <li key={`${l.productId}:${l.sku}`} className="flex items-center gap-3 text-sm">
                      <div className="aspect-[3/4] w-8 shrink-0 bg-sand">
                        <ProductImage
                          src={l.image ?? undefined}
                          alt=""
                          tone={toneFromId(l.productId)}
                          kind="shirt"
                        />
                      </div>
                      <Link
                        to={`/admin/products/${l.productId}`}
                        className="min-w-0 flex-1 truncate hover:text-bronze"
                      >
                        {l.title}
                        <span className="text-muted">
                          {' '}
                          · {l.color} / {l.size}
                        </span>
                      </Link>
                      <span
                        className={cn(
                          'flex items-center gap-1 font-mono text-xs',
                          l.stock === 0 ? 'text-error' : 'text-bronze-dark',
                        )}
                      >
                        {l.stock === 0 && <AlertTriangle className="size-3.5" aria-hidden="true" />}
                        {l.stock === 0 ? 'Sold out' : `${l.stock} left`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
