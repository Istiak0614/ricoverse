// client/src/components/ui/Input.tsx
// Works with react-hook-form: <Input label="Email" {...register('email')} error={errors.email?.message} />
import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends ComponentProps<'input'> {
  label: string;
  error?: string;
  hint?: string;
  /** Element shown inside the right edge of the field, e.g. a show-password button */
  endAdornment?: ReactNode;
}

export function Input({ label, error, hint, endAdornment, id, className, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block font-mono text-eyebrow text-ink-soft uppercase">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-12 w-full border bg-paper px-4 text-sm text-ink transition-colors placeholder:text-muted/70',
            'focus:outline-none',
            error ? 'border-error' : 'border-line hover:border-taupe focus:border-ink',
            endAdornment && 'pr-12',
            className,
          )}
          {...props}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2">{endAdornment}</div>
        )}
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-xs text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
