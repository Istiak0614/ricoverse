// client/src/pages/account/AddressesPage.tsx — /account/addresses (WEB-9)
import { getErrorMessage } from '@/api/axios';
import { AddressesView } from '@/components/account/AddressesView';
import { Alert } from '@/components/ui/Alert';
import { useAddressActions } from '@/hooks/useAccount';
import { useAddresses } from '@/hooks/useOrders';
import { selectUser, useAuthStore } from '@/store/authStore';

export function AddressesPage() {
  const user = useAuthStore(selectUser);
  const addresses = useAddresses();
  const { save, remove, makeDefault } = useAddressActions();

  if (addresses.isError) return <Alert>{getErrorMessage(addresses.error)}</Alert>;
  const busyId = remove.isPending
    ? remove.variables
    : makeDefault.isPending
      ? makeDefault.variables
      : null;

  return (
    <AddressesView
      addresses={addresses.data ?? []}
      isLoading={addresses.isPending}
      onSave={(input, id) => save.mutateAsync({ input, id })}
      onDelete={(a) => remove.mutate(a._id)}
      onMakeDefault={(a) => makeDefault.mutate(a._id)}
      isSaving={save.isPending}
      busyId={busyId}
      defaults={{ fullName: user?.name ?? '', phone: user?.phone ?? '' }}
    />
  );
}
