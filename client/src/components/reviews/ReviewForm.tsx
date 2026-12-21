// client/src/components/reviews/ReviewForm.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import { FIT_LABEL } from '@/lib/reviews';
import { reviewSchema, type ReviewValues } from '@/lib/validations/account';
import type { Review, ReviewInput } from '@/types/review';
import { StarInput } from './StarInput';

interface ReviewFormProps {
  /** Editing an existing review */
  initial?: Review | null;
  onSubmit: (input: ReviewInput) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  serverError?: string | null;
}

export function ReviewForm({
  initial,
  onSubmit,
  onCancel,
  isSubmitting,
  serverError,
}: ReviewFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: initial?.rating ?? 0,
      fit: initial?.fit,
      title: initial?.title ?? '',
      body: initial?.body ?? '',
    },
  });
  const [fit, body] = useWatch({ control, name: ['fit', 'body'] });

  return (
    <form
      onSubmit={handleSubmit((v) =>
        onSubmit({ rating: v.rating, fit: v.fit, title: v.title || undefined, body: v.body }),
      )}
      noValidate
      className="space-y-5 border border-line bg-paper p-5 sm:p-6"
      aria-label={initial ? 'Edit your review' : 'Write a review'}
    >
      {serverError && <Alert>{serverError}</Alert>}
      <Controller
        name="rating"
        control={control}
        render={({ field }) => (
          <StarInput value={field.value} onChange={field.onChange} error={errors.rating?.message} />
        )}
      />

      <fieldset>
        <legend className="mb-2 font-mono text-eyebrow text-ink-soft uppercase">
          How does it fit? <span className="normal-case">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {(['small', 'true', 'large'] as const).map((f) => (
            <label
              key={f}
              className={cn(
                'cursor-pointer border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2',
                fit === f ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink',
              )}
            >
              <input
                type="radio"
                className="sr-only"
                checked={fit === f}
                onChange={() => setValue('fit', f)}
                name="fit"
                value={f}
              />
              {FIT_LABEL[f]}
            </label>
          ))}
        </div>
      </fieldset>

      <Input
        label="Title (optional)"
        placeholder="Sum it up in a few words"
        maxLength={80}
        error={errors.title?.message}
        {...register('title')}
      />

      <div className="space-y-1.5">
        <label
          htmlFor="review-body"
          className="block font-mono text-eyebrow text-ink-soft uppercase"
        >
          Your review
        </label>
        <textarea
          id="review-body"
          rows={5}
          maxLength={1000}
          placeholder="What did you like? How is the fabric, the colour, the fit?"
          aria-invalid={errors.body ? true : undefined}
          aria-describedby="review-body-help"
          className={cn(
            'w-full border bg-paper px-4 py-3 text-sm focus:border-ink focus:outline-none',
            errors.body ? 'border-error' : 'border-line hover:border-taupe',
          )}
          {...register('body')}
        />
        <p
          id="review-body-help"
          className={cn('flex justify-between text-xs', errors.body ? 'text-error' : 'text-muted')}
        >
          <span>{errors.body?.message ?? 'At least 10 characters.'}</span>
          <span className="font-mono">{body.length}/1000</span>
        </p>
      </div>

      <div className="flex gap-3">
        <Button type="submit" isLoading={isSubmitting}>
          {isSubmitting ? 'Saving' : initial ? 'Save changes' : 'Post review'}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
