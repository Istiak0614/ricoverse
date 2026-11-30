// client/src/types/product.ts
// PROPOSED shape for the Product API (WEB-4). Backend: please match these field names
// in product.interface.ts and docs/api-contract.md, or tell Frontend what changed.

export type Gender = 'women' | 'men' | 'kids' | 'unisex';

export interface ProductColor {
  name: string; // "Ink"
  hex: string; // "#121110"
}

export interface ProductVariant {
  sku: string;
  size: string; // "M", "38"
  color: string; // matches ProductColor.name
  stock: number;
}

export interface CategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  description: string;
  /** Whole taka */
  price: number;
  /** Sale price in whole taka, if discounted */
  discountPrice?: number;
  category: CategoryRef;
  gender: Gender;
  material?: string;
  tags: string[];
  /** Image URLs (Cloudinary). First = main, second = shown on hover. */
  images: string[];
  colors: ProductColor[];
  variants: ProductVariant[];
  ratingAvg: number;
  ratingCount: number;
  isFeatured: boolean;
  createdAt: string;
}

/** The fields a product card needs (lists, grids, carousels) */
export type ProductSummary = Pick<
  Product,
  | '_id'
  | 'title'
  | 'slug'
  | 'price'
  | 'discountPrice'
  | 'images'
  | 'colors'
  | 'material'
  | 'category'
  | 'createdAt'
> & {
  /** Placeholder colour while there is no photo (mock data only) */
  tone?: 'clay' | 'stone' | 'olive' | 'sand' | 'taupe' | 'cream';
};
