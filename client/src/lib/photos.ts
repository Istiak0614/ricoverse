// client/src/lib/photos.ts
// Free-licence Pexels photos used on the home page (same shoots as the demo catalogue).
// Credits and licence notes: docs/photo-credits.md. Swap for your own campaign photos later.

/** Pexels resizes on the fly; ask for about twice the size it is shown at */
export const pexelsPhoto = (id: number, width = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

export const heroLooks = [
  { id: 15233095, alt: 'Woman in a grey washed linen column dress' },
  { id: 14072176, alt: 'Man in a crisp white oxford shirt' },
  { id: 28512776, alt: 'Woman in a white chikankari kurti' },
  { id: 8421900, alt: 'Smiling boy in a check shirt over a white tee' },
  { id: 39317887, alt: 'Man in a heather grey piqué polo' },
  { id: 18817925, alt: 'Man in sand chinos and a beige shirt' },
] as const;

export const promoPhoto = { id: 32624873, alt: 'Girl in a yellow lace party dress' } as const;

export const studioPhotos = [
  { id: 22441297, alt: 'A linen shirt on a wooden hanger' },
  { id: 17281873, alt: 'White shirts on wooden hangers in the studio' },
] as const;
