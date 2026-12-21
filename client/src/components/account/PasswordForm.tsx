// client/src/components/account/PasswordForm.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { passwordSchema, type PasswordValues } from '@/lib/validations/account';

interface PasswordFormProps {
  onSubmit: (values: { currentPassword: string; newPassword: string }) => void;
  isSubmitting?: boolean;
  /** Clear the form after a successful change */
  succeeded?: boolean;
  serverError?: string | null;
  /** "Your current password is incorrect" goes under that field */
  currentPasswordError?: string | null;
}

export function PasswordForm({
  onSubmit,
  isSubmitting,
  succeeded,
  serverError,
  currentPasswordError,
}: PasswordFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  useEffect(() => {
    if (succeeded) reset();
  }, [succeeded, reset]);
  useEffect(() => {
    if (currentPasswordError) setError('currentPassword', { message: currentPasswordError });
  }, [currentPasswordError, setError]);

  return (
    <form
      onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
        onSubmit({ currentPassword, newPassword }),
      )}
      noValidate
      className="max-w-md space-y-5"
    >
      {serverError && <Alert>{serverError}</Alert>}
      {/* Lets password managers attach the new password to the right account */}
      <PasswordInput
        label="Current password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        hint="At least 8 characters with letters and numbers."
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <PasswordInput
        label="Confirm new password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <p className="text-xs text-muted">
        You'll stay signed in here. Other devices will be signed out.
      </p>
      <Button type="submit" isLoading={isSubmitting}>
        {isSubmitting ? 'Changing password' : 'Change password'}
      </Button>
    </form>
  );
}
