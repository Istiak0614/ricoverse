// client/src/components/orders/OrderStatusBadge.tsx
import { Badge } from '@/components/ui/Badge';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from '@/lib/orderStatus';
import type { OrderStatus } from '@/types/order';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={ORDER_STATUS_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;
}
