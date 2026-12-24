// client/src/mocks/products.ts
// Mock catalogue shaped exactly like the Product API (docs/api-contract.md).
// Frontend uses it to build pages without the server; Integration swaps it for React Query hooks.
// Same 12 products and Pexels photos as the server seed (server/src/scripts/seedCatalog.ts).
import type {
  FilterOptions,
  Gender,
  Product,
  ProductSummary,
  SearchSuggestions,
} from '@/types/product';
import { pexelsPhoto } from '@/lib/photos';

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const cat = (name: string, slug: string) => ({ _id: `cat-${slug}`, name, slug });

interface MockInput {
  id: string;
  title: string;
  price: number;
  discountPrice?: number;
  category: ReturnType<typeof cat>;
  gender: Gender;
  material: string;
  colors: [string, string][];
  daysAgo: number;
  tone: ProductSummary['tone'];
  photos: number[];
  rating?: [number, number];
}

const make = (m: MockInput): ProductSummary => ({
  _id: m.id,
  title: m.title,
  slug: m.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  price: m.price,
  discountPrice: m.discountPrice ?? null,
  finalPrice: m.discountPrice ?? m.price,
  category: m.category,
  gender: m.gender,
  material: m.material,
  tags: [],
  images: m.photos.map((id) => pexelsPhoto(id, 900)),
  colors: m.colors.map(([name, hex]) => ({ name, hex })),
  totalStock: 20,
  ratingAvg: m.rating?.[0] ?? 4.6,
  ratingCount: m.rating?.[1] ?? 24,
  isFeatured: false,
  createdAt: daysAgo(m.daysAgo),
  tone: m.tone,
});

export const mockProducts: ProductSummary[] = [
  make({
    id: 'p1',
    title: 'Washed Linen Column Dress',
    price: 6800,
    category: cat('Dresses', 'women-dresses'),
    gender: 'women',
    material: 'Washed linen',
    colors: [
      ['Stone Grey', '#9a968f'],
      ['Sand', '#d8c7ab'],
    ],
    daysAgo: 1,
    tone: 'stone',
    photos: [15233095, 8190290],
  }),
  make({
    id: 'p2',
    title: 'Classic Oxford Shirt',
    price: 2950,
    category: cat('Shirts', 'men-shirts'),
    gender: 'men',
    material: 'Cotton oxford',
    colors: [['White', '#f6f6f3']],
    daysAgo: 2,
    tone: 'cream',
    photos: [14072176, 34946642],
  }),
  make({
    id: 'p3',
    title: 'Kids Plaid Cotton Shirt',
    price: 1450,
    category: cat('Shirts', 'kids-shirts'),
    gender: 'kids',
    material: 'Brushed cotton',
    colors: [['Navy & Red Check', '#3b4a6b']],
    daysAgo: 3,
    tone: 'sand',
    photos: [8421900, 8421895],
  }),
  make({
    id: 'p4',
    title: 'Chikankari Cotton Kurti',
    price: 3400,
    discountPrice: 2900,
    category: cat('Kurtis & Three-piece', 'women-kurtis'),
    gender: 'women',
    material: 'Cotton voile',
    colors: [
      ['White', '#f4f1ea'],
      ['Pistachio', '#bfcfa8'],
    ],
    daysAgo: 4,
    tone: 'taupe',
    photos: [28512776, 28512787],
  }),
  make({
    id: 'p5',
    title: 'Piqué Cotton Polo',
    price: 1850,
    category: cat('T-shirts & Polos', 'men-tshirts'),
    gender: 'men',
    material: 'Cotton piqué',
    colors: [['Heather Grey', '#8d8f91']],
    daysAgo: 5,
    tone: 'stone',
    photos: [39317887, 39317888],
  }),
  make({
    id: 'p6',
    title: 'Relaxed Linen Shirt',
    price: 3200,
    category: cat('Tops & Shirts', 'women-tops'),
    gender: 'women',
    material: 'Linen',
    colors: [['White', '#f6f4ef']],
    daysAgo: 6,
    tone: 'cream',
    photos: [37166938],
  }),
  make({
    id: 'p7',
    title: 'Kids Everyday Crew Tee',
    price: 650,
    category: cat('T-shirts', 'kids-tshirts'),
    gender: 'kids',
    material: 'Organic cotton jersey',
    colors: [
      ['White', '#f7f7f5'],
      ['Black', '#1a1a1a'],
    ],
    daysAgo: 7,
    tone: 'sand',
    photos: [4720383, 32071161],
  }),
  make({
    id: 'p8',
    title: 'Stretch Cotton Chinos',
    price: 3400,
    discountPrice: 2990,
    category: cat('Trousers & Chinos', 'men-trousers'),
    gender: 'men',
    material: 'Cotton twill with stretch',
    colors: [['Sand', '#cdb48f']],
    daysAgo: 8,
    tone: 'clay',
    photos: [18817925, 15471821],
  }),
  make({
    id: 'p9',
    title: 'Botanical Print Wide-Leg Trousers',
    price: 3600,
    category: cat('Trousers', 'women-trousers'),
    gender: 'women',
    material: 'Viscose crepe',
    colors: [
      ['Sage Floral', '#a9b8a4'],
      ['Rose Floral', '#e8c8c0'],
    ],
    daysAgo: 9,
    tone: 'olive',
    photos: [39457696, 39457509],
  }),
  make({
    id: 'p10',
    title: 'Girls Lace Party Dress',
    price: 2400,
    category: cat('Dresses', 'kids-dresses'),
    gender: 'kids',
    material: 'Cotton lace',
    colors: [['Sunshine Yellow', '#f2c94c']],
    daysAgo: 10,
    tone: 'clay',
    photos: [32624873],
  }),
  make({
    id: 'p11',
    title: 'Check Wool-blend Overshirt',
    price: 5200,
    category: cat('Outerwear', 'men-outerwear'),
    gender: 'men',
    material: 'Wool blend',
    colors: [['Grey Check', '#8b8782']],
    daysAgo: 12,
    tone: 'taupe',
    photos: [17580087],
  }),
  make({
    id: 'p12',
    title: 'Kids Knit Joggers',
    price: 1350,
    category: cat('Trousers', 'kids-trousers'),
    gender: 'kids',
    material: 'Soft cotton knit',
    colors: [['Oat', '#cdb59a']],
    daysAgo: 14,
    tone: 'clay',
    photos: [5560026],
  }),
];

