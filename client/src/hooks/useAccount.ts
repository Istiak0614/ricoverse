// client/src/hooks/useAccount.ts — profile, password, saved addresses (WEB-9)
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { accountApi, type ProfileUpdateRequest } from '@/api/account.api';
import { getErrorMessage } from '@/api/axios';
import { addressApi } from '@/api/order.api';
import { orderKeys } from '@/hooks/useOrders';
import { useAuthStore } from '@/store/authStore';
import type { Address, AddressInput } from '@/types/address';

export const useUpdateProfile = () => {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: (body: ProfileUpdateRequest) => accountApi.updateProfile(body),
    onSuccess: (user) => {
      setUser(user);
      toast.success('Profile saved');
    },
  });
};

export const useChangePassword = () => {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: accountApi.changePassword,
    onSuccess: (payload) => {
      setAuth(payload); // the old access token no longer works
      toast.success('Password changed. Other devices have been signed out.');
    },
  });
};

/** Add / edit / delete / make default — every call returns the full list */
export const useAddressActions = () => {
  const queryClient = useQueryClient();
  const setList = (list: Address[]) => queryClient.setQueryData(orderKeys.addresses, list);
  const onError = (error: unknown) => toast.error(getErrorMessage(error));

  const save = useMutation({
    mutationFn: async ({ input, id }: { input: AddressInput; id?: string }) =>
      id ? addressApi.update(id, input) : (await addressApi.add(input)).addresses,
    onSuccess: (list, { id }) => {
      setList(list);
      toast.success(id ? 'Address updated' : 'Address saved');
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => addressApi.remove(id),
    onSuccess: (list) => {
      setList(list);
      toast.success('Address deleted');
    },
    onError,
  });
  const makeDefault = useMutation({
    mutationFn: (id: string) => addressApi.setDefault(id),
    onSuccess: (list) => {
      setList(list);
      toast.success('Default address changed');
    },
    onError,
  });
  return { save, remove, makeDefault };
};
