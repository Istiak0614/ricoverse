// server/src/modules/seo/seo.service.ts
import { config } from '../../config';
import { AppError } from '../../utils/AppError';
import { Category } from '../category/category.model';
import { Product } from '../product/product.model';
import { buildSitemap, productSharePage, type SitemapEntry } from './seo.render';

/** Used when a product has no photo — the same picture as the home page share card */
export const DEFAULT_SHARE_IMAGE =
  'https://images.pexels.com/photos/15233095/pexels-photo-15233095.jpeg?auto=compress&cs=tinysrgb&w=1200';

/** Every page Google should know about: home, shop sections, categories, live products */
const sitemap = async () => {
  const [categories, products] = await Promise.all([
    Category.find({ isActive: true }).select('slug updatedAt').lean(),
    Product.find({ isActive: true }).select('slug updatedAt').sort({ updatedAt: -1 }).lean(),
  ]);
  const entries: SitemapEntry[] = [
    { path: '/', priority: 1 },
    { path: '/shop', priority: 0.9 },
    ...['women', 'men', 'kids'].map((g) => ({ path: `/shop?gender=${g}`, priority: 0.9 })),
    { path: '/shop?sale=true', priority: 0.7 },
    ...categories.map((c) => ({
      path: `/shop?category=${c.slug}`,
      lastmod: c.updatedAt as Date | undefined,
      priority: 0.7,
    })),
    ...products.map((p) => ({ path: `/product/${p.slug}`, lastmod: p.updatedAt, priority: 0.8 })),
  ];
  return buildSitemap(config.siteUrl, entries);
};

const productShare = async (slug: string) => {
  const product = await Product.findOne({ slug, isActive: true })
    .select('title slug description price finalPrice images totalStock')
    .lean();
  if (!product) throw new AppError(404, 'Product not found');
  return productSharePage(config.siteUrl, product, DEFAULT_SHARE_IMAGE);
};

export const SeoService = { sitemap, productShare };
