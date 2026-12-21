// client/src/components/orders/OrderItemsList.tsx
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { formatPrice } from '@/lib/formatPrice';
import { kindFromCategory, toneFromId } from '@/lib/product';
import type { OrderItem } from '@/types/order';

interface OrderItemsListProps {
  items: OrderItem[];
  /** Delivered orders: show "Write a review" under each piece (WEB-10) */
  reviewable?: boolean;
}

export function OrderItemsList({ items, reviewable }: OrderItemsListProps) {
  return (
    <ul className="divide-y divide-line" aria-label="Items">
      {items.map((item) => (
        <li key={`${item.product}:${item.sku}`} className="flex gap-4 py-4 first:pt-0 last:pb-0">
          <div className="aspect-[3/4] w-16 shrink-0 bg-sand">
            <ProductImage
              src={item.image ?? undefined}
              alt=""
              tone={toneFromId(item.product)}
              kind={kindFromCategory(item.category)}
            />
          </div>
          <div className="min-w-0 flex-1 text-sm">
            <Link to={`/product/${item.slug}`} className="font-display text-base hover:text-bronze">
              {item.title}
            </Link>
            <p className="text-xs text-muted">
              {item.color} · {item.size} · Qty {item.quantity}
            </p>
            {item.quantity > 1 && (
              <p className="font-mono text-xs text-muted">{formatPrice(item.unitPrice)} each</p>
            )}
            {reviewable && (
              <Link
                to={`/product/${item.slug}?review=1#reviews`}
                className="mt-1 inline-block text-xs underline underline-offset-4 hover:text-bronze"
              >
                Write a review<span className="sr-only"> of {item.title}</span>
              </Link>
            )}
          </div>
          <p className="font-mono text-sm">{formatPrice(item.lineTotal)}</p>
        </li>
      ))}
    </ul>
  );
}
