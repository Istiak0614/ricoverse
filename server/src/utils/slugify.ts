// server/src/utils/slugify.ts
// "The Column Dress — Ivory!" → "the-column-dress-ivory"
export const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

/**
 * Returns a slug that no document uses yet: "linen-shirt", then "linen-shirt-2", "linen-shirt-3"...
 * `exists` checks the database, e.g. (slug) => Product.exists({ slug })
 */
export const uniqueSlug = async (
  text: string,
  exists: (slug: string) => Promise<unknown>,
): Promise<string> => {
  const base = slugify(text) || 'item';
  let candidate = base;
  for (let n = 2; await exists(candidate); n++) candidate = `${base}-${n}`;
  return candidate;
};
