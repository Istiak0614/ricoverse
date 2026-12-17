// client/src/components/checkout/AddressFields.tsx
// The fields of a delivery address. Used inside a react-hook-form <FormProvider>,
// with all values under one key (default "address"), so checkout and the
// addresses page (WEB-9) can share it.
import { useFormContext, useWatch, type FieldError, type FieldErrors } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { BD_DISTRICTS } from '@/lib/bdDistricts';
import { cn } from '@/lib/cn';
import type { AddressValues } from '@/lib/validations/checkout';

const LABELS = ['Home', 'Office', 'Other'] as const;
const districtOptions = BD_DISTRICTS.map((d) => ({ value: d, label: d }));

interface AddressFieldsProps {
  /** Key of the address object in the form */
  name?: string;
}

export function AddressFields({ name = 'address' }: AddressFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext();
  const fieldErrors = (errors[name] ?? {}) as FieldErrors<AddressValues>;
  const err = (key: keyof AddressValues) => (fieldErrors[key] as FieldError | undefined)?.message;
  const field = (key: keyof AddressValues) => `${name}.${key}`;
  const label = useWatch({ control, name: field('label') }) as AddressValues['label'];

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Input
        label="Full name"
        autoComplete="name"
        placeholder="Who receives the parcel"
        error={err('fullName')}
        {...register(field('fullName'))}
      />
      <Input
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="01XXXXXXXXX"
        hint="The courier will call this number"
        error={err('phone')}
        {...register(field('phone'))}
      />
      <Select
        label="District"
        placeholder="Choose a district"
        options={districtOptions}
        autoComplete="address-level2"
        error={err('district')}
        {...register(field('district'))}
      />
      <Input
        label="Area / Thana"
        autoComplete="address-level3"
        placeholder="e.g. Dhanmondi"
        error={err('area')}
        {...register(field('area'))}
      />
      <div className="sm:col-span-2">
        <Input
          label="Address"
          autoComplete="street-address"
          placeholder="House, road, flat or landmark"
          error={err('addressLine')}
          {...register(field('addressLine'))}
        />
      </div>

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 font-mono text-eyebrow text-ink-soft uppercase">Save as</legend>
        <div className="flex flex-wrap gap-2">
          {LABELS.map((option) => (
            <label
              key={option}
              className={cn(
                'relative cursor-pointer border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2',
                label === option ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink',
              )}
            >
              <input
                type="radio"
                value={option}
                className="sr-only"
                {...register(field('label'))}
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
