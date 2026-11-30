// client/src/mocks/products.ts
// Mock catalogue for the home page until the Product API (WEB-4) exists.
// To preview real photos: put files in client/public/images/products/
// and list them in `images`, e.g. images: ['/images/products/linen-shirt-1.jpg'].
import type { ProductSummary } from '@/types/product';

const cat = (name: string) => ({ _id: name.toLowerCase(), name, slug: name.toLowerCase() });
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

export const mockProducts: ProductSummary[] = [
  {
    _id: 'p1',
    title: 'The Column Dress',
    slug: 'the-column-dress',
    price: 6800,
    images: [],
    colors: [
      { name: 'Ivory', hex: '#efe9dd' },
      { name: 'Ink', hex: '#121110' },
    ],
    material: 'Organic cotton',
    category: cat('Dresses'),
    createdAt: daysAgo(2),
    tone: 'cream',
  },
  {
    _id: 'p2',
    title: 'Washed Linen Overshirt',
    slug: 'washed-linen-overshirt',
    price: 4250,
    images: [],
    colors: [
      { name: 'Sand', hex: '#d8c7ab' },
      { name: 'Olive', hex: '#8f8c6e' },
    ],
    material: 'Linen',
    category: cat('Shirts'),
    createdAt: daysAgo(4),
    tone: 'sand',
  },
  {
    _id: 'p3',
    title: 'Structured Tote',
    slug: 'structured-tote',
    price: 9500,
    discountPrice: 7600,
    images: [],
    colors: [{ name: 'Tan', hex: '#a8764a' }],
    material: 'Full-grain leather',
    category: cat('Bags'),
    createdAt: daysAgo(30),
    tone: 'clay',
  },
  {
    _id: 'p4',
    title: 'Tailored Wide Trouser',
    slug: 'tailored-wide-trouser',
    price: 3900,
    images: [],
    colors: [
      { name: 'Stone', hex: '#bdb5a9' },
      { name: 'Ink', hex: '#121110' },
    ],
    material: 'Cotton twill',
    category: cat('Trousers'),
    createdAt: daysAgo(5),
    tone: 'stone',
  },
  {
    _id: 'p5',
    title: 'Embroidered Panjabi',
    slug: 'embroidered-panjabi',
    price: 5200,
    images: [],
    colors: [
      { name: 'Ivory', hex: '#efe9dd' },
      { name: 'Olive', hex: '#8f8c6e' },
    ],
    material: 'Cotton silk',
    category: cat('Panjabi'),
    createdAt: daysAgo(1),
    tone: 'taupe',
  },
  {
    _id: 'p6',
    title: 'Leather Penny Loafer',
    slug: 'leather-penny-loafer',
    price: 7400,
    images: [],
    colors: [{ name: 'Chestnut', hex: '#7a4a2a' }],
    material: 'Calf leather',
    category: cat('Shoes'),
    createdAt: daysAgo(40),
    tone: 'clay',
  },
  {
    _id: 'p7',
    title: 'Cotton Three-piece',
    slug: 'cotton-three-piece',
    price: 4800,
    discountPrice: 3850,
    images: [],
    colors: [
      { name: 'Blush', hex: '#e8c7bf' },
      { name: 'Sage', hex: '#a9ae93' },
    ],
    material: 'Lawn cotton',
    category: cat('Kurtis'),
    createdAt: daysAgo(20),
    tone: 'olive',
  },
  {
    _id: 'p8',
    title: 'Belted Trench Coat',
    slug: 'belted-trench-coat',
    price: 12500,
    images: [],
    colors: [{ name: 'Camel', hex: '#b89567' }],
    material: 'Water-repellent cotton',
    category: cat('Outerwear'),
    createdAt: daysAgo(60),
    tone: 'sand',
  },
  {
    _id: 'p9',
    title: 'Fine-knit Polo',
    slug: 'fine-knit-polo',
    price: 2900,
    images: [],
    colors: [
      { name: 'Cream', hex: '#efe6d6' },
      { name: 'Navy', hex: '#26324a' },
      { name: 'Ink', hex: '#121110' },
    ],
    material: 'Merino blend',
    category: cat('T-shirts & Polos'),
    createdAt: daysAgo(12),
    tone: 'cream',
  },
  {
    _id: 'p10',
    title: 'Minimal Leather Watch',
    slug: 'minimal-leather-watch',
    price: 8900,
    images: [],
    colors: [{ name: 'Black', hex: '#121110' }],
    material: 'Steel & leather',
    category: cat('Watches'),
    createdAt: daysAgo(15),
    tone: 'stone',
  },
];

/** The 5 newest products (the first one gets the large slot) */
export const weeklyEdit = [...mockProducts]
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  .slice(0, 5);
export const bestSellers = [...mockProducts].reverse().slice(0, 8);

export const homeCategories = [
  { name: 'Women', href: '/shop?gender=women', count: 160, tone: 'clay', icon: 'dress' },
  { name: 'Men', href: '/shop?gender=men', count: 120, tone: 'stone', icon: 'shirt' },
  { name: 'Panjabi', href: '/shop?category=panjabi', count: 45, tone: 'taupe', icon: 'shirt' },
  { name: 'Bags', href: '/shop?category=bags', count: 60, tone: 'sand', icon: 'bag' },
  { name: 'Shoes', href: '/shop?category=shoes', count: 80, tone: 'olive', icon: 'shoe' },
  { name: 'Watches', href: '/shop?category=watches', count: 30, tone: 'cream', icon: 'watch' },
] as const;
