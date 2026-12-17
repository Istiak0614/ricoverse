// client/src/components/orders/OrderItemsList.tsx
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { formatPrice } from '@/lib/formatPrice';
import { kindFromCategory, toneFromId } from '@/lib/product';
import type { OrderItem } from '@/types/order';

export function OrderItemsList({ items }: { items: OrderItem[] }) {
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
          </div>
          <p className="font-mono text-sm">{formatPrice(item.lineTotal)}</p>
        </li>
      ))}
    </ul>
  );
}
