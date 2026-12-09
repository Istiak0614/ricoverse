// client/src/components/auth/AccountMenu.tsx
// Header account area. Shows "Sign in" for guests, or the user's name with links when signed in.
// Integration passes the real user and onSignOut.
import { LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { getAccountLabel } from '@/lib/user';
import type { User } from '@/types/user';

interface AccountMenuProps {
  user: Pick<User, 'name' | 'email' | 'phone' | 'role'> | null;
  onSignOut?: () => void;
  isSigningOut?: boolean;
}

export function AccountMenu({ user, onSignOut, isSigningOut }: AccountMenuProps) {
  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex items-center gap-2 text-sm text-ink transition-colors hover:text-bronze"
      >
        <UserRound className="size-4" aria-hidden="true" />
        Sign in
      </Link>
    );
  }

  const label = getAccountLabel(user);

  return (
    <div className="flex items-center gap-4 text-sm">
      {user.role === 'admin' && (
        <Link
          to="/admin"
          className="hidden items-center gap-1.5 text-bronze hover:underline sm:inline-flex"
        >
          <ShieldCheck className="size-4" aria-hidden="true" />
          <span className="sr-only">Admin dashboard</span>
        </Link>
      )}
      <Link to="/account" className="inline-flex items-center gap-2 hover:text-bronze">
        <UserRound className="size-4" aria-hidden="true" />
        <span className="max-w-28 truncate">{label}</span>
      </Link>
      <button
        type="button"
        onClick={onSignOut}
        disabled={isSigningOut}
        aria-label="Sign out"
        className="text-muted transition-colors hover:text-ink disabled:opacity-50"
      >
        <LogOut className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
