// server/src/modules/product/product.validation.ts
import { z } from 'zod';
import { objectId, queryBoolean, taka } from '../../utils/zod';
import { GENDERS, PRODUCT_SORT_KEYS } from './product.constant';

const color = z.object({
  name: z.string().trim().min(1, 'Colour name is required').max(30),
  hex: z.string().regex(/^#[0-9a-f]{6}$/i, 'Colour must be a hex code like #1a2b3c'),
});

const variant = z.object({
  sku: z.string().trim().max(40).optional(), // generated when missing
  size: z.string().trim().min(1, 'Size is required').max(10),
  color: z.string().trim().min(1, 'Variant colour is required'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
});

const productFields = z.object({
  title: z.string({ error: 'Title is required' }).trim().min(3).max(120),
  description: z.string({ error: 'Description is required' }).trim().min(10).max(4000),
  price: taka('Price'),
  discountPrice: taka('Discount price').nullable().optional(),
  category: objectId('category'),
  gender: z.enum(GENDERS),
  material: z.string().trim().max(60).optional(),
  tags: z.array(z.string().trim().toLowerCase().min(1).max(30)).max(20).default([]),
  images: z.array(z.url('Each image must be a URL')).max(8, 'At most 8 images').default([]),
  colors: z.array(color).min(1, 'Add at least one colour').max(12),
  variants: z.array(variant).min(1, 'Add at least one size/colour variant').max(100),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

type ProductFields = z.infer<typeof productFields>;

// Rules that need several fields at once
const checkProduct = (p: Partial<ProductFields>, ctx: z.RefinementCtx) => {
  if (p.discountPrice != null && p.price != null && p.discountPrice >= p.price) {
    ctx.addIssue({
      code: 'custom',
      path: ['discountPrice'],
      message: 'Discount price must be lower than the price',
    });
  }
  if (p.variants && p.colors) {
    const colorNames = new Set(p.colors.map((c) => c.name.toLowerCase()));
    const seen = new Set<string>();
    p.variants.forEach((v, i) => {
      if (!colorNames.has(v.color.toLowerCase())) {
        ctx.addIssue({
          code: 'custom',
          path: ['variants', i, 'color'],
          message: `"${v.color}" is not in the product's colours`,
        });
      }
      const key = `${v.size}|${v.color}`.toLowerCase();
      if (seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: ['variants', i],
          message: `Duplicate variant ${v.size} / ${v.color}`,
        });
      }
      seen.add(key);
    });
  }
};

const create = z.object({ body: productFields.superRefine(checkProduct) });

const update = z.object({
  params: z.object({ id: objectId('product id') }),
  body: productFields.partial().superRefine(checkProduct),
});

/** GET /products query string. Unknown keys are ignored. */
const listQuery = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().toLowerCase().max(80).optional(), // category slug
  gender: z.enum(GENDERS).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  size: z.string().trim().max(10).optional(),
  color: z.string().trim().max(30).optional(),
  tag: z.string().trim().toLowerCase().max(30).optional(),
  sale: queryBoolean.optional(),
  inStock: queryBoolean.optional(),
  featured: queryBoolean.optional(),
  sort: z.enum(PRODUCT_SORT_KEYS).optional(),
  page: z.coerce.number().int().min(1).max(10_000).optional(),
  limit: z.coerce.number().int().min(1).max(48).optional(),
});

export const ProductValidation = { create, update, listQuery };
export type CreateProductInput = z.infer<typeof create>['body'];
export type UpdateProductInput = z.infer<typeof update>['body'];
export type ProductListQuery = z.infer<typeof listQuery>;
