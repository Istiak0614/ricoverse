// client/src/pages/account/PasswordPage.tsx — /account/password (WEB-9)
import { getErrorCode, getErrorMessage } from '@/api/axios';
import { PasswordForm } from '@/components/account/PasswordForm';
import { useChangePassword } from '@/hooks/useAccount';

export function PasswordPage() {
  const change = useChangePassword();
  const wrongPassword = getErrorCode(change.error) === 'WRONG_PASSWORD';
  return (
    <section aria-labelledby="password-heading" className="bg-paper p-6 sm:p-8">
      <h2 id="password-heading" className="mb-6 text-2xl">
        Change password
      </h2>
      <PasswordForm
        onSubmit={(values) => change.mutate(values)}
        isSubmitting={change.isPending}
        succeeded={change.isSuccess}
        serverError={change.error && !wrongPassword ? getErrorMessage(change.error) : null}
        currentPasswordError={wrongPassword ? getErrorMessage(change.error) : null}
      />
    </section>
  );
}
