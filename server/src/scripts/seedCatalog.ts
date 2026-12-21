// server/src/scripts/seedCatalog.ts
// Fills an EMPTY development database with categories and sample products.
//   npm run seed:catalog            add anything that's missing (safe to run again)
//   npm run seed:catalog -- --reset delete ALL products and categories first (dev only)
// Product images are left empty: the shop shows soft placeholders until real photos are uploaded.
import mongoose from 'mongoose';
import { config } from '../config';
import { connectDB } from '../config/db';
import { Category } from '../modules/category/category.model';
import type { Gender } from '../modules/product/product.constant';
import { Product } from '../modules/product/product.model';
import { slugify } from '../utils/slugify';

const categoryTree = [
  {
    name: 'Clothing',
    slug: 'clothing',
    children: [
      ['Dresses', 'dresses'],
      ['Tops & Shirts', 'tops'],
      ['Kurtis & Three-piece', 'kurtis'],
      ['Shirts', 'shirts'],
      ['Panjabi', 'panjabi'],
      ['T-shirts & Polos', 'tshirts'],
      ['Trousers', 'trousers'],
      ['Outerwear', 'outerwear'],
    ],
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    children: [
      ['Bags', 'bags'],
      ['Shoes', 'shoes'],
      ['Watches', 'watches'],
      ['Sunglasses', 'sunglasses'],
      ['Jewellery', 'jewellery'],
      ['Scarves', 'scarves'],
      ['Belts & Wallets', 'leather'],
    ],
  },
] as const;

type Seed = {
  title: string;
  category: string;
  gender: Gender;
  price: number;
  discountPrice?: number;
  material: string;
  colors: [string, string][];
  sizes: string[];
  tags?: string[];
  sold: number;
  rating: [number, number];
  daysAgo: number;
  featured?: boolean;
  description: string;
};

const CLOTHING = ['XS', 'S', 'M', 'L', 'XL'];
const MENS = ['S', 'M', 'L', 'XL', 'XXL'];
const SHOES = ['38', '39', '40', '41', '42', '43'];
const ONE = ['One size'];

