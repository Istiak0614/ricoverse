// client/src/pages/StyleGuidePage.tsx
// Living reference of RICOVERSE tokens and UI components. Open /styleguide while building UI.
// When you add a component to components/ui, add a small demo here too.
import { ShoppingBag } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Accordion, AccordionItem } from '@/components/ui/Accordion';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { ActiveFilters } from '@/components/shop/ActiveFilters';
import { CartLineItem } from '@/components/cart/CartLineItem';
import { CartSummary } from '@/components/cart/CartSummary';
import { BagDrawer } from '@/components/layout/BagDrawer';
import {
  FilterPanel,
  type FlagFilter,
  type ListFilter,
  type SelectedFilters,
} from '@/components/shop/FilterPanel';
import { formatPrice } from '@/lib/formatPrice';
import { toast } from 'sonner';
import { mockCart } from '@/mocks/cart';
import {
  mockAddresses,
  mockCancelledOrder,
  mockCheckoutCart,
  mockCheckoutOptions,
  mockOrder,
  mockShippedOrder,
  mockUnpaidOnlineOrder,
} from '@/mocks/orders';
import { PaymentResultView } from '@/components/orders/PaymentResultView';
import { AdminOrderView } from '@/components/admin/AdminOrderView';
import { DashboardView } from '@/components/admin/DashboardView';
import { OrdersTableView } from '@/components/admin/OrdersTableView';
import { ProductEditor } from '@/components/admin/ProductEditor';
import {
  mockAdminCategories,
  mockAdminOrder,
  mockAdminOrderRows,
  mockAdminStats,
} from '@/mocks/admin';
import { AddressesView } from '@/components/account/AddressesView';
import { PasswordForm } from '@/components/account/PasswordForm';
import { ProfileForm } from '@/components/account/ProfileForm';
import { CouponField } from '@/components/checkout/CouponField';
import { ReviewsSection } from '@/components/reviews/ReviewsSection';
import { mockReviewSummary, mockReviews } from '@/mocks/reviews';
import type { AppliedCoupon } from '@/types/coupon';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { TrackOrderView } from '@/components/orders/TrackOrderView';
import { InvoiceView } from '@/components/admin/InvoiceView';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { mockFilterOptions } from '@/mocks/products';
import type { Cart, CartLine } from '@/types/cart';

const NO_FILTERS: SelectedFilters = {
  categories: [],
  sizes: [],
  colors: [],
  sale: false,
  inStock: false,
};

/** Filter panel on mock data, so every control can be tried without the API */
function FilterDemo() {
  const [selected, setSelected] = useState<SelectedFilters>({ ...NO_FILTERS, sizes: ['M'] });
  const toggle = (group: ListFilter, value: string) =>
    setSelected((s) => ({
      ...s,
      [group]: s[group].includes(value)
        ? s[group].filter((v) => v !== value)
        : [...s[group], value],
    }));
  const toggleFlag = (flag: FlagFilter) => setSelected((s) => ({ ...s, [flag]: !s[flag] }));

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
      <div className="bg-paper px-4">
        <FilterPanel
          options={mockFilterOptions}
          selected={selected}
          onToggle={toggle}
          onToggleFlag={toggleFlag}
          onPriceChange={({ min, max }) =>
            setSelected((s) => ({ ...s, minPrice: min, maxPrice: max }))
          }
        />
      </div>
      <div className="space-y-4">
        <ActiveFilters
          selected={selected}
          options={mockFilterOptions}
          onRemove={toggle}
          onRemoveFlag={toggleFlag}
          onRemovePrice={() =>
            setSelected((s) => ({ ...s, minPrice: undefined, maxPrice: undefined }))
          }
          onClearAll={() => setSelected(NO_FILTERS)}
        />
        <pre className="overflow-x-auto bg-paper p-4 font-mono text-xs text-ink-soft">
          {JSON.stringify(selected, null, 2)}
        </pre>
      </div>
    </div>
  );
}

const colors = [
  { name: 'paper', className: 'bg-paper', hex: '#ffffff' },
  { name: 'cream', className: 'bg-cream', hex: '#f3eee6' },
  { name: 'sand', className: 'bg-sand', hex: '#e7dccb' },
  { name: 'taupe', className: 'bg-taupe', hex: '#d4bfa6' },
  { name: 'blush', className: 'bg-blush', hex: '#fce6e3' },
  { name: 'bronze', className: 'bg-bronze', hex: '#6e4e2a' },
  { name: 'ink', className: 'bg-ink', hex: '#121110' },
  { name: 'muted', className: 'bg-muted', hex: '#67615a' },
  { name: 'line', className: 'bg-line', hex: '#e6e0d6' },
  { name: 'clay', className: 'bg-clay', hex: '#c9a98a' },
];

