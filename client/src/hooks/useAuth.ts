// client/src/hooks/useAuth.ts
// Everything components need for auth. Pages never call authApi directly.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { authApi } from '@/api/auth.api';
import { getErrorMessage, refreshSession } from '@/api/axios';
import { getPostAuthPath } from '@/lib/postAuthPath';
import { getFirstName } from '@/lib/user';
import { useAuthStore } from '@/store/authStore';
import type { User } from '@/types/user';

/** Where to go after signing in: the page they tried to open, else home (admins → dashboard). */
const useRedirectAfterAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return (user: User) => navigate(getPostAuthPath(user, location.state), { replace: true });
};

/** ", Nadia" — or nothing if the account has no name yet */
const withName = (user: User) => {
  const first = getFirstName(user);
  return first ? `, ${first}` : '';
};

export const useLogin = () => {
  const setAuth = useAuthStore((s) => s.setAuth);
  const redirect = useRedirectAfterAuth();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setAuth(data);
      toast.success(`Welcome back${withName(data.user)}`);
      redirect(data.user);
    },
  });
};

export const useRegister = () => {
  const setAuth = useAuthStore((s) => s.setAuth);
  const redirect = useRedirectAfterAuth();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      setAuth(data);
      toast.success(`Welcome to RICOVERSE${withName(data.user)}`);
      redirect(data.user);
    },
  });
};

export const useLogout = () => {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authApi.logout,
    // Sign out locally even if the request fails (e.g. offline)
    onSettled: async (_data, error) => {
      // Leave protected pages first (rendered at once with flushSync), or their guard
      // would see the signed-out state and send us to /login instead of home
      await navigate('/', { replace: true, flushSync: true });
      clearAuth();
      queryClient.clear(); // drop any cached private data (orders, cart, wishlist...)
      if (error) toast.error(getErrorMessage(error));
      else toast.success('You have been signed out');
    },
  });
};

/**
 * Call once at the app root. Uses the refresh cookie to restore the session after a reload.
 * Runs only while status is 'idle', so StrictMode's double effect does not call it twice.
 */
export const useAuthBootstrap = () => {
  useEffect(() => {
    const { status, setStatus } = useAuthStore.getState();
    if (status !== 'idle') return;
    setStatus('loading');
    void refreshSession();
  }, []);
};
