// client/src/mocks/products.ts
// Mock catalogue shaped exactly like the Product API (docs/api-contract.md).
// Frontend uses it to build pages without the server; Integration swaps it for React Query hooks.
// To preview real photos: put files in client/public/images/products/ and list them in `images`.
import type {
  FilterOptions,
  Gender,
  Product,
  ProductSummary,
  SearchSuggestions,
} from '@/types/product';

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const cat = (name: string, slug = name.toLowerCase()) => ({ _id: `cat-${slug}`, name, slug });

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
  images: [],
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
    title: 'The Column Dress',
    price: 6800,
    category: cat('Dresses'),
    gender: 'women',
    material: 'Organic cotton',
    colors: [
      ['Ivory', '#efe9dd'],
      ['Ink', '#121110'],
    ],
    daysAgo: 1,
    tone: 'cream',
    rating: [4.8, 31],
  }),
  make({
    id: 'p2',
    title: 'Washed Linen Overshirt',
    price: 4250,
    category: cat('Shirts'),
    gender: 'men',
    material: 'Linen',
    colors: [
      ['Sand', '#d8c7ab'],
      ['Olive', '#8f8c6e'],
    ],
    daysAgo: 2,
    tone: 'sand',
  }),
  make({
    id: 'p3',
    title: 'Structured Tote',
    price: 9500,
    discountPrice: 7600,
    category: cat('Bags'),
    gender: 'unisex',
    material: 'Full-grain leather',
    colors: [['Tan', '#a8764a']],
    daysAgo: 30,
    tone: 'clay',
  }),
  make({
    id: 'p4',
    title: 'Tailored Wide Trouser',
    price: 3900,
    category: cat('Trousers'),
    gender: 'women',
    material: 'Cotton twill',
    colors: [
      ['Stone', '#bdb5a9'],
      ['Ink', '#121110'],
    ],
    daysAgo: 4,
    tone: 'stone',
  }),
  make({
    id: 'p5',
    title: 'Embroidered Panjabi',
    price: 5200,
    category: cat('Panjabi'),
    gender: 'men',
    material: 'Cotton silk',
    colors: [
      ['Ivory', '#efe9dd'],
      ['Olive', '#8f8c6e'],
    ],
    daysAgo: 3,
    tone: 'taupe',
    rating: [4.9, 76],
  }),
  make({
    id: 'p6',
    title: 'Leather Penny Loafer',
    price: 7400,
    category: cat('Shoes'),
    gender: 'men',
    material: 'Calf leather',
    colors: [['Chestnut', '#7a4a2a']],
    daysAgo: 40,
    tone: 'clay',
  }),
  make({
    id: 'p7',
    title: 'Cotton Three-piece',
    price: 4800,
    discountPrice: 3850,
    category: cat('Kurtis & Three-piece', 'kurtis'),
    gender: 'women',
    material: 'Lawn cotton',
    colors: [
      ['Blush', '#e8c7bf'],
      ['Sage', '#a9ae93'],
    ],
    daysAgo: 20,
    tone: 'olive',
  }),
  make({
    id: 'p8',
    title: 'Belted Trench Coat',
    price: 12500,
    category: cat('Outerwear'),
    gender: 'women',
    material: 'Water-repellent cotton',
    colors: [['Camel', '#b89567']],
    daysAgo: 60,
    tone: 'sand',
  }),
  make({
    id: 'p9',
    title: 'Fine-knit Polo',
    price: 2900,
    category: cat('T-shirts & Polos', 'tshirts'),
    gender: 'men',
    material: 'Merino blend',
    colors: [
      ['Cream', '#efe6d6'],
      ['Navy', '#26324a'],
      ['Ink', '#121110'],
    ],
    daysAgo: 12,
    tone: 'cream',
  }),
  make({
    id: 'p10',
    title: 'Minimal Leather Watch',
    price: 8900,
    category: cat('Watches'),
    gender: 'unisex',
    material: 'Steel & leather',
    colors: [['Black', '#121110']],
    daysAgo: 15,
    tone: 'stone',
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
  const sizes = ['Bags', 'Watches'].includes(summary.category.name)
    ? ['One size']
    : summary.category.name === 'Shoes'
      ? ['39', '40', '41', '42', '43']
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

export const homeCategories = [
  { name: 'Women', href: '/shop?gender=women', count: 160, tone: 'clay', icon: 'dress' },
  { name: 'Men', href: '/shop?gender=men', count: 120, tone: 'stone', icon: 'shirt' },
  { name: 'Panjabi', href: '/shop?category=panjabi', count: 45, tone: 'taupe', icon: 'shirt' },
  { name: 'Bags', href: '/shop?category=bags', count: 60, tone: 'sand', icon: 'bag' },
  { name: 'Shoes', href: '/shop?category=shoes', count: 80, tone: 'olive', icon: 'shoe' },
  { name: 'Watches', href: '/shop?category=watches', count: 30, tone: 'cream', icon: 'watch' },
] as const;

/** Mock of GET /products/filters (shape from docs/api-contract.md) */
export const mockFilterOptions: FilterOptions = {
  categories: [
    { _id: 'cat-dresses', name: 'Dresses', slug: 'dresses', count: 2 },
    { _id: 'cat-shirts', name: 'Shirts', slug: 'shirts', count: 3 },
    { _id: 'cat-bags', name: 'Bags', slug: 'bags', count: 2 },
    { _id: 'cat-shoes', name: 'Shoes', slug: 'shoes', count: 2 },
    { _id: 'cat-panjabi', name: 'Panjabi', slug: 'panjabi', count: 2 },
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '40', '41', '42', 'One size'].map((value, i) => ({
    value,
    count: [7, 13, 13, 13, 13, 6, 2, 2, 2, 6][i],
  })),
  colors: [
    { name: 'Ivory', hex: '#efe9dd', count: 5 },
    { name: 'Ink', hex: '#121110', count: 5 },
    { name: 'Tan', hex: '#a8764a', count: 4 },
    { name: 'Olive', hex: '#8f8c6e', count: 4 },
    { name: 'Sand', hex: '#d8c7ab', count: 3 },
    { name: 'Navy', hex: '#26324a', count: 2 },
  ],
  price: { min: 1440, max: 12500 },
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
