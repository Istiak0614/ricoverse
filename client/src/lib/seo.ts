// client/src/lib/seo.ts — shared text for page descriptions (CR-3)

export const DEFAULT_DESCRIPTION =
  'Considered clothing for women, men and kids — designed in Dhaka, made to be kept. Cash on delivery across Bangladesh.';

/** One line, at most 160 characters, cut at a word */
export const metaDescription = (text: string, max = 160) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${space > 80 ? cut.slice(0, space) : cut}…`;
};
