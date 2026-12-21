// client/src/mocks/orders.ts
// Checkout options, saved addresses and orders shaped like the API — for /styleguide.
import { withTotals } from '@/lib/cart';
import type { Address } from '@/types/address';
import type { Cart } from '@/types/cart';
import type { CheckoutOptions, Order } from '@/types/order';
import { mockCart } from './cart';

export const mockCheckoutOptions: CheckoutOptions = {
  shippingMethods: [
    {
      id: 'standard',
      label: 'Standard delivery',
      fee: { inside_dhaka: 70, outside_dhaka: 130 },
      eta: { inside_dhaka: '1–2 days', outside_dhaka: '3–5 days' },
      freeFrom: { inside_dhaka: 3000 },
    },
    {
      id: 'express',
      label: 'Express delivery',
      fee: { inside_dhaka: 150 },
      eta: { inside_dhaka: 'Same or next day' },
    },
  ],
  paymentMethods: [
    {
      id: 'cod',
      label: 'Cash on delivery',
      description: 'Pay in cash when your parcel arrives.',
      enabled: true,
    },
    {
      id: 'sslcommerz',
      label: 'Pay online',
      description: 'bKash, Nagad, Rocket or card, securely through SSLCommerz.',
      enabled: true,
    },
  ],
  paymentTimeoutMinutes: 30,
};

export const mockAddresses: Address[] = [
  {
    _id: 'a1',
    label: 'Home',
    fullName: 'Nadia Rahman',
    phone: '01712345678',
    district: 'Dhaka',
    area: 'Dhanmondi',
    addressLine: 'House 12, Road 5, Flat 3B',
    isDefault: true,
  },
  {
    _id: 'a2',
    label: 'Office',
    fullName: 'Nadia Rahman',
    phone: '01812345678',
    district: 'Chattogram',
    area: 'Agrabad',
    addressLine: 'Level 7, Chamber House',
    isDefault: false,
  },
];

/** The mock bag without its sold-out line, ready for checkout */
export const mockCheckoutCart: Cart = withTotals(mockCart.items.filter((l) => l.status === 'ok'));

const items = mockCheckoutCart.items.map((l) => ({
  product: l.productId,
  sku: l.sku,
  title: l.title,
  slug: l.slug,
  image: l.image,
  category: l.category,
  size: l.size,
  color: l.color,
  unitPrice: l.unitPrice,
  price: l.price,
  quantity: l.quantity,
  lineTotal: l.lineTotal,
}));

const placedAt = '2026-12-08T09:42:00.000Z';
const { label, fullName, phone, district, area, addressLine } = mockAddresses[0];
const shippingAddress = { label, fullName, phone, district, area, addressLine };

export const mockOrder: Order = {
  _id: 'o1',
  orderNumber: 'RV-261208-K7QF',
  items,
  shippingAddress,
  shippingZone: 'inside_dhaka',
  shippingMethod: 'standard',
  subtotal: mockCheckoutCart.subtotal,
  shippingFee: 0,
  discount: 0,
  total: mockCheckoutCart.subtotal,
  paymentMethod: 'cod',
  paymentStatus: 'unpaid',
  orderStatus: 'pending',
  statusHistory: [{ status: 'pending', note: 'Order placed', at: placedAt }],
  note: 'Please call before coming',
  createdAt: placedAt,
  updatedAt: placedAt,
};

export const mockShippedOrder: Order = {
  ...mockOrder,
  _id: 'o2',
  orderNumber: 'RV-261205-M3XD',
  orderStatus: 'shipped',
  statusHistory: [
    { status: 'pending', at: '2026-12-05T06:10:00.000Z' },
    { status: 'processing', at: '2026-12-05T11:30:00.000Z' },
    { status: 'shipped', at: '2026-12-06T04:05:00.000Z' },
  ],
};

export const mockCancelledOrder: Order = {
  ...mockOrder,
  _id: 'o3',
  orderNumber: 'RV-261201-T8PW',
  orderStatus: 'cancelled',
  cancelReason: 'Ordered the wrong size or colour',
  statusHistory: [
    { status: 'pending', at: '2026-12-01T08:00:00.000Z' },
    { status: 'cancelled', at: '2026-12-01T08:20:00.000Z' },
  ],
};

/** An online order whose payment didn't go through (WEB-8) */
export const mockUnpaidOnlineOrder: Order = {
  ...mockOrder,
  _id: 'o4',
  orderNumber: 'RV-261218-P4YN',
  paymentMethod: 'sslcommerz',
  paymentStatus: 'failed',
};
