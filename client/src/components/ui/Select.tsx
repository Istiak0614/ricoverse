// client/src/components/ui/Select.tsx
// Native <select> styled like Input. Works with react-hook-form's register().
//   <Select label="Sort by" options={[{ value: 'new', label: 'Newest' }]} />
import { ChevronDown } from 'lucide-react';
import { useId, type ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends Omit<ComponentProps<'select'>, 'children'> {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  /** Hide the visible label (still read by screen readers), e.g. in a toolbar */
  hideLabel?: boolean;
}

export function Select({
  label,
  options,
  placeholder,
  error,
  hideLabel,
  id,
  className,
  ...props
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={selectId}
        className={cn(
          'text-eyebrow text-ink-soft block font-mono uppercase',
          hideLabel && 'sr-only',
        )}
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${selectId}-error` : undefined}
          className={cn(
            'bg-paper text-ink h-12 w-full appearance-none border pr-10 pl-4 text-sm transition-colors focus:outline-none',
            error ? 'border-error' : 'border-line hover:border-taupe focus:border-ink',
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="text-muted pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
        />
      </div>
      {error && (
        <p id={`${selectId}-error`} role="alert" className="text-error text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
