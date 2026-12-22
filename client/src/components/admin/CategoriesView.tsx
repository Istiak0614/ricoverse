// client/src/components/admin/CategoriesView.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import type { AdminCategory, CategoryInput } from '@/types/admin';
import { AdminPageHeader } from './AdminPageHeader';
import { DataTable } from './DataTable';

const schema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters').max(60),
  description: z.string().trim().max(500),
  parent: z.string(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  isActive: z.boolean(),
});
type Values = z.input<typeof schema>;

interface CategoriesViewProps {
  categories: AdminCategory[];
  isLoading?: boolean;
  /** Resolve to close the dialog */
  onSave: (input: CategoryInput, id?: string) => Promise<unknown>;
  onDelete: (category: AdminCategory) => void;
  isSaving?: boolean;
}

export function CategoriesView({
  categories,
  isLoading,
  onSave,
  onDelete,
  isSaving,
}: CategoriesViewProps) {
  const formId = useId();
  const [editing, setEditing] = useState<AdminCategory | 'new' | null>(null);
  const [confirm, setConfirm] = useState<AdminCategory | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema) });
  const parents = categories.filter(
    (c) => !c.parent && (editing === 'new' || c._id !== (editing as AdminCategory | null)?._id),
  );

  const open = (c: AdminCategory | 'new') => {
    form.reset(
      c === 'new'
        ? { name: '', description: '', parent: '', sortOrder: 0, isActive: true }
        : {
            name: c.name,
            description: c.description ?? '',
            parent: c.parent?._id ?? '',
            sortOrder: c.sortOrder,
            isActive: c.isActive,
          },
    );
    setEditing(c);
  };
  const submit = form.handleSubmit(async (v) => {
    const parsed = schema.parse(v);
    try {
      await onSave(
        {
          name: parsed.name,
          description: parsed.description || undefined,
          parent: parsed.parent || null,
          sortOrder: parsed.sortOrder,
          isActive: parsed.isActive,
        },
        editing && editing !== 'new' ? editing._id : undefined,
      );
      setEditing(null);
    } catch {
      // error toast shown by the page
    }
  });

  return (
    <div>
      <AdminPageHeader
        title="Categories"
        description="Sub-categories appear under their parent in the shop menu."
        actions={
          <Button onClick={() => open('new')}>
            <Plus className="size-4" aria-hidden="true" /> Add category
          </Button>
        }
      />
      <DataTable
        caption="Categories"
        rows={categories}
        rowKey={(c) => c._id}
        isLoading={isLoading}
        columns={[
          {
            key: 'name',
            header: 'Name',
            cell: (c) => (
              <span>
                {c.parent && <span className="text-muted">{c.parent.name} › </span>}
                <span className="font-medium">{c.name}</span>
                <span className="block font-mono text-xs text-muted">/{c.slug}</span>
              </span>
            ),
          },
          {
            key: 'products',
            header: 'Products',
            align: 'right',
            cell: (c) => <span className="font-mono">{c.productCount}</span>,
          },
          {
            key: 'order',
            header: 'Order',
            align: 'right',
            cell: (c) => <span className="font-mono">{c.sortOrder}</span>,
          },
          {
            key: 'status',
            header: 'Status',
            cell: (c) => (
              <Badge tone={c.isActive ? 'success' : 'cream'}>
                {c.isActive ? 'Visible' : 'Hidden'}
              </Badge>
            ),
          },
          {
            key: 'actions',
            header: <span className="sr-only">Actions</span>,
            align: 'right',
            cell: (c) => (
              <span className="flex justify-end gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => open(c)}
                  className="underline underline-offset-4 hover:text-bronze"
                >
                  Edit<span className="sr-only"> {c.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirm(c)}
                  className="text-ink-soft underline underline-offset-4 hover:text-error"
                >
                  Delete<span className="sr-only"> {c.name}</span>
                </button>
              </span>
            ),
          },
        ]}
      />

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add category' : 'Edit category'}
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" form={formId} isLoading={isSaving}>
              Save
            </Button>
          </div>
        }
      >
        <form id={formId} onSubmit={submit} noValidate className="space-y-5">
          <Input
            label="Name"
            error={form.formState.errors.name?.message}
            {...form.register('name')}
          />
          <Input label="Description (optional)" {...form.register('description')} />
          <Select
            label="Parent category"
            options={[
              { value: '', label: '— None (top level) —' },
              ...parents.map((p) => ({ value: p._id, label: p.name })),
            ]}
            {...form.register('parent')}
          />
          <Input
            label="Order in menu"
            type="number"
            min={0}
            hint="Lower numbers come first."
            {...form.register('sortOrder')}
          />
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" className="size-4 accent-ink" {...form.register('isActive')} />{' '}
            Visible in the shop
          </label>
        </form>
      </Modal>

      <Modal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={`Delete “${confirm?.name}”?`}
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setConfirm(null)}>
              Keep it
            </Button>
            <Button
              onClick={() => {
                if (confirm) onDelete(confirm);
                setConfirm(null);
              }}
            >
              Delete
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink-soft">
          {confirm && confirm.productCount > 0
            ? `It has ${confirm.productCount} products. If the shop refuses, move them to another category first, or hide the category instead.`
            : 'It has no products.'}
        </p>
      </Modal>
    </div>
  );
}
