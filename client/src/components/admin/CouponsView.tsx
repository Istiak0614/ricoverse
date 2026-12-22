// client/src/components/admin/CouponsView.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { formatDate } from '@/lib/formatDate';
import { formatPrice } from '@/lib/formatPrice';
import type { AdminCoupon, CouponInput } from '@/types/admin';
import { AdminPageHeader } from './AdminPageHeader';
import { DataTable } from './DataTable';

const optionalInt = z.union([z.literal(''), z.coerce.number().int().min(1)]);
const schema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, 'Use 3–30 letters, numbers, - or _'),
    description: z.string().trim().min(3, 'Say what it gives, e.g. “10% off”').max(120),
    type: z.enum(['percent', 'fixed']),
    value: z.coerce.number({ error: 'Enter a value' }).int().min(1, 'Enter a value'),
    minSubtotal: z.coerce.number().int().min(0),
    maxDiscount: optionalInt,
    usageLimit: optionalInt,
    perUserLimit: z.coerce.number().int().min(1),
    startsAt: z.string(),
    endsAt: z.string(),
    isActive: z.boolean(),
  })
  .refine((v) => v.type !== 'percent' || v.value <= 90, { message: 'At most 90%', path: ['value'] })
  .refine((v) => !v.startsAt || !v.endsAt || v.startsAt <= v.endsAt, {
    message: 'Ends before it starts',
    path: ['endsAt'],
  });
type Values = z.input<typeof schema>;

const day = (iso?: string) => (iso ? iso.slice(0, 10) : '');
const valueText = (c: Pick<AdminCoupon, 'type' | 'value' | 'maxDiscount'>) =>
  c.type === 'percent'
    ? `${c.value}%${c.maxDiscount ? ` (max ${formatPrice(c.maxDiscount)})` : ''}`
    : formatPrice(c.value);

interface CouponsViewProps {
  coupons: AdminCoupon[];
  isLoading?: boolean;
  onSave: (input: CouponInput, id?: string) => Promise<unknown>;
  onDelete: (coupon: AdminCoupon) => void;
  isSaving?: boolean;
}