/** The 5 newest products (the first one gets the large slot) */
export const weeklyEdit = [...mockProducts]
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  .slice(0, 5);
export const bestSellers = [...mockProducts].reverse().slice(0, 8);

/** A full product (detail page) built from a mock summary, with sizes and stock */
export const getMockProduct = (slug: string): Product | undefined => {
  const summary = mockProducts.find((p) => p.slug === slug);
  if (!summary) return undefined;
  const sizes =
    summary.gender === 'kids'
      ? ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y']
      : summary.gender === 'men'
        ? ['S', 'M', 'L', 'XL', 'XXL']
        : ['XS', 'S', 'M', 'L', 'XL'];
  const stockPattern = [0, 3, 8, 12, 2];
  return {
    ...summary,
    description:
      'Cut from natural fibres and finished by hand in our Dhaka studio. A relaxed, easy shape that works from morning to evening — designed to be worn for years, not seasons.',
    tags: [],
    variants: summary.colors.flatMap((color, ci) =>
      sizes.map((size, si) => ({
        sku: `${summary.slug}-${color.name}-${size}`.toUpperCase(),
        size,
        color: color.name,
        stock: stockPattern[(si + ci) % stockPattern.length],
      })),
    ),
  };
};

/** Mock of GET /products/filters (shape from docs/api-contract.md) */
export const mockFilterOptions: FilterOptions = {
  categories: [
    { _id: 'cat-women-dresses', name: 'Women · Dresses', slug: 'women-dresses', count: 1 },
    { _id: 'cat-women-kurtis', name: 'Kurtis & Three-piece', slug: 'women-kurtis', count: 1 },
    { _id: 'cat-men-shirts', name: 'Men · Shirts', slug: 'men-shirts', count: 1 },
    { _id: 'cat-kids-shirts', name: 'Kids · Shirts', slug: 'kids-shirts', count: 1 },
    { _id: 'cat-kids-dresses', name: 'Kids · Dresses', slug: 'kids-dresses', count: 1 },
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2-3Y', '4-5Y', '6-7Y'].map((value, i) => ({
    value,
    count: [4, 8, 8, 8, 8, 4, 4, 4, 4][i],
  })),
  colors: [
    { name: 'White', hex: '#f6f4ef', count: 4 },
    { name: 'Sand', hex: '#d8c7ab', count: 2 },
    { name: 'Heather Grey', hex: '#8d8f91', count: 1 },
    { name: 'Pistachio', hex: '#bfcfa8', count: 1 },
    { name: 'Black', hex: '#1a1a1a', count: 1 },
  ],
  price: { min: 650, max: 6800 },
};

/** Mock of GET /products/suggestions?q= — filters the mock catalogue by title */
export const getMockSuggestions = (query: string): SearchSuggestions | undefined => {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return undefined;
  return {
    products: mockProducts.filter((p) => p.title.toLowerCase().includes(q)).slice(0, 6),
    categories: mockFilterOptions.categories
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 4),
  };
};
