// client/src/mocks/cart.ts
// A bag with one line in every state, for /styleguide. Shaped like the Cart API.
import type { Cart, CartLine } from '@/types/cart';
import { mockProducts } from './products';

const line = (index: number, extra: Partial<CartLine>): CartLine => {
  const p = mockProducts[index];
  const quantity = extra.quantity ?? 1;
  return {
    productId: p._id,
    sku: `${p.slug}-${index}`.toUpperCase(),
    title: p.title,
    slug: p.slug,
    image: p.images[0] ?? null,
    category: p.category.name,
    size: 'M',
    color: p.colors[0]?.name ?? '',
    colorHex: p.colors[0]?.hex ?? null,
    unitPrice: p.finalPrice,
    price: p.price,
    quantity,
    requestedQuantity: quantity,
    stock: 8,
    maxQuantity: 8,
    lineTotal: p.finalPrice * quantity,
    status: 'ok',
    ...extra,
  };
};

const items: CartLine[] = [
  line(0, { quantity: 2, lineTotal: mockProducts[0].finalPrice * 2 }),
  line(3, {}),
  line(5, { stock: 2, maxQuantity: 2, quantity: 2, requestedQuantity: 4, status: 'reduced' }),
  line(7, { stock: 0, maxQuantity: 0, status: 'out_of_stock', lineTotal: 0 }),
];

export const mockCart: Cart = {
  items: items.map((l) =>
    l.status === 'reduced' ? { ...l, lineTotal: l.unitPrice * l.quantity } : l,
  ),
  itemCount: 0,
  subtotal: 0,
  hasIssues: true,
};
const buyable = mockCart.items.filter((l) => l.status === 'ok' || l.status === 'reduced');
mockCart.itemCount = buyable.reduce((s, l) => s + l.quantity, 0);
mockCart.subtotal = buyable.reduce((s, l) => s + l.lineTotal, 0);
