// client/src/components/account/ProfileForm.tsx
// Name, email, phone. Changing email or phone (sign-in details) asks for the current password.
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { normalizeBdPhone } from '@/lib/validations/auth';
import { profileSchema, type ProfileValues } from '@/lib/validations/account';
import type { User } from '@/types/user';

export interface ProfileUpdate {
  name?: string;
  email?: string;
  phone?: string;
  currentPassword?: string;
}

interface ProfileFormProps {
  user: Pick<User, 'name' | 'email' | 'phone'>;
  onSubmit: (changes: ProfileUpdate) => void;
  isSubmitting?: boolean;
  serverError?: string | null;
  /** Errors for one field from the API (e.g. "Another account already uses this email") */
  fieldErrors?: Partial<Record<keyof ProfileValues, string>>;
}

export function ProfileForm({
  user,
  onSubmit,
  isSubmitting,
  serverError,
  fieldErrors,
}: ProfileFormProps) {
  const initial: ProfileValues = {
    name: user.name ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
    currentPassword: '',
  };
  const {
    register,
    handleSubmit,
    control,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: initial,
    mode: 'onTouched',
  });

  // After a successful save the new values become the starting point
  useEffect(() => {
    reset({
      name: user.name ?? '',
      email: user.email ?? '',
      phone: user.phone ?? '',
      currentPassword: '',
    });
  }, [user.name, user.email, user.phone, reset]);

  useEffect(() => {
    for (const [field, message] of Object.entries(fieldErrors ?? {})) {
      if (message) setError(field as keyof ProfileValues, { message });
    }
  }, [fieldErrors, setError]);

  const [email, phone] = useWatch({ control, name: ['email', 'phone'] });
  const signInChanged =
    email.trim().toLowerCase() !== (user.email ?? '') ||
    (normalizeBdPhone(phone) ?? phone.trim()) !== (user.phone ?? '');

  const submit = handleSubmit((v) => {
    const changes: ProfileUpdate = {};
    if (v.name !== (user.name ?? '')) changes.name = v.name;
    if (v.email && v.email.toLowerCase() !== (user.email ?? '')) changes.email = v.email;
    const normalized = v.phone ? normalizeBdPhone(v.phone) : null;
    if (normalized && normalized !== (user.phone ?? '')) changes.phone = normalized;
    if (changes.email !== undefined || changes.phone !== undefined) {
      if (!v.currentPassword) {
        setError('currentPassword', { message: 'Enter your current password to change these' });
        return;
      }
      changes.currentPassword = v.currentPassword;
    }
    if (Object.keys(changes).length > 0) onSubmit(changes);
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {serverError && <Alert>{serverError}</Alert>}
      <Input
        label="Full name"
        autoComplete="name"
        placeholder="Your name"
        error={errors.name?.message}
        {...register('name')}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>
      <p className="text-xs text-muted">
        You can sign in with either your email or your phone number.
      </p>
      {signInChanged && (
        <PasswordInput
          label="Current password"
          autoComplete="current-password"
          hint="Needed because you're changing how you sign in"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
      )}
      <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
        {isSubmitting ? 'Saving' : 'Save changes'}
      </Button>
    </form>
  );
}
