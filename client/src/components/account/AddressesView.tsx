// client/src/components/account/AddressesView.tsx
// /account/addresses — up to 5 saved delivery addresses. Add / edit in a dialog.
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { AddressText } from '@/components/checkout/AddressCard';
import { AddressFields } from '@/components/checkout/AddressFields';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { addressSchema, emptyAddress, type AddressValues } from '@/lib/validations/checkout';
import { z } from 'zod';
import type { Address, AddressInput } from '@/types/address';

const MAX_ADDRESSES = 5;
const formSchema = z.object({ address: addressSchema, isDefault: z.boolean() });
type FormValues = z.infer<typeof formSchema>;

interface AddressesViewProps {
  addresses: Address[];
  isLoading?: boolean;
  /** Resolve when saved (the dialog closes); reject to keep it open */
  onSave: (input: AddressInput, addressId?: string) => Promise<unknown>;
  onDelete: (address: Address) => void;
  onMakeDefault: (address: Address) => void;
  isSaving?: boolean;
  /** Id of the address currently being changed (buttons disabled) */
  busyId?: string | null;
  /** Name/phone to pre-fill a first address */
  defaults?: { fullName?: string; phone?: string };
}

const toValues = (a?: Address, defaults?: AddressesViewProps['defaults']): FormValues => ({
  address: a
    ? {
        label: a.label,
        fullName: a.fullName,
        phone: a.phone,
        district: a.district,
        area: a.area,
        addressLine: a.addressLine,
      }
    : { ...emptyAddress, fullName: defaults?.fullName ?? '', phone: defaults?.phone ?? '' },
  isDefault: a?.isDefault ?? false,
});

export function AddressesView({
  addresses,
  isLoading,
  onSave,
  onDelete,
  onMakeDefault,
  isSaving,
  busyId,
  defaults,
}: AddressesViewProps) {
  const formId = useId();
  const [editing, setEditing] = useState<Address | 'new' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Address | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: toValues(undefined, defaults),
  });

  const open = (target: Address | 'new') => {
    form.reset(toValues(target === 'new' ? undefined : target, defaults));
    setEditing(target);
  };

  const submit = form.handleSubmit(
    async ({ address, isDefault }: { address: AddressValues; isDefault: boolean }) => {
      try {
        await onSave(
          { ...address, isDefault: isDefault || undefined },
          editing && editing !== 'new' ? editing._id : undefined,
        );
        setEditing(null);
      } catch {
        // The page shows the error; keep the dialog open so nothing typed is lost
      }
    },
  );
  const full = addresses.length >= MAX_ADDRESSES;

  return (
    <section aria-labelledby="addresses-heading" className="bg-paper p-6 sm:p-8">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="addresses-heading" className="text-2xl">
          Addresses
        </h2>
        {addresses.length > 0 && (
          <Button variant="outline" onClick={() => open('new')} disabled={full}>
            <Plus className="size-4" aria-hidden="true" /> Add address
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin />}
          title="No saved addresses"
          description="Save an address to check out faster next time."
          action={<Button onClick={() => open('new')}>Add an address</Button>}
        />
      ) : (
        <>
          <ul className="grid gap-4 md:grid-cols-2">
            {addresses.map((a) => (
              <li
                key={a._id}
                className="flex flex-col justify-between gap-4 border border-line p-5"
                aria-busy={busyId === a._id || undefined}
              >
                <AddressText address={a} isDefault={a.isDefault} />
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <button
                    type="button"
                    className="underline underline-offset-4 hover:text-bronze"
                    onClick={() => open(a)}
                  >
                    Edit<span className="sr-only"> {a.label} address</span>
                  </button>
                  {!a.isDefault && (
                    <button
                      type="button"
                      className="underline underline-offset-4 hover:text-bronze disabled:opacity-50"
                      onClick={() => onMakeDefault(a)}
                      disabled={busyId === a._id}
                    >
                      Make default<span className="sr-only"> ({a.label})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-ink-soft underline underline-offset-4 hover:text-error disabled:opacity-50"
                    onClick={() => setConfirmDelete(a)}
                    disabled={busyId === a._id}
                  >
                    Delete<span className="sr-only"> {a.label} address</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {full && (
            <p className="mt-4 text-xs text-muted">
              You can save up to {MAX_ADDRESSES} addresses. Delete one to add another.
            </p>
          )}
        </>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add an address' : 'Edit address'}
        size="lg"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" form={formId} isLoading={isSaving}>
              {isSaving ? 'Saving' : 'Save address'}
            </Button>
          </div>
        }
      >
        <FormProvider {...form}>
          <form id={formId} onSubmit={submit} noValidate className="space-y-5">
            <AddressFields />
            {!(editing !== 'new' && editing?.isDefault) && addresses.length > 0 && (
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-ink"
                  {...form.register('isDefault')}
                />
                Use as my default address
              </label>
            )}
          </form>
        </FormProvider>
      </Modal>

      <Modal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Delete this address?"
        description={
          confirmDelete
            ? `${confirmDelete.label}: ${confirmDelete.addressLine}, ${confirmDelete.area}`
            : undefined
        }
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
              Keep it
            </Button>
            <Button
              onClick={() => {
                if (confirmDelete) onDelete(confirmDelete);
                setConfirmDelete(null);
              }}
            >
              Delete
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink-soft">
          {confirmDelete?.isDefault && addresses.length > 1
            ? 'This is your default address. Another saved address will become the default.'
            : 'Past orders keep their delivery address.'}
        </p>
      </Modal>
    </section>
  );
}
