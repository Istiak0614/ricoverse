// client/src/components/admin/ProductEditor.tsx
// Add / edit a product: details, photos, colours, sizes and a size × colour stock grid.
// Existing SKUs are kept for size/colour pairs that already existed (orders and carts refer to them).
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { sortSizes } from '@/lib/admin';
import { cn } from '@/lib/cn';
import type { AdminCategory, AdminProduct, ProductInput } from '@/types/admin';
import type { ProductColor } from '@/types/product';
import { AdminPageHeader } from './AdminPageHeader';

const PRESETS = [
  { label: 'XS–XL', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
  { label: 'Waist 28–36', sizes: ['28', '30', '32', '34', '36'] },
  { label: 'Kids 2–11Y', sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'] },
  { label: 'One size', sizes: ['One size'] },
];

const detailsSchema = z
  .object({
    title: z.string().trim().min(3, 'At least 3 characters').max(120),
    description: z.string().trim().min(10, 'At least 10 characters').max(4000),
    category: z.string().min(1, 'Choose a category'),
    gender: z.enum(['women', 'men', 'kids', 'unisex']),
    price: z.coerce
      .number({ error: 'Enter a price' })
      .int('Whole taka only')
      .min(1, 'Enter a price'),
    discountPrice: z.union([z.literal(''), z.coerce.number().int('Whole taka only').min(1)]),
    material: z.string().trim().max(60),
    tags: z.string().max(400),
    isFeatured: z.boolean(),
    isActive: z.boolean(),
  })
  .refine((v) => v.discountPrice === '' || v.discountPrice < v.price, {
    message: 'Sale price must be lower than the price',
    path: ['discountPrice'],
  });
type Details = z.input<typeof detailsSchema>;

interface ProductEditorProps {
  initial?: AdminProduct | null;
  categories: AdminCategory[];
  onSubmit: (input: ProductInput) => void;
  isSaving?: boolean;
  serverError?: string | null;
  /** Upload photos → their URLs (Cloudinary). Missing = paste links only. */
  onUpload?: (files: File[]) => Promise<string[]>;
}

const key = (size: string, color: string) => `${size}|${color}`;

export function ProductEditor({
  initial,
  categories,
  onSubmit,
  isSaving,
  serverError,
  onUpload,
}: ProductEditorProps) {
  const ids = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [colors, setColors] = useState<ProductColor[]>(
    initial?.colors ?? [{ name: '', hex: '#c8b8a6' }],
  );
  const [sizes, setSizes] = useState<string[]>(
    sortSizes([...new Set(initial?.variants.map((v) => v.size) ?? [])]),
  );
  const [newSize, setNewSize] = useState('');
  const [stock, setStock] = useState<Record<string, number>>(
    Object.fromEntries((initial?.variants ?? []).map((v) => [key(v.size, v.color), v.stock])),
  );
  const skus = new Map((initial?.variants ?? []).map((v) => [key(v.size, v.color), v.sku]));
  const [gridError, setGridError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Details>({
    resolver: zodResolver(detailsSchema),
    defaultValues: {
      title: initial?.title ?? '',
      description: initial?.description ?? '',
      category: initial?.category?._id ?? '',
      gender: initial?.gender ?? 'women',
      price: initial?.price ?? ('' as unknown as number),
      discountPrice: initial?.discountPrice ?? '',
      material: initial?.material ?? '',
      tags: initial?.tags.join(', ') ?? '',
      isFeatured: initial?.isFeatured ?? false,
      isActive: initial?.isActive ?? true,
    },
  });

  const addSizes = (list: string[]) =>
    setSizes((s) => sortSizes([...new Set([...s, ...list.map((x) => x.trim()).filter(Boolean)])]));
  const namedColors = colors.filter((c) => c.name.trim());

  const upload = async (files: FileList | null) => {
    if (!files?.length || !onUpload) return;
    setImageError(null);
    setUploading(true);
    try {
      const urls = await onUpload([...files].slice(0, 8 - images.length));
      setImages((i) => [...i, ...urls].slice(0, 8));
    } catch (error) {
      setImageError((error as Error).message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };
  const move = (from: number, to: number) =>
    setImages((list) => {
      const next = [...list];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });

  const submit = handleSubmit((d) => {
    const cleanColors = namedColors.map((c) => ({ name: c.name.trim(), hex: c.hex }));
    const names = cleanColors.map((c) => c.name.toLowerCase());
    if (cleanColors.length === 0) return setGridError('Add at least one colour with a name.');
    if (new Set(names).size !== names.length)
      return setGridError('Two colours have the same name.');
    if (sizes.length === 0) return setGridError('Add at least one size.');
    setGridError(null);
    const variants = sizes.flatMap((size) =>
      cleanColors.map((c) => ({
        sku: skus.get(key(size, c.name)),
        size,
        color: c.name,
        stock: Math.max(0, Math.floor(stock[key(size, c.name)] ?? 0)),
      })),
    );
    const parsed = detailsSchema.parse(d);
    onSubmit({
      title: parsed.title,
      description: parsed.description,
      category: parsed.category,
      gender: parsed.gender,
      price: parsed.price,
      discountPrice: parsed.discountPrice === '' ? null : parsed.discountPrice,
      material: parsed.material || undefined,
      tags: parsed.tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 20),
      images,
      colors: cleanColors,
      variants,
      isFeatured: parsed.isFeatured,
      isActive: initial?.isArchived ? false : parsed.isActive,
    });
  });

  const totalStock = sizes.reduce(
    (sum, s) => sum + namedColors.reduce((n, c) => n + (stock[key(s, c.name)] ?? 0), 0),
    0,
  );
  const section = 'border border-line bg-paper p-6';
  const heading = 'mb-5 font-mono text-eyebrow tracking-[0.14em] uppercase';

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div>
        <Link
          to="/admin/products"
          className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          ← All products
        </Link>
        <div className="mt-3">
          <AdminPageHeader
            title={initial ? 'Edit product' : 'Add product'}
            description={
              initial
                ? initial.title
                : 'Fill in the details, add photos, then set stock for each size and colour.'
            }
            actions={
              <>
                {initial && (
                  <Link
                    to={`/product/${initial.slug}`}
                    target="_blank"
                    className="inline-flex h-11 items-center px-4 text-sm underline underline-offset-4"
                  >
                    View in shop
                  </Link>
                )}
                <Button type="submit" isLoading={isSaving}>
                  {isSaving ? 'Saving' : initial ? 'Save changes' : 'Create product'}
                </Button>
              </>
            }
          />
        </div>
      </div>
      {serverError && <Alert>{serverError}</Alert>}

      <section aria-labelledby={`${ids}-details`} className={section}>
        <h2 id={`${ids}-details`} className={heading}>
          Details
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <Input label="Title" error={errors.title?.message} {...register('title')} />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label
              htmlFor={`${ids}-desc`}
              className="block font-mono text-eyebrow text-ink-soft uppercase"
            >
              Description
            </label>
            <textarea
              id={`${ids}-desc`}
              rows={5}
              aria-invalid={errors.description ? true : undefined}
              aria-describedby={errors.description ? `${ids}-desc-err` : undefined}
              className={cn(
                'w-full border bg-paper px-4 py-3 text-sm focus:border-ink focus:outline-none',
                errors.description ? 'border-error' : 'border-line',
              )}
              {...register('description')}
            />
            {errors.description && (
              <p id={`${ids}-desc-err`} className="text-xs text-error">
                {errors.description.message}
              </p>
            )}
          </div>
          <Select
            label="Category"
            placeholder="Choose a category"
            options={categories.map((c) => ({
              value: c._id,
              label: `${c.parent ? `${c.parent.name} › ` : ''}${c.name}`,
            }))}
            error={errors.category?.message}
            {...register('category')}
          />
          <Select
            label="For"
            options={[
              { value: 'women', label: 'Women' },
              { value: 'men', label: 'Men' },
              { value: 'kids', label: 'Kids' },
              { value: 'unisex', label: 'Unisex' },
            ]}
            {...register('gender')}
          />
          <Input
            label="Price (৳)"
            type="number"
            inputMode="numeric"
            min={1}
            error={errors.price?.message}
            {...register('price')}
          />
          <Input
            label="Sale price (৳, optional)"
            type="number"
            inputMode="numeric"
            min={1}
            error={errors.discountPrice?.message}
            {...register('discountPrice')}
          />
          <Input
            label="Material (optional)"
            placeholder="e.g. 100% linen"
            {...register('material')}
          />
          <Input
            label="Tags (optional)"
            placeholder="summer, eid, office"
            hint="Separate with commas. Used by search."
            {...register('tags')}
          />
          <div className="flex flex-wrap gap-6 md:col-span-2">
            {initial?.isArchived ? (
              <p className="w-full border border-line bg-cream px-4 py-3 text-sm text-ink-soft">
                This product is <strong className="text-ink">archived</strong>: it was deleted but
                is kept because orders include it. Restore it from Products → Archived to sell it
                again.
              </p>
            ) : (
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" className="size-4 accent-ink" {...register('isActive')} /> On
                sale (visible in the shop)
              </label>
            )}
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="size-4 accent-ink" {...register('isFeatured')} />{' '}
              Featured on the home page
            </label>
          </div>
        </div>
      </section>

      <section aria-labelledby={`${ids}-photos`} className={section}>
        <h2 id={`${ids}-photos`} className={heading}>
          Photos{' '}
          <span className="normal-case">({images.length}/8 — the first one is the main photo)</span>
        </h2>
        {imageError && <Alert className="mb-4">{imageError}</Alert>}
        <ul className="flex flex-wrap gap-3">
          {images.map((src, i) => (
            <li key={src} className="relative w-28">
              <img
                src={src}
                alt={`Photo ${i + 1}`}
                className="aspect-[3/4] w-full border border-line object-cover"
              />
              <div className="mt-1 flex justify-between">
                <button
                  type="button"
                  aria-label={`Move photo ${i + 1} left`}
                  disabled={i === 0}
                  onClick={() => move(i, i - 1)}
                  className="p-1 disabled:opacity-30"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => setImages((l) => l.filter((_, j) => j !== i))}
                  className="p-1 hover:text-error"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Move photo ${i + 1} right`}
                  disabled={i === images.length - 1}
                  onClick={() => move(i, i + 1)}
                  className="p-1 disabled:opacity-30"
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
          {images.length < 8 && onUpload && (
            <li>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                className="grid aspect-[3/4] w-28 place-items-center border border-dashed border-taupe text-sm text-ink-soft hover:border-ink disabled:opacity-60"
              >
                <span className="flex flex-col items-center gap-1">
                  <ImagePlus className="size-5" aria-hidden="true" />
                  {uploading ? 'Uploading…' : 'Upload'}
                </span>
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={(e) => void upload(e.target.files)}
              />
            </li>
          )}
        </ul>
        {images.length < 8 && (
          <div className="mt-4 flex max-w-xl gap-2">
            <label htmlFor={`${ids}-url`} className="sr-only">
              Image link
            </label>
            <input
              id={`${ids}-url`}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="…or paste an image link (https://…)"
              className="h-10 flex-1 border border-line bg-paper px-3 text-sm focus:border-ink focus:outline-none"
            />
            <Button
              variant="outline"
              onClick={() => {
                if (/^https:\/\/\S+$/.test(imageUrl.trim())) {
                  setImages((l) => [...l, imageUrl.trim()]);
                  setImageUrl('');
                  setImageError(null);
                } else setImageError('Paste a full https:// image link.');
              }}
            >
              Add link
            </Button>
          </div>
        )}
      </section>

      <section aria-labelledby={`${ids}-stock`} className={section}>
        <h2 id={`${ids}-stock`} className={heading}>
          Colours, sizes &amp; stock <span className="normal-case">({totalStock} pieces)</span>
        </h2>
        {gridError && <Alert className="mb-4">{gridError}</Alert>}

        <h3 className="mb-2 text-sm font-medium">Colours</h3>
        <ul className="mb-6 space-y-2">
          {colors.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`${ids}-hex-${i}`}>
                Colour {i + 1} swatch
              </label>
              <input
                id={`${ids}-hex-${i}`}
                type="color"
                value={c.hex}
                onChange={(e) =>
                  setColors((l) => l.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))
                }
                className="h-10 w-12 cursor-pointer border border-line bg-paper p-1"
              />
              <label className="sr-only" htmlFor={`${ids}-cname-${i}`}>
                Colour {i + 1} name
              </label>
              <input
                id={`${ids}-cname-${i}`}
                value={c.name}
                maxLength={30}
                onChange={(e) => {
                  const name = e.target.value;
                  // keep the stock numbers when a colour is renamed
                  setStock((s) =>
                    Object.fromEntries(
                      Object.entries(s).map(([k, v]) => {
                        const [size, color] = k.split('|');
                        return [color === c.name ? key(size, name) : k, v];
                      }),
                    ),
                  );
                  setColors((l) => l.map((x, j) => (j === i ? { ...x, name } : x)));
                }}
                placeholder="Colour name, e.g. Ivory"
                className="h-10 w-56 border border-line bg-paper px-3 text-sm focus:border-ink focus:outline-none"
              />
              {colors.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove colour ${c.name || i + 1}`}
                  onClick={() => setColors((l) => l.filter((_, j) => j !== i))}
                  className="p-2 hover:text-error"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
        {colors.length < 12 && (
          <Button
            variant="ghost"
            onClick={() => setColors((l) => [...l, { name: '', hex: '#888888' }])}
          >
            <Plus className="size-4" aria-hidden="true" /> Add colour
          </Button>
        )}

        <h3 className="mt-6 mb-2 text-sm font-medium">Sizes</h3>
        <div className="flex flex-wrap items-center gap-2">
          {sizes.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 border border-line bg-cream px-3 py-1 text-sm"
            >
              {s}
              <button
                type="button"
                aria-label={`Remove size ${s}`}
                onClick={() => setSizes((l) => l.filter((x) => x !== s))}
                className="hover:text-error"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
          <label htmlFor={`${ids}-size`} className="sr-only">
            New size
          </label>
          <input
            id={`${ids}-size`}
            value={newSize}
            maxLength={10}
            onChange={(e) => setNewSize(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSizes([newSize]);
                setNewSize('');
              }
            }}
            placeholder="Add size + Enter"
            className="h-9 w-36 border border-line bg-paper px-3 text-sm focus:border-ink focus:outline-none"
          />
        </div>
        <p className="mt-2 flex flex-wrap gap-2 text-xs text-ink-soft">
          Quick add:
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => addSizes(p.sizes)}
              className="underline underline-offset-4 hover:text-ink"
            >
              {p.label}
            </button>
          ))}
        </p>

        {sizes.length > 0 && namedColors.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="text-sm">
              <caption className="sr-only">Stock per size and colour</caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="px-2 py-2 text-left font-mono text-[0.6875rem] font-normal text-ink-soft uppercase"
                  >
                    Colour \ Size
                  </th>
                  {sizes.map((s) => (
                    <th key={s} scope="col" className="px-2 py-2 font-mono text-xs font-normal">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {namedColors.map((c) => (
                  <tr key={c.name}>
                    <th scope="row" className="px-2 py-1 text-left font-normal whitespace-nowrap">
                      <span
                        className="mr-2 inline-block size-3 rounded-pill border border-line align-middle"
                        style={{ backgroundColor: c.hex }}
                        aria-hidden="true"
                      />
                      {c.name}
                    </th>
                    {sizes.map((s) => (
                      <td key={s} className="px-1 py-1">
                        <input
                          type="number"
                          min={0}
                          inputMode="numeric"
                          aria-label={`Stock for ${c.name}, size ${s}`}
                          value={stock[key(s, c.name)] ?? 0}
                          onChange={(e) =>
                            setStock((st) => ({
                              ...st,
                              [key(s, c.name)]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className={cn(
                            'h-9 w-16 border bg-paper px-2 text-right font-mono text-sm focus:border-ink focus:outline-none',
                            (stock[key(s, c.name)] ?? 0) === 0
                              ? 'border-line text-muted'
                              : 'border-taupe',
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted">0 = sold out (shown crossed out in the shop).</p>
          </div>
        )}
      </section>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSaving}>
          {isSaving ? 'Saving' : initial ? 'Save changes' : 'Create product'}
        </Button>
      </div>
    </form>
  );
}
