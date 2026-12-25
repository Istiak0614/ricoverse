// client/src/types/product.ts
// Mirrors the Product API in docs/api-contract.md (WEB-4).

export type Gender = 'women' | 'men' | 'kids' | 'unisex';

export type ProductSort = 'newest' | 'popular' | 'price_asc' | 'price_desc' | 'rating';

export interface ProductColor {
  name: string; // "Ink"
  hex: string; // "#121110"
}

export interface ProductVariant {
  sku: string;
  size: string; // "M", "38", "One size"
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
  discountPrice?: number | null;
  /** discountPrice ?? price (calculated by the server) */
  finalPrice: number;
  category: CategoryRef;
  gender: Gender;
  material?: string;
  tags: string[];
  /** Image URLs (Cloudinary). First = main, second = shown on hover. */
  images: string[];
  colors: ProductColor[];
  variants: ProductVariant[];
  totalStock: number;
  ratingAvg: number;
  ratingCount: number;
  isFeatured: boolean;
  createdAt: string;
}

/** List responses leave out description and variants */
export type ProductSummary = Omit<Product, 'description' | 'variants'> & {
  /** Placeholder colour while there is no photo (mock data only) */
  tone?: 'clay' | 'stone' | 'olive' | 'sand' | 'taupe' | 'cream';
};

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  parent?: CategoryRef | null;
  sortOrder: number;
}

/** Query string accepted by GET /products */
export interface ProductListParams {
  search?: string;
  category?: string;
  gender?: Gender;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  tag?: string;
  sale?: boolean;
  inStock?: boolean;
  featured?: boolean;
  /** Exact products, comma-separated slugs ("Recently viewed", CR-3) */
  slugs?: string;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

/** GET /products/filters — options for the filter sidebar, with product counts */
export interface FilterOptions {
  categories: { _id: string; name: string; slug: string; count: number }[];
  sizes: { value: string; count: number }[];
  colors: { name: string; hex: string; count: number }[];
  price: { min: number; max: number };
}

/** GET /products/suggestions?q= */
export interface SearchSuggestions {
  products: Pick<
    ProductSummary,
    '_id' | 'title' | 'slug' | 'price' | 'discountPrice' | 'finalPrice' | 'images' | 'category'
  >[];
  categories: CategoryRef[];
}