const products: Seed[] = [
  {
    title: 'The Column Dress',
    category: 'dresses',
    gender: 'women',
    price: 6800,
    material: 'Organic cotton',
    colors: [
      ['Ivory', '#efe9dd'],
      ['Ink', '#121110'],
    ],
    sizes: CLOTHING,
    tags: ['eid', 'work'],
    sold: 42,
    rating: [4.8, 31],
    daysAgo: 1,
    featured: true,
    description:
      'A fluid column silhouette in heavyweight organic cotton. Fully lined, with a hidden back zip and side pockets. Designed to move from a weekday to an Eid dinner.',
  },
  {
    title: 'Washed Linen Overshirt',
    category: 'shirts',
    gender: 'men',
    price: 4250,
    material: 'Linen',
    colors: [
      ['Sand', '#d8c7ab'],
      ['Olive', '#8f8c6e'],
    ],
    sizes: MENS,
    tags: ['linen'],
    sold: 88,
    rating: [4.7, 54],
    daysAgo: 2,
    featured: true,
    description:
      'Garment-washed linen that is soft from the first wear. Relaxed fit, two chest pockets and horn buttons. Wear it open over a tee or buttoned as a shirt.',
  },
  {
    title: 'Embroidered Panjabi',
    category: 'panjabi',
    gender: 'men',
    price: 5200,
    material: 'Cotton silk',
    colors: [
      ['Ivory', '#efe9dd'],
      ['Olive', '#8f8c6e'],
    ],
    sizes: MENS,
    tags: ['eid'],
    sold: 120,
    rating: [4.9, 76],
    daysAgo: 3,
    featured: true,
    description:
      'Cotton-silk panjabi with tonal hand embroidery at the placket. Straight cut, side slits and a soft mandarin collar.',
  },
  {
    title: 'Tailored Wide Trouser',
    category: 'trousers',
    gender: 'women',
    price: 3900,
    material: 'Cotton twill',
    colors: [
      ['Stone', '#bdb5a9'],
      ['Ink', '#121110'],
    ],
    sizes: CLOTHING,
    tags: ['work', 'tailoring'],
    sold: 35,
    rating: [4.6, 22],
    daysAgo: 4,
    description:
      'High-rise wide-leg trouser with a pressed crease and side pockets. Sits at the natural waist and falls to the ankle.',
  },
  {
    title: 'Cotton Three-piece',
    category: 'kurtis',
    gender: 'women',
    price: 4800,
    discountPrice: 3850,
    material: 'Lawn cotton',
    colors: [
      ['Blush', '#e8c7bf'],
      ['Sage', '#a9ae93'],
    ],
    sizes: CLOTHING,
    tags: ['eid'],
    sold: 97,
    rating: [4.7, 61],
    daysAgo: 5,
    description:
      'Printed lawn kameez with matching trousers and a light dupatta. Breathable for long summer days.',
  },
  {
    title: 'Structured Tote',
    category: 'bags',
    gender: 'unisex',
    price: 9500,
    discountPrice: 7600,
    material: 'Full-grain leather',
    colors: [
      ['Tan', '#a8764a'],
      ['Black', '#121110'],
    ],
    sizes: ONE,
    tags: ['work'],
    sold: 64,
    rating: [4.8, 40],
    daysAgo: 30,
    featured: true,
    description:
      'A structured leather tote that fits a 14-inch laptop. Hand-finished edges, an inner zip pocket and a detachable pouch.',
  },
  {
    title: 'Leather Penny Loafer',
    category: 'shoes',
    gender: 'men',
    price: 7400,
    material: 'Calf leather',
    colors: [
      ['Chestnut', '#7a4a2a'],
      ['Black', '#121110'],
    ],
    sizes: SHOES,
    tags: ['work'],
    sold: 51,
    rating: [4.6, 33],
    daysAgo: 40,
    description:
      'Classic penny loafer in burnished calf leather with a leather sole and cushioned insole.',
  },
  {
    title: 'Belted Trench Coat',
    category: 'outerwear',
    gender: 'women',
    price: 12500,
    material: 'Water-repellent cotton',
    colors: [['Camel', '#b89567']],
    sizes: CLOTHING,
    tags: ['tailoring'],
    sold: 18,
    rating: [4.9, 12],
    daysAgo: 60,
    description:
      'A double-breasted trench in water-repellent cotton gabardine with storm flaps and a tie belt.',
  },
  {
    title: 'Fine-knit Polo',
    category: 'tshirts',
    gender: 'men',
    price: 2900,
    material: 'Merino blend',
    colors: [
      ['Cream', '#efe6d6'],
      ['Navy', '#26324a'],
      ['Ink', '#121110'],
    ],
    sizes: MENS,
    sold: 73,
    rating: [4.5, 44],
    daysAgo: 12,
    description:
      'A fine-gauge knitted polo in a merino-cotton blend. Three-button placket and ribbed hem.',
  },
  {
    title: 'Minimal Leather Watch',
    category: 'watches',
    gender: 'unisex',
    price: 8900,
    material: 'Steel & leather',
    colors: [
      ['Black', '#121110'],
      ['Tan', '#a8764a'],
    ],
    sizes: ONE,
    sold: 29,
    rating: [4.4, 19],
    daysAgo: 15,
    description:
      '38 mm brushed-steel case, sapphire-coated glass and a quick-release leather strap. Water resistant to 50 m.',
  },
  {
    title: 'Silk-blend Scarf',
    category: 'scarves',
    gender: 'women',
    price: 2200,
    material: 'Silk & modal',
    colors: [
      ['Rust', '#a5502f'],
      ['Ivory', '#efe9dd'],
    ],
    sizes: ONE,
    tags: ['eid'],
    sold: 40,
    rating: [4.6, 18],
    daysAgo: 9,
    description: 'A softly draping silk-modal scarf with hand-rolled edges.',
  },
  {
    title: 'Oxford Button-down Shirt',
    category: 'shirts',
    gender: 'men',
    price: 3200,
    material: 'Cotton oxford',
    colors: [
      ['White', '#f7f5f0'],
      ['Sky', '#b9cbe0'],
    ],
    sizes: MENS,
    tags: ['work'],
    sold: 110,
    rating: [4.7, 82],
    daysAgo: 20,
    description: 'The everyday oxford: button-down collar, a back box pleat and a curved hem.',
  },
  {
    title: 'Wrap Midi Dress',
    category: 'dresses',
    gender: 'women',
    price: 5600,
    discountPrice: 4480,
    material: 'Viscose crepe',
    colors: [
      ['Olive', '#8f8c6e'],
      ['Rust', '#a5502f'],
    ],
    sizes: CLOTHING,
    sold: 58,
    rating: [4.5, 37],
    daysAgo: 25,
    description: 'A true wrap dress in fluid viscose crepe with flutter sleeves and a midi length.',
  },
  {
    title: 'Relaxed Linen Trouser',
    category: 'trousers',
    gender: 'men',
    price: 3600,
    material: 'Linen',
    colors: [
      ['Sand', '#d8c7ab'],
      ['Ink', '#121110'],
    ],
    sizes: MENS,
    tags: ['linen'],
    sold: 47,
    rating: [4.4, 21],
    daysAgo: 6,
    description: 'Drawstring linen trouser with a relaxed straight leg. Ideal for warm evenings.',
  },
  {
    title: 'Crossbody Saddle Bag',
    category: 'bags',
    gender: 'women',
    price: 6400,
    material: 'Vegetable-tanned leather',
    colors: [
      ['Tan', '#a8764a'],
      ['Olive', '#8f8c6e'],
    ],
    sizes: ONE,
    sold: 33,
    rating: [4.7, 15],
    daysAgo: 8,
    description: 'A compact saddle bag with an adjustable strap and magnetic flap.',
  },
  {
    title: 'Suede Chelsea Boot',
    category: 'shoes',
    gender: 'men',
    price: 9800,
    material: 'Suede',
    colors: [['Tobacco', '#6b4a2e']],
    sizes: SHOES,
    sold: 22,
    rating: [4.8, 14],
    daysAgo: 45,
    description: 'Water-treated suede Chelsea boot with elastic gussets and a rubber sole.',
  },
  {
    title: 'Kids Cotton Panjabi',
    category: 'panjabi',
    gender: 'kids',
    price: 2400,
    material: 'Cotton',
    colors: [
      ['Ivory', '#efe9dd'],
      ['Sky', '#b9cbe0'],
    ],
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    tags: ['eid'],
    sold: 66,
    rating: [4.8, 29],
    daysAgo: 10,
    description: 'Soft cotton panjabi for little ones, with snap buttons for easy dressing.',
  },
  {
    title: 'Kids Linen Shirt',
    category: 'shirts',
    gender: 'kids',
    price: 1900,
    material: 'Linen',
    colors: [['Sand', '#d8c7ab']],
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    tags: ['linen'],
    sold: 24,
    rating: [4.5, 9],
    daysAgo: 14,
    description: 'A tiny version of our linen shirt, garment-washed for softness.',
  },
  {
    title: 'Tortoise Round Sunglasses',
    category: 'sunglasses',
    gender: 'unisex',
    price: 3500,
    material: 'Acetate',
    colors: [
      ['Tortoise', '#6b4a2e'],
      ['Black', '#121110'],
    ],
    sizes: ONE,
    sold: 38,
    rating: [4.3, 17],
    daysAgo: 18,
    description: 'Hand-polished acetate frames with UV400 polarised lenses.',
  },
  {
    title: 'Gold Hoop Earrings',
    category: 'jewellery',
    gender: 'women',
    price: 2800,
    material: '18k gold-plated brass',
    colors: [['Gold', '#c9a24a']],
    sizes: ONE,
    sold: 52,
    rating: [4.6, 26],
    daysAgo: 22,
    description: 'Lightweight medium hoops, nickel-free and gold-plated.',
  },
  {
    title: 'Leather Card Wallet',
    category: 'leather',
    gender: 'unisex',
    price: 1800,
    discountPrice: 1440,
    material: 'Full-grain leather',
    colors: [
      ['Tan', '#a8764a'],
      ['Black', '#121110'],
    ],
    sizes: ONE,
    sold: 91,
    rating: [4.7, 48],
    daysAgo: 35,
    description: 'Slim card wallet with four card slots and a centre pocket.',
  },
  {
    title: 'Quilted Field Jacket',
    category: 'outerwear',
    gender: 'men',
    price: 8800,
    material: 'Recycled nylon',
    colors: [
      ['Olive', '#8f8c6e'],
      ['Navy', '#26324a'],
    ],
    sizes: MENS,
    sold: 14,
    rating: [4.5, 8],
    daysAgo: 50,
    description: 'Lightly padded field jacket with snap pockets and a corduroy collar.',
  },
  {
    title: 'Ribbed Knit Top',
    category: 'tops',
    gender: 'women',
    price: 2600,
    material: 'Cotton rib',
    colors: [
      ['Cream', '#efe6d6'],
      ['Ink', '#121110'],
      ['Rust', '#a5502f'],
    ],
    sizes: CLOTHING,
    sold: 80,
    rating: [4.4, 39],
    daysAgo: 11,
    description: 'A close-fitting ribbed top with a scoop neck. Layer it or wear alone.',
  },
  {
    title: 'Embroidered Kurti',
    category: 'kurtis',
    gender: 'women',
    price: 3400,
    material: 'Cotton voile',
    colors: [
      ['Ivory', '#efe9dd'],
      ['Indigo', '#2f3d66'],
    ],
    sizes: CLOTHING,
    tags: ['eid'],
    sold: 69,
    rating: [4.6, 34],
    daysAgo: 7,
    description: 'A-line kurti in cotton voile with thread embroidery at the yoke.',
  },
];

