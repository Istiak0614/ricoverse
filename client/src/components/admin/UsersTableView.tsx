// client/src/components/admin/UsersTableView.tsx
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { formatDate } from '@/lib/formatDate';
import { formatPrice } from '@/lib/formatPrice';
import { formatPhone } from '@/lib/user';
import type { AdminUserRow } from '@/types/admin';
import { AdminPageHeader } from './AdminPageHeader';
import { DataTable } from './DataTable';

interface UsersTableViewProps {
  users: AdminUserRow[];
  isLoading?: boolean;
  search: string;
  onSearch: (search: string) => void;
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function UsersTableView({
  users,
  isLoading,
  search,
  onSearch,
  page,
  totalPages,
  total,
  onPageChange,
}: UsersTableViewProps) {
  const [text, setText] = useState(search);
  return (
    <div>
      <AdminPageHeader
        title="Customers"
        description={`${total} ${total === 1 ? 'account' : 'accounts'}`}
      />
      <form
        role="search"
        className="mb-4 flex"
        onSubmit={(e) => {
          e.preventDefault();
          onSearch(text.trim());
        }}
      >
        <label htmlFor="user-search" className="sr-only">
          Search customers
        </label>
        <input
          id="user-search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Name, email or phone"
          className="h-10 w-64 border border-r-0 border-line bg-paper px-3 text-sm focus:border-ink focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Search"
          className="grid h-10 w-10 place-items-center bg-ink text-paper"
        >
          <Search className="size-4" aria-hidden="true" />
        </button>
      </form>
      <DataTable
        caption="Customers"
        rows={users}
        rowKey={(u) => u._id}
        isLoading={isLoading}
        empty={search ? `No accounts match “${search}”.` : 'No accounts yet.'}
        columns={[
          {
            key: 'name',
            header: 'Customer',
            cell: (u) => (
              <span>
                {u.name || <span className="text-muted">No name</span>}
                {u.role === 'admin' && (
                  <span className="ml-2">
                    <Badge tone="ink">Admin</Badge>
                  </span>
                )}
              </span>
            ),
          },
          {
            key: 'contact',
            header: 'Contact',
            cell: (u) => (
              <span className="text-xs">
                {u.email && <span className="block">{u.email}</span>}
                {u.phone && <span className="block font-mono">{formatPhone(u.phone)}</span>}
              </span>
            ),
          },
          {
            key: 'joined',
            header: 'Joined',
            cell: (u) => <span className="text-xs text-ink-soft">{formatDate(u.createdAt)}</span>,
          },
          {
            key: 'orders',
            header: 'Orders',
            align: 'right',
            cell: (u) => <span className="font-mono">{u.orderCount}</span>,
          },
          {
            key: 'spent',
            header: 'Spent',
            align: 'right',
            cell: (u) => <span className="font-mono">{formatPrice(u.totalSpent)}</span>,
          },
          {
            key: 'last',
            header: 'Last order',
            cell: (u) => (
              <span className="text-xs text-ink-soft">
                {u.lastOrderAt ? formatDate(u.lastOrderAt) : '—'}
              </span>
            ),
          },
        ]}
      />
      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          className="mt-6"
        />
      )}
    </div>
  );
}
