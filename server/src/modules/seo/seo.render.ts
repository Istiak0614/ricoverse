// server/src/modules/seo/seo.render.ts
// Pure text builders for the sitemap and for share previews (CR-3) — no database, easy to test.

export const SHOP_NAME = 'RICOVERSE';
export const DEFAULT_DESCRIPTION =
  'Considered clothing for women, men and kids — designed in Dhaka, made to be kept. Cash on delivery across Bangladesh.';

/** Escape text for HTML/XML attributes and content */
export const esc = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** One line of plain text, at most `max` characters, cut at a word */
export const summary = (text: string, max = 160) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length)}…`;
};

export interface SitemapEntry {
  path: string;
  lastmod?: Date;
  priority?: number;
}

export const buildSitemap = (siteUrl: string, entries: SitemapEntry[]) => {
  const urls = entries.map(({ path, lastmod, priority }) =>
    [
      '  <url>',
      `    <loc>${esc(siteUrl + path)}</loc>`,
      lastmod && `    <lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`,
      priority !== undefined && `    <priority>${priority.toFixed(1)}</priority>`,
      '  </url>',
    ]
      .filter(Boolean)
      .join('\n'),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
};

export interface ShareProduct {
  title: string;
  slug: string;
  description: string;
  finalPrice: number;
  price: number;
  images: string[];
  totalStock: number;
}

/**
 * The small page Facebook, WhatsApp, Messenger etc. read when someone shares a product link.
 * Their link-preview robots don't run JavaScript, so the React shop can't set these tags
 * for them — the hosting sends robots here instead (see client/vercel.json, WEB-13).
 * A person who somehow lands here is sent straight on to the real page.
 */
export const productSharePage = (siteUrl: string, p: ShareProduct, fallbackImage: string) => {
  const url = `${siteUrl}/product/${p.slug}`;
  const price = `৳${p.finalPrice.toLocaleString('en-US')}`;
  const title = `${p.title} — ${price} | ${SHOP_NAME}`;
  const description = summary(
    `${p.finalPrice < p.price ? `On sale (was ৳${p.price.toLocaleString('en-US')}). ` : ''}${p.description}`,
  );
  const image = p.images[0] ?? fallbackImage;
  const tags: [string, string][] = [
    ['og:type', 'product'],
    ['og:site_name', SHOP_NAME],
    ['og:title', title],
    ['og:description', description],
    ['og:url', url],
    ['og:image', image],
    ['product:price:amount', String(p.finalPrice)],
    ['product:price:currency', 'BDT'],
    ['product:availability', p.totalStock > 0 ? 'in stock' : 'out of stock'],
    ['twitter:card', 'summary_large_image'],
  ];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
${tags.map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join('\n')}
<meta http-equiv="refresh" content="0; url=${esc(url)}">
</head>
<body><a href="${esc(url)}">${esc(p.title)}</a></body>
</html>
`;
};
