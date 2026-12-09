// client/src/components/auth/LoginForm.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { loginSchema, type LoginValues } from '@/lib/validations/auth';
import type { AuthFormProps } from './types';
import { useServerFieldErrors } from './useServerFieldErrors';

const FIELDS = ['identifier', 'password'] as const;

export function LoginForm({
  onSubmit,
  isSubmitting,
  serverError,
  fieldErrors,
}: AuthFormProps<LoginValues>) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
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
        error={errors.identifier?.message}
        {...register('identifier')}
      />

      <PasswordInput
        label="Password"
        autoComplete="current-password"
        placeholder="Your password"
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
        {isSubmitting ? 'Signing in' : 'Sign in'}
      </Button>
    </form>
  );
}
