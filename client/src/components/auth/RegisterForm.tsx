// client/src/components/auth/RegisterForm.tsx
// Two fields only: "email or phone" and a password. Name, address etc. are asked later,
// when they are actually needed (checkout), which keeps sign-up quick.
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { registerSchema, type RegisterValues } from '@/lib/validations/auth';
import type { AuthFormProps } from './types';
import { useServerFieldErrors } from './useServerFieldErrors';

const FIELDS = ['identifier', 'password'] as const;

export function RegisterForm({
  onSubmit,
  isSubmitting,
  serverError,
  fieldErrors,
}: AuthFormProps<RegisterValues>) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { identifier: '', password: '' },
    mode: 'onTouched',
  });

  useServerFieldErrors(fieldErrors, setError, FIELDS);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {serverError && <Alert>{serverError}</Alert>}

      <Input
        label="Email or phone number"
        type="text"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="you@example.com or 01XXXXXXXXX"
        hint="We'll use this to send your order updates."
        error={errors.identifier?.message}
        {...register('identifier')}
      />

      <PasswordInput
        label="Password"
        autoComplete="new-password"
        placeholder="8+ characters"
        hint="Use at least 8 characters with letters and numbers."
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
        {isSubmitting ? 'Creating account' : 'Create account'}
      </Button>

      <p className="text-center text-xs text-muted">
        By creating an account you agree to our{' '}
        <Link to="/terms" className="text-ink underline underline-offset-4">
          Terms
        </Link>{' '}
        and{' '}
        <Link to="/privacy" className="text-ink underline underline-offset-4">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
