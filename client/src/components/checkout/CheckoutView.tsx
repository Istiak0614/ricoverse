// client/src/components/checkout/CheckoutView.tsx
// The checkout page: 1 Delivery address · 2 Delivery method · 3 Payment · summary.
// Props only (mock data in /styleguide, real data from CheckoutPage).
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, useMemo, type ReactNode } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { zoneOf } from '@/lib/bdDistricts';
import { cn } from '@/lib/cn';
import { quoteShipping } from '@/lib/shipping';
import { checkoutSchema, emptyAddress, type CheckoutValues } from '@/lib/validations/checkout';
import type { Address } from '@/types/address';
import type { Cart } from '@/types/cart';
import type { CheckoutOptions } from '@/types/order';
import { AddressFields } from './AddressFields';
import { AddressText } from './AddressCard';
import { CheckoutSummary } from './CheckoutSummary';
import { DeliveryMethodPicker } from './DeliveryMethodPicker';
import { OptionCard } from './OptionCard';
import { PaymentMethodPicker } from './PaymentMethodPicker';

export interface PlaceOrderValues extends CheckoutValues {
  /** Delivery fee and total the customer saw when pressing the button */
  shippingFee: number;
  expectedTotal: number;
}

interface CheckoutViewProps {
  cart: Cart;
  options: CheckoutOptions;
  addresses: Address[];
  onPlaceOrder: (values: PlaceOrderValues) => void;
  isPlacing?: boolean;
  /** Banner above the form, e.g. "Your total changed" */
  error?: ReactNode;
  /** Name/phone to pre-fill a first address */
  defaults?: { fullName?: string; phone?: string };
  /** Promo code (WEB-11): the field, and the discount it gives */
  couponSlot?: ReactNode;
  coupon?: { code: string; discount: number } | null;
}

const MAX_ADDRESSES = 5;

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="border-t border-line pt-8 first:border-t-0 first:pt-0">
      <h2 id={id} className="mb-5 flex items-baseline gap-3 text-2xl">
        <span className="font-mono text-sm text-muted">0{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function CheckoutView({
  cart,
  options,
  addresses,
  onPlaceOrder,
  isPlacing,
  error,
  defaults,
  couponSlot,
  coupon,
}: CheckoutViewProps) {
  const formId = useId();
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const firstPayment = options.paymentMethods.find((m) => m.enabled)?.id ?? 'cod';

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      addressId: defaultAddress?._id ?? 'new',
      address: {
        ...emptyAddress,
        fullName: defaults?.fullName ?? '',
        phone: defaults?.phone ?? '',
      },
      saveAddress: true,
      shippingMethod: 'standard',
      paymentMethod: firstPayment,
      note: '',
    },
    mode: 'onTouched',
  });
  const { control, setValue, register, handleSubmit, formState } = form;

  const addressId = useWatch({ control, name: 'addressId' });
  const newDistrict = useWatch({ control, name: 'address.district' });
  const shippingMethod = useWatch({ control, name: 'shippingMethod' });
  const paymentMethod = useWatch({ control, name: 'paymentMethod' });

  // Zone → delivery quotes
  const district =
    addressId === 'new' ? newDistrict : addresses.find((a) => a._id === addressId)?.district;
  const quotes = useMemo(
    () =>
      district ? quoteShipping(options.shippingMethods, zoneOf(district), cart.subtotal) : null,
    [district, options.shippingMethods, cart.subtotal],
  );
  const chosen = quotes?.find((q) => q.id === shippingMethod);

  // Express isn't offered outside Dhaka → fall back to standard
  useEffect(() => {
    if (chosen && chosen.fee === null) setValue('shippingMethod', 'standard');
  }, [chosen, setValue]);

  const shippingFee = chosen?.fee ?? null;

  const submit = handleSubmit((values) =>
    onPlaceOrder({
      ...values,
      shippingFee: shippingFee ?? 0,
      expectedTotal: cart.subtotal + (shippingFee ?? 0) - (coupon?.discount ?? 0),
    }),
  );

  return (
    <div className="container-site py-10 lg:py-14">
      <nav aria-label="Checkout steps" className="mb-3">
        <Link
          to="/cart"
          className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          ← Back to bag
        </Link>
      </nav>
      <h1 className="text-4xl">Checkout</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <FormProvider {...form}>
          <form id={formId} onSubmit={submit} noValidate className="space-y-10">
            {error}
            {Object.keys(formState.errors).length > 0 && formState.isSubmitted && (
              <Alert>Please check the highlighted fields.</Alert>
            )}

            <Step n={1} title="Delivery address">
              {addresses.length > 0 && (
                <div className="mb-4 space-y-3" role="radiogroup" aria-label="Delivery address">
                  {addresses.map((a) => (
                    <OptionCard
                      key={a._id}
                      value={a._id}
                      checked={addressId === a._id}
                      {...register('addressId')}
                    >
                      <AddressText address={a} isDefault={a.isDefault} />
                    </OptionCard>
                  ))}
                  <OptionCard value="new" checked={addressId === 'new'} {...register('addressId')}>
                    <span className="text-sm font-medium">Deliver to a new address</span>
                  </OptionCard>
                </div>
              )}

              {addressId === 'new' && (
                <div
                  className={cn(addresses.length > 0 && 'border border-line bg-paper p-5 sm:p-6')}
                >
                  <AddressFields />
                  {addresses.length < MAX_ADDRESSES && (
                    <label className="mt-5 flex items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        className="size-4 accent-ink"
                        {...register('saveAddress')}
                      />
                      Save this address for next time
                    </label>
                  )}
                </div>
              )}
            </Step>

            <Step n={2} title="Delivery method">
              <DeliveryMethodPicker
                quotes={quotes}
                value={shippingMethod}
                onChange={(m) => setValue('shippingMethod', m)}
                subtotal={cart.subtotal}
              />
            </Step>

            <Step n={3} title="Payment">
              <PaymentMethodPicker
                methods={options.paymentMethods}
                value={paymentMethod}
                onChange={(m) => setValue('paymentMethod', m)}
                timeoutMinutes={options.paymentTimeoutMinutes}
              />
              <div className="mt-6 space-y-1.5">
                <label
                  htmlFor={`${formId}-note`}
                  className="block font-mono text-eyebrow text-ink-soft uppercase"
                >
                  Note for delivery <span className="normal-case">(optional)</span>
                </label>
                <textarea
                  id={`${formId}-note`}
                  rows={3}
                  maxLength={300}
                  placeholder="e.g. Please call before coming"
                  className="w-full border border-line bg-paper px-4 py-3 text-sm hover:border-taupe focus:border-ink focus:outline-none"
                  {...register('note')}
                />
              </div>
            </Step>
          </form>
        </FormProvider>

        <aside
          aria-label="Order summary"
          className="h-fit bg-cream p-6 lg:sticky lg:top-[calc(var(--header-height)+2rem)]"
        >
          <h2 className="mb-5 font-mono text-eyebrow tracking-[0.14em] uppercase">Your order</h2>
          <CheckoutSummary
            cart={cart}
            shippingFee={shippingFee}
            discount={coupon?.discount ?? 0}
            couponCode={coupon?.code}
            couponSlot={couponSlot}
            isPlacing={isPlacing}
            formId={formId}
            online={paymentMethod === 'sslcommerz'}
          />
        </aside>
      </div>
    </div>
  );
}