/** Account, reviews and promo code on mock data (WEB-9/10/11) */
function AccountReviewsCouponDemo() {
  const [formOpen, setFormOpen] = useState(false);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  return (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="bg-paper p-6">
          <h3 className="mb-5 text-xl">Profile</h3>
          <ProfileForm
            user={{ name: 'Nadia Rahman', email: 'nadia@example.com', phone: '01712345678' }}
            onSubmit={(c) => toast(`Would save: ${Object.keys(c).join(', ')}`)}
          />
        </div>
        <div className="bg-paper p-6">
          <h3 className="mb-5 text-xl">Change password</h3>
          <PasswordForm onSubmit={() => toast('Would change the password')} />
        </div>
      </div>
      <AddressesView
        addresses={mockAddresses}
        onSave={async () => {
          toast('Would save the address');
        }}
        onDelete={() => toast('Would delete')}
        onMakeDefault={() => toast('Would make default')}
      />
      <div className="max-w-sm space-y-3 bg-paper p-6">
        <h3 className="text-xl">Promo code</h3>
        <CouponField
          applied={coupon}
          error={couponError}
          onApply={(code) => {
            if (code === 'WELCOME10') {
              setCouponError(null);
              setCoupon({
                code,
                description: '10% off your first order (up to ৳500)',
                discount: 500,
                subtotal: 17500,
              });
            } else setCouponError("We don't recognise that code.");
          }}
          onRemove={() => setCoupon(null)}
        />
        <p className="text-xs text-muted">Try WELCOME10, or anything else for the error.</p>
      </div>
      <div className="-mx-5 bg-cream/40 px-5 sm:-mx-8 sm:px-8">
        <ReviewsSection
          summary={mockReviewSummary}
          reviews={mockReviews}
          sort="newest"
          onSortChange={() => {}}
          page={1}
          totalPages={1}
          onPageChange={() => {}}
          mine={{ canReview: false, reason: 'already_reviewed', review: mockReviews[1] }}
          formOpen={formOpen}
          onOpenForm={() => setFormOpen(true)}
          onCloseForm={() => setFormOpen(false)}
          onSubmit={() => {
            toast('Would save the review');
            setFormOpen(false);
          }}
          onDelete={() => toast('Would delete the review')}
        />
      </div>
    </div>
  );
}

