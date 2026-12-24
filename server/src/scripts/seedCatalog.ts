// server/src/scripts/seedCatalog.ts
// Fills an EMPTY development database with categories and sample products.
//   npm run seed:catalog            add anything that's missing (safe to run again)
//   npm run seed:catalog -- --reset delete ALL products, categories, carts, wishlists and reviews first
// Product photos are free-licence Pexels images (links, not uploads) — see docs/photo-credits.md.
// Replace them with your own photos from Admin → Products when you have them.
import mongoose from 'mongoose';
import { config } from '../config';
import { connectDB } from '../config/db';
import { Cart } from '../modules/cart/cart.model';
import { Category } from '../modules/category/category.model';
import type { Gender } from '../modules/product/product.constant';
import { Product } from '../modules/product/product.model';
import { Review } from '../modules/review/review.model';
import { Wishlist } from '../modules/wishlist/wishlist.model';
import { slugify } from '../utils/slugify';

/**
 * Three top-level categories — Women, Men, Kids — each with its clothing types.
 * Sub-category slugs carry the parent ("women-trousers") because slugs must be unique;
 * the shop shows just "Trousers" and filtering by "women" includes all of its types.
 */
const categoryTree = [
  {
    name: 'Women',
    slug: 'women',
    children: [
      ['Dresses', 'women-dresses'],
      ['Tops & Shirts', 'women-tops'],
      ['Kurtis & Three-piece', 'women-kurtis'],
      ['Trousers', 'women-trousers'],
      ['Outerwear', 'women-outerwear'],
    ],
  },
  {
    name: 'Men',
    slug: 'men',
    children: [
      ['Shirts', 'men-shirts'],
      ['T-shirts & Polos', 'men-tshirts'],
      ['Trousers & Chinos', 'men-trousers'],
      ['Outerwear', 'men-outerwear'],
    ],
  },
  {
    name: 'Kids',
    slug: 'kids',
    children: [
      ['T-shirts', 'kids-tshirts'],
      ['Shirts', 'kids-shirts'],
      ['Dresses', 'kids-dresses'],
      ['Trousers', 'kids-trousers'],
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
  /** Pexels photo ids (free licence, see docs/photo-credits.md). First one is the main photo. */
  photos: number[];
  tags?: string[];
  sold: number;
  daysAgo: number;
  featured?: boolean;
  description: string;
};

const WOMENS = ['XS', 'S', 'M', 'L', 'XL'];
const MENS = ['S', 'M', 'L', 'XL', 'XXL'];
const KIDS = ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'];

/** Pexels serves any size from the same link; 1200px wide is sharp on retina phones */
const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`;

const products: Seed[] = [
  // ── Women ──────────────────────────────────────────────────────────────
  {
    title: 'Washed Linen Column Dress',
    category: 'women-dresses',
    gender: 'women',
    price: 6800,
    material: 'Washed linen',
    colors: [
      ['Stone Grey', '#9a968f'],
      ['Sand', '#d8c7ab'],
    ],
    sizes: WOMENS,
    photos: [15233095, 8190290],
    tags: ['linen', 'summer'],
    sold: 42,
    daysAgo: 1,
    featured: true,
    description:
      'A sleeveless column dress in garment-washed linen that softens with every wash. Square neck, a button-and-tie back and deep side pockets, with a relaxed fit that skims rather than clings. Light enough for Dhaka summers, smart enough for dinner.',
  },
  {
    title: 'Chikankari Cotton Kurti',
    category: 'women-kurtis',
    gender: 'women',
    price: 3400,
    discountPrice: 2900,
    material: 'Cotton voile',
    colors: [
      ['White', '#f4f1ea'],
      ['Pistachio', '#bfcfa8'],
    ],
    sizes: WOMENS,
    photos: [28512776, 28512787, 28512779],
    tags: ['eid', 'festive'],
    sold: 69,
    daysAgo: 4,
    featured: true,
    description:
      'Fine cotton voile with hand-done chikankari embroidery down the front and on the sleeves. A straight, breezy cut that pairs with palazzos or churidar. Wear a slip underneath — the voile is beautifully sheer.',
  },
  {
    title: 'Relaxed Linen Shirt',
    category: 'women-tops',
    gender: 'women',
    price: 3200,
    material: 'Linen',
    colors: [['White', '#f6f4ef']],
    sizes: WOMENS,
    photos: [37166938],
    tags: ['linen', 'work'],
    sold: 55,
    daysAgo: 6,
    description:
      'An easy oversized shirt in pure linen with a camp collar and dropped shoulders. Wear it buttoned with trousers for work, or open over a slip dress at the weekend.',
  },
  {
    title: 'Botanical Print Wide-Leg Trousers',
    category: 'women-trousers',
    gender: 'women',
    price: 3600,
    material: 'Viscose crepe',
    colors: [
      ['Sage Floral', '#a9b8a4'],
      ['Rose Floral', '#e8c8c0'],
    ],
    sizes: WOMENS,
    photos: [39457696, 39457509],
    tags: ['summer'],
    sold: 31,
    daysAgo: 9,
    description:
      'High-waisted wide-leg trousers in a fluid viscose crepe, in a sage leaf print or a rose floral. Elastic back waist, side pockets and a full length that works with flats or trainers.',
  },

  // ── Men ────────────────────────────────────────────────────────────────
  {
    title: 'Classic Oxford Shirt',
    category: 'men-shirts',
    gender: 'men',
    price: 2950,
    material: 'Cotton oxford',
    colors: [['White', '#f6f6f3']],
    sizes: MENS,
    photos: [14072176, 34946642],
    tags: ['work', 'essentials'],
    sold: 88,
    daysAgo: 2,
    featured: true,
    description:
      'A crisp white shirt in soft cotton oxford, cut slim through the body with a classic collar and single-button cuffs. The shirt you reach for on Monday — and for every wedding invitation.',
  },
  {
    title: 'Piqué Cotton Polo',
    category: 'men-tshirts',
    gender: 'men',
    price: 1850,
    material: 'Cotton piqué',
    colors: [['Heather Grey', '#8d8f91']],
    sizes: MENS,
    photos: [39317887, 39317888],
    tags: ['essentials'],
    sold: 120,
    daysAgo: 5,
    description:
      'A breathable cotton piqué polo with a two-button placket, ribbed collar and a little stretch so it keeps its shape. Smart enough for the office, easy enough for the weekend.',
  },
  {
    title: 'Stretch Cotton Chinos',
    category: 'men-trousers',
    gender: 'men',
    price: 3400,
    discountPrice: 2990,
    material: 'Cotton twill with stretch',
    colors: [['Sand', '#cdb48f']],
    sizes: ['28', '30', '32', '34', '36'],
    photos: [18817925, 15471821],
    tags: ['work', 'essentials'],
    sold: 64,
    daysAgo: 8,
    description:
      'Tapered chinos in cotton twill with 2% stretch for all-day comfort. Mid rise, slant pockets and a clean hem that looks right with loafers or trainers.',
  },
  {
    title: 'Check Wool-blend Overshirt',
    category: 'men-outerwear',
    gender: 'men',
    price: 5200,
    material: 'Wool blend',
    colors: [['Grey Check', '#8b8782']],
    sizes: MENS,
    photos: [17580087],
    tags: ['winter'],
    sold: 23,
    daysAgo: 12,
    description:
      'A heavier overshirt in a brushed wool-blend check — a light jacket for Dhaka winters. Two chest pockets, snap buttons and room for a tee or knit underneath.',
  },

  // ── Kids ───────────────────────────────────────────────────────────────
  {
    title: 'Kids Plaid Cotton Shirt',
    category: 'kids-shirts',
    gender: 'kids',
    price: 1450,
    material: 'Brushed cotton',
    colors: [['Navy & Red Check', '#3b4a6b']],
    sizes: KIDS,
    photos: [8421900, 8421895],
    tags: ['school'],
    sold: 47,
    daysAgo: 3,
    featured: true,
    description:
      'A soft brushed-cotton check shirt with easy press-studs instead of buttons, so little hands can dress themselves. Wear it buttoned, or open over a tee.',
  },
  {
    title: 'Kids Everyday Crew Tee',
    category: 'kids-tshirts',
    gender: 'kids',
    price: 650,
    material: 'Organic cotton jersey',
    colors: [
      ['White', '#f7f7f5'],
      ['Black', '#1a1a1a'],
    ],
    sizes: KIDS,
    photos: [4720383, 32071161],
    tags: ['essentials', 'school'],
    sold: 140,
    daysAgo: 7,
    description:
      'The tee they will live in: soft organic cotton jersey, a tag-free neck and a roomy fit that survives the washing machine week after week.',
  },
  {
    title: 'Girls Lace Party Dress',
    category: 'kids-dresses',
    gender: 'kids',
    price: 2400,
    material: 'Cotton lace, cotton lining',
    colors: [['Sunshine Yellow', '#f2c94c']],
    sizes: KIDS,
    photos: [32624873],
    tags: ['eid', 'festive'],
    sold: 38,
    daysAgo: 10,
    description:
      'A twirly party dress in cotton lace over a soft cotton lining, so it never scratches. Puff sleeves, a back button and a full skirt made for Eid and birthdays.',
  },
  {
    title: 'Kids Knit Joggers',
    category: 'kids-trousers',
    gender: 'kids',
    price: 1350,
    material: 'Soft cotton knit',
    colors: [['Oat', '#cdb59a']],
    sizes: KIDS,
    photos: [5560026],
    tags: ['winter', 'school'],
    sold: 29,
    daysAgo: 14,
    description:
      'Cosy knit joggers with an elastic waist, a drawcord and ribbed cuffs. Warm enough for winter mornings and tough enough for the playground.',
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
    // Carts, wishlists and reviews point at products, so they go too. Orders keep their own copy
    // of each item (title, price, image) and are left alone.
    await Promise.all([
      Product.deleteMany({}),
      Category.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      Review.deleteMany({}),
    ]);
    console.info('Deleted all products, categories, carts, wishlists and reviews.');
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
      images: p.photos.map(pexels),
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