export function CouponsView({ coupons, isLoading, onSave, onDelete, isSaving }: CouponsViewProps) {
  const formId = useId();
  const [editing, setEditing] = useState<AdminCoupon | 'new' | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema) });
  const type = useWatch({ control: form.control, name: 'type' });
  const err = form.formState.errors;

  const open = (c: AdminCoupon | 'new') => {
    form.reset(
      c === 'new'
        ? {
            code: '',
            description: '',
            type: 'percent',
            value: 10,
            minSubtotal: 0,
            maxDiscount: '',
            usageLimit: '',
            perUserLimit: 1,
            startsAt: '',
            endsAt: '',
            isActive: true,
          }
        : {
            code: c.code,
            description: c.description,
            type: c.type,
            value: c.value,
            minSubtotal: c.minSubtotal,
            maxDiscount: c.maxDiscount ?? '',
            usageLimit: c.usageLimit ?? '',
            perUserLimit: c.perUserLimit,
            startsAt: day(c.startsAt),
            endsAt: day(c.endsAt),
            isActive: c.isActive,
          },
    );
    setEditing(c);
  };

  const submit = form.handleSubmit(async (raw) => {
    const v = schema.parse(raw);
    const input: CouponInput = {
      code: v.code,
      description: v.description,
      type: v.type,
      value: v.value,
      minSubtotal: v.minSubtotal,
      maxDiscount: v.type === 'percent' && v.maxDiscount !== '' ? v.maxDiscount : undefined,
      usageLimit: v.usageLimit === '' ? undefined : v.usageLimit,
      perUserLimit: v.perUserLimit,
      // Bangladesh time: starts at 00:00, ends at 23:59 on the chosen days
      startsAt: v.startsAt ? `${v.startsAt}T00:00:00+06:00` : undefined,
      endsAt: v.endsAt ? `${v.endsAt}T23:59:59+06:00` : undefined,
      isActive: v.isActive,
    };
    try {
      await onSave(input, editing && editing !== 'new' ? editing._id : undefined);
      setEditing(null);
    } catch {
      // shown by the page
    }
  });

  return (
    <div>
      <AdminPageHeader
        title="Coupons"
        description="Promo codes customers type at checkout. They take money off the items, not delivery."
        actions={
          <Button onClick={() => open('new')}>
            <Plus className="size-4" aria-hidden="true" /> Add coupon
          </Button>
        }
      />
      <DataTable
        caption="Coupons"
        rows={coupons}
        rowKey={(c) => c._id}
        isLoading={isLoading}
        empty="No coupons yet. Run npm run seed:coupons for two starter codes."
        columns={[
          {
            key: 'code',
            header: 'Code',
            cell: (c) => (
              <span>
                <span className="font-mono font-medium">{c.code}</span>
                <span className="block text-xs text-muted">{c.description}</span>
              </span>
            ),
          },
          {
            key: 'value',
            header: 'Gives',
            cell: (c) => <span className="font-mono text-sm">{valueText(c)}</span>,
          },
          {
            key: 'min',
            header: 'Min. order',
            align: 'right',
            cell: (c) => (
              <span className="font-mono">{c.minSubtotal ? formatPrice(c.minSubtotal) : '—'}</span>
            ),
          },
          {
            key: 'used',
            header: 'Used',
            align: 'right',
            cell: (c) => (
              <span className="font-mono">
                {c.usedCount}
                {c.usageLimit ? ` / ${c.usageLimit}` : ''}
                <span className="block text-xs text-muted">{c.perUserLimit}× per customer</span>
              </span>
            ),
          },
          {
            key: 'dates',
            header: 'Valid',
            cell: (c) => (
              <span className="text-xs text-ink-soft">
                {c.startsAt || c.endsAt
                  ? `${c.startsAt ? formatDate(c.startsAt) : 'Now'} – ${c.endsAt ? formatDate(c.endsAt) : 'no end'}`
                  : 'Always'}
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            cell: (c) => (
              <Badge tone={c.isActive ? 'success' : 'cream'}>{c.isActive ? 'Active' : 'Off'}</Badge>
            ),
          },
          {
            key: 'actions',
            header: <span className="sr-only">Actions</span>,
            align: 'right',
            cell: (c) => (
              <span className="flex justify-end gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => open(c)}
                  className="underline underline-offset-4 hover:text-bronze"
                >
                  Edit<span className="sr-only"> {c.code}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(c)}
                  className="text-ink-soft underline underline-offset-4 hover:text-error"
                >
                  {c.usedCount > 0 ? 'Switch off' : 'Delete'}
                  <span className="sr-only"> {c.code}</span>
                </button>
              </span>
            ),
          },
        ]}
      />

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add coupon' : `Edit ${editing?.code ?? ''}`}
        size="lg"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" form={formId} isLoading={isSaving}>
              Save coupon
            </Button>
          </div>
        }
      >
        <form id={formId} onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Code"
            autoCapitalize="characters"
            error={err.code?.message}
            {...form.register('code')}
          />
          <Input
            label="Description"
            placeholder="10% off your first order"
            error={err.description?.message}
            {...form.register('description')}
          />
          <Select
            label="Type"
            options={[
              { value: 'percent', label: 'Percent off' },
              { value: 'fixed', label: 'Fixed amount off (৳)' },
            ]}
            {...form.register('type')}
          />
          <Input
            label={type === 'fixed' ? 'Amount (৳)' : 'Percent'}
            type="number"
            min={1}
            error={err.value?.message}
            {...form.register('value')}
          />
          <Input
            label="Minimum order (৳)"
            type="number"
            min={0}
            hint="Item subtotal. 0 = any order."
            {...form.register('minSubtotal')}
          />
          {type === 'percent' ? (
            <Input
              label="Maximum discount (৳, optional)"
              type="number"
              min={1}
              {...form.register('maxDiscount')}
            />
          ) : (
            <span />
          )}
          <Input
            label="Total uses (optional)"
            type="number"
            min={1}
            hint="Empty = unlimited"
            {...form.register('usageLimit')}
          />
          <Input
            label="Uses per customer"
            type="number"
            min={1}
            {...form.register('perUserLimit')}
          />
          <Input label="Starts (optional)" type="date" {...form.register('startsAt')} />
          <Input
            label="Ends (optional)"
            type="date"
            error={err.endsAt?.message}
            {...form.register('endsAt')}
          />
          <label className="flex items-center gap-3 text-sm sm:col-span-2">
            <input type="checkbox" className="size-4 accent-ink" {...form.register('isActive')} />{' '}
            Active
          </label>
        </form>
      </Modal>
    </div>
  );
}