/** Bag lines and drawer on mock data: change quantities, remove lines */
function CartDemo() {
  const [cart, setCart] = useState<Cart>(mockCart);
  const [bagOpen, setBagOpen] = useState(false);
  const recount = (items: CartLine[]): Cart => {
    const buyable = items.filter((l) => l.status === 'ok' || l.status === 'reduced');
    return {
      items,
      itemCount: buyable.reduce((sum, l) => sum + l.quantity, 0),
      subtotal: buyable.reduce((sum, l) => sum + l.lineTotal, 0),
      hasIssues: items.some((l) => l.status !== 'ok'),
    };
  };
  const setQuantity = (line: CartLine, quantity: number) =>
    setCart((c) =>
      recount(
        c.items.map((l) =>
          l.sku === line.sku ? { ...l, quantity, lineTotal: l.unitPrice * quantity } : l,
        ),
      ),
    );
  const remove = (line: CartLine) =>
    setCart((c) => recount(c.items.filter((l) => l.sku !== line.sku)));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <ul className="divide-y divide-line bg-paper px-5">
        {cart.items.map((line) => (
          <CartLineItem
            key={line.sku}
            line={line}
            size="regular"
            onQuantityChange={setQuantity}
            onRemove={remove}
          />
        ))}
      </ul>
      <div className="space-y-4">
        <div className="bg-paper p-5">
          <CartSummary cart={cart} />
        </div>
        <Button variant="outline" fullWidth onClick={() => setBagOpen(true)}>
          Open bag drawer
        </Button>
        <Button variant="ghost" fullWidth onClick={() => setCart(mockCart)}>
          Reset demo
        </Button>
      </div>
      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        cart={cart}
        onQuantityChange={setQuantity}
        onRemove={remove}
      />
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-6">
      <h2 id={id} className="border-b border-taupe pb-3 text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function StyleGuidePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(6);

  return (
    <div className="bg-cream py-16">
      <div className="container-site space-y-16">
        <header>
          <p className="eyebrow">RICOVERSE</p>
          <h1 className="mt-2 text-5xl">Style guide</h1>
          <p className="mt-3 max-w-xl text-ink-soft">
            Tokens and components every page is built from. Import components from{' '}
            <code className="font-mono text-sm">@/components/ui/…</code>
          </p>
        </header>

        <Section id="colors" title="Colours">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {colors.map((color) => (
              <li key={color.name} className="rounded-card bg-paper p-3 shadow-card">
                <div className={`h-16 rounded-card border border-line ${color.className}`} />
                <p className="mt-3 text-sm font-medium">{color.name}</p>
                <p className="font-mono text-xs text-muted">{color.hex}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="type" title="Typography">
          <div className="space-y-4">
            <p className="eyebrow">Eyebrow — IBM Plex Mono 11px uppercase</p>
            <p className="font-display text-5xl">Display — Fraunces</p>
            <p className="font-display text-2xl">The Linen Overshirt</p>
            <p className="max-w-prose text-base text-ink-soft">
              Body — Inter. A relaxed overshirt cut from washed linen, finished with horn buttons
              and a soft collar. True to size.
            </p>
            <p className="font-mono text-lg text-bronze">{formatPrice(4250)}</p>
          </div>
        </Section>

        <Section id="buttons" title="Buttons, badges, icon buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Add to bag</Button>
            <Button variant="outline">Apply</Button>
            <Button variant="ghost">Cancel</Button>
            <Button isLoading>Saving</Button>
            <Button disabled>Sold out</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>New</Badge>
            <Badge tone="sale">-20%</Badge>
            <Badge tone="bronze">Best seller</Badge>
            <Badge tone="neutral">Low stock</Badge>
            <Badge tone="success">In stock</Badge>
            <Badge tone="cream">Pre-order</Badge>
          </div>
          <div className="flex items-center gap-2 bg-paper p-2">
            <IconButton label="Open bag" count={3}>
              <ShoppingBag />
            </IconButton>
            <IconButton label="Open bag">
              <ShoppingBag />
            </IconButton>
          </div>
        </Section>

        <Section id="forms" title="Form fields">
          <div className="grid max-w-3xl gap-5 bg-paper p-6 sm:grid-cols-2">
            <Input label="Email" placeholder="you@example.com" />
            <Input
              label="Phone"
              defaultValue="0171"
              error="Enter a valid Bangladeshi mobile number"
            />
            <PasswordInput
              label="Password"
              placeholder="8+ characters"
              hint="Use letters and numbers."
            />
            <Select
              label="Size"
              placeholder="Choose a size"
              defaultValue=""
              options={['XS', 'S', 'M', 'L', 'XL'].map((s) => ({ value: s, label: s }))}
            />
          </div>
          <div className="max-w-3xl space-y-3">
            <Alert>Incorrect email/phone or password</Alert>
            <Alert tone="success">Your address was saved.</Alert>
          </div>
        </Section>

        <Section id="overlays" title="Modal and drawer">
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setModalOpen(true)}>
              Open modal
            </Button>
            <Button variant="outline" onClick={() => setDrawerOpen(true)}>
              Open drawer
            </Button>
          </div>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Size guide"
            description="Measurements in inches. Model is 5 ft 9 in and wears S."
            footer={<Button onClick={() => setModalOpen(false)}>Done</Button>}
          >
            <table className="w-full text-left text-sm">
              <thead className="font-mono text-eyebrow text-muted uppercase">
                <tr>
                  <th className="py-2">Size</th>
                  <th>Chest</th>
                  <th>Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[
                  ['S', '38', '27'],
                  ['M', '40', '28'],
                  ['L', '42', '29'],
                ].map(([s, c, l]) => (
                  <tr key={s}>
                    <td className="py-2">{s}</td>
                    <td>{c}</td>
                    <td>{l}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Modal>
          <Drawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            title="Your bag"
            footer={
              <Button fullWidth onClick={() => setDrawerOpen(false)}>
                Continue shopping
              </Button>
            }
          >
            <EmptyState
              icon={<ShoppingBag />}
              title="Your bag is empty"
              description="Pieces you add will wait here for you."
            />
          </Drawer>
        </Section>

        <Section id="filters" title="Shop filters (mock data)">
          <FilterDemo />
        </Section>

        <Section id="cart" title="Bag lines, summary and drawer (mock data)">
          <CartDemo />
        </Section>

        <Section id="orders" title="Order status and tracking (mock data)">
          <div className="grid gap-6 md:grid-cols-3">
            {[mockOrder, mockShippedOrder, mockCancelledOrder].map((order) => (
              <div key={order._id} className="space-y-4 bg-paper p-5">
                <OrderStatusBadge status={order.orderStatus} />
                <OrderTimeline order={order} />
              </div>
            ))}
          </div>
        </Section>

        <Section id="admin" title="Admin screens (mock data)">
          <div className="space-y-12 bg-cream p-4 sm:p-6">
            <DashboardView stats={mockAdminStats} days={30} onDaysChange={() => {}} />
            <OrdersTableView
              orders={mockAdminOrderRows}
              onStatusChange={() => {}}
              search=""
              onSearch={() => {}}
              page={1}
              totalPages={1}
              total={2}
              onPageChange={() => {}}
            />
            <AdminOrderView
              order={mockAdminOrder}
              onStatus={async (status) => {
                toast(`Would move to ${status}`);
              }}
              onPayment={async (p) => {
                toast(`Would mark ${p}`);
              }}
            />
            <ProductEditor
              categories={mockAdminCategories}
              onSubmit={(input) => toast(`Would save ${input.variants.length} variants`)}
            />
          </div>
        </Section>

        <Section id="account" title="Account, reviews and promo code (mock data)">
          <AccountReviewsCouponDemo />
        </Section>

        <Section id="payment" title="Online payment results (mock data)">
          <div className="grid gap-6 lg:grid-cols-2">
            {(['failed', 'pending'] as const).map((outcome) => (
              <div key={outcome} className="-mx-5 bg-paper sm:mx-0">
                <PaymentResultView
                  order={{
                    ...mockUnpaidOnlineOrder,
                    paymentStatus: outcome === 'pending' ? 'pending' : 'failed',
                  }}
                  outcome={outcome}
                  minutesLeft={24}
                  onPayNow={() => toast('Would go to SSLCommerz')}
                  onSwitchToCod={() => toast('Would switch to cash on delivery')}
                />
              </div>
            ))}
          </div>
        </Section>

        <Section id="checkout" title="Checkout (mock data, nothing is sent)">
          <div className="-mx-5 bg-cream/40 sm:-mx-8">
            <CheckoutView
              cart={mockCheckoutCart}
              options={mockCheckoutOptions}
              addresses={mockAddresses}
              onPlaceOrder={(values) =>
                toast.success(
                  `Would place order: ${values.shippingMethod}, ${values.paymentMethod}`,
                  {
                    description: `Total ৳${values.expectedTotal.toLocaleString('en-US')}`,
                  },
                )
              }
            />
          </div>
        </Section>

        <Section id="feedback" title="Accordion, pagination, skeleton, empty state">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="bg-paper px-6">
              <Accordion className="border-y-0">
                <AccordionItem title="Fabric & fit" defaultOpen name="pdp">
                  70% silk, 30% wool. True to size; model wears S.
                </AccordionItem>
                <AccordionItem title="Care instructions" name="pdp">
                  Dry clean only. Cool iron on the reverse.
                </AccordionItem>
                <AccordionItem title="Delivery & returns" name="pdp">
                  Inside Dhaka in 1–2 days, outside Dhaka in 3–5 days. Returns within 7 days.
                </AccordionItem>
              </Accordion>
            </div>
            <div className="space-y-6">
              <Pagination page={page} totalPages={12} onPageChange={setPage} />
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="aspect-[3/4] w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-paper">
            <EmptyState
              icon={<ShoppingBag />}
              title="No orders yet"
              description="When you place an order it will appear here."
              action={<Button variant="outline">Start shopping</Button>}
            />
          </div>
        </Section>

        <Section id="cr3" title="Track order, invoice, WhatsApp (CR-3, mock data)">
          <div className="space-y-12">
            <div className="border border-line">
              <TrackOrderView
                onSubmit={() => {}}
                defaultValues={{ orderNumber: mockAdminOrder.orderNumber, phone: '01712345678' }}
                order={{ ...mockAdminOrder, firstName: 'Nadia', district: 'Dhaka' }}
              />
            </div>
            <div className="border border-line bg-cream p-4">
              <InvoiceView order={mockAdminOrder} kind="invoice" />
            </div>
            <div className="relative h-24 border border-dashed border-line">
              <WhatsAppButton className="absolute" />
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