// Varied but repeatable stock: some sizes sell out, so "out of stock" can be tested
const stockFor = (i: number, j: number) => [0, 3, 8, 12, 5, 0, 15, 2][(i * 3 + j) % 8];

const seed = async () => {
  if (config.isProduction && !process.argv.includes('--force')) {
    console.error('Refusing to seed a production database (add --force if you really mean it).');
    process.exit(1);
  }
  await connectDB();

  if (process.argv.includes('--reset')) {
    await Promise.all([Product.deleteMany({}), Category.deleteMany({})]);
    console.info('Deleted all products and categories.');
  }

  // Categories
  const ids = new Map<string, mongoose.Types.ObjectId>();
  for (const [order, parent] of categoryTree.entries()) {
    const doc =
      (await Category.findOne({ slug: parent.slug })) ??
      (await Category.create({ name: parent.name, slug: parent.slug, sortOrder: order }));
    ids.set(parent.slug, doc._id);
    for (const [childOrder, [name, slug]] of parent.children.entries()) {
      const child =
        (await Category.findOne({ slug })) ??
        (await Category.create({ name, slug, parent: doc._id, sortOrder: childOrder }));
      ids.set(slug, child._id);
    }
  }

  // Products
  let created = 0;
  for (const [i, p] of products.entries()) {
    const slug = slugify(p.title);
    if (await Product.exists({ slug })) continue;

    const variants = p.colors.flatMap(([color], ci) =>
      p.sizes.map((size, si) => ({
        sku: `${slug}-${slugify(color)}-${slugify(size)}`.toUpperCase().slice(0, 40),
        size,
        color,
        stock: stockFor(i + ci, si),
      })),
    );
    const createdAt = new Date(Date.now() - p.daysAgo * 86_400_000);

    await Product.create({
      title: p.title,
      slug,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice ?? null,
      category: ids.get(p.category),
      gender: p.gender,
      material: p.material,
      tags: p.tags ?? [],
      images: [],
      colors: p.colors.map(([name, hex]) => ({ name, hex })),
      variants,
      soldCount: p.sold,
      // Stars come only from real verified-buyer reviews (WEB-10), so demo products start at 0
      ratingAvg: 0,
      ratingCount: 0,
      isFeatured: p.featured ?? false,
      createdAt,
      updatedAt: createdAt,
    });
    created++;
  }

  const [categoryCount, productCount] = await Promise.all([
    Category.countDocuments(),
    Product.countDocuments(),
  ]);
  console.info(
    `Done. Added ${created} product(s). Database now has ${categoryCount} categories and ${productCount} products.`,
  );
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error('Seeding failed:', error);
  await mongoose.disconnect();
  process.exit(1);
});
