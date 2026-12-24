// client/src/lib/navigation.ts
// Every menu in the site reads from here: desktop mega menu, mobile menu and footer.
// Links point at /shop with filters. Category slugs come from server/src/scripts/seedCatalog.ts.

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface NavColumn {
  title: string;
  links: NavLinkItem[];
}

export interface NavItem extends NavLinkItem {
  /** Columns shown in the mega menu. Items without columns are plain links. */
  columns?: NavColumn[];
  /** Editorial card on the right of the mega menu */
  feature?: {
    eyebrow: string;
    title: string;
    href: string;
    tone: 'clay' | 'stone' | 'olive' | 'sand';
  };
  /** Draws the link in the accent colour (e.g. Sale) */
  highlight?: boolean;
}

export const mainNav: NavItem[] = [
  { label: 'New In', href: '/shop?sort=newest' },
  {
    label: 'Women',
    href: '/shop?gender=women',
    columns: [
      {
        title: 'Clothing',
        links: [
          { label: 'Dresses', href: '/shop?category=women-dresses' },
          { label: 'Tops & Shirts', href: '/shop?category=women-tops' },
          { label: 'Kurtis & Three-piece', href: '/shop?category=women-kurtis' },
          { label: 'Trousers', href: '/shop?category=women-trousers' },
          { label: 'Outerwear', href: '/shop?category=women-outerwear' },
        ],
      },
      {
        title: 'Edits',
        links: [
          { label: 'Linen Season', href: '/shop?gender=women&tag=linen' },
          { label: 'Eid & Festive', href: '/shop?gender=women&tag=eid' },
          { label: 'Workwear', href: '/shop?gender=women&tag=work' },
        ],
      },
    ],
    feature: {
      eyebrow: 'The edit',
      title: 'Easy linen for long summers',
      href: '/shop?gender=women&tag=linen',
      tone: 'clay',
    },
  },
  {
    label: 'Men',
    href: '/shop?gender=men',
    columns: [
      {
        title: 'Clothing',
        links: [
          { label: 'Shirts', href: '/shop?category=men-shirts' },
          { label: 'T-shirts & Polos', href: '/shop?category=men-tshirts' },
          { label: 'Trousers & Chinos', href: '/shop?category=men-trousers' },
          { label: 'Outerwear', href: '/shop?category=men-outerwear' },
        ],
      },
      {
        title: 'Edits',
        links: [
          { label: 'Office Essentials', href: '/shop?gender=men&tag=work' },
          { label: 'Everyday Basics', href: '/shop?gender=men&tag=essentials' },
          { label: 'Winter Layers', href: '/shop?gender=men&tag=winter' },
        ],
      },
    ],
    feature: {
      eyebrow: 'New season',
      title: 'The white shirt, perfected',
      href: '/shop?category=men-shirts',
      tone: 'stone',
    },
  },
  {
    label: 'Kids',
    href: '/shop?gender=kids',
    columns: [
      {
        title: 'Clothing',
        links: [
          { label: 'T-shirts', href: '/shop?category=kids-tshirts' },
          { label: 'Shirts', href: '/shop?category=kids-shirts' },
          { label: 'Dresses', href: '/shop?category=kids-dresses' },
          { label: 'Trousers', href: '/shop?category=kids-trousers' },
        ],
      },
      {
        title: 'Edits',
        links: [
          { label: 'Back to School', href: '/shop?gender=kids&tag=school' },
          { label: 'Eid Party', href: '/shop?gender=kids&tag=eid' },
        ],
      },
    ],
    feature: {
      eyebrow: 'Ages 2–11',
      title: 'Dressed up for Eid, ready for play',
      href: '/shop?gender=kids',
      tone: 'sand',
    },
  },
  { label: 'Sale', href: '/shop?sale=true', highlight: true },
];

export const footerNav: NavColumn[] = [
  {
    title: 'Shop',
    links: [
      { label: 'New in', href: '/shop?sort=newest' },
      { label: 'Women', href: '/shop?gender=women' },
      { label: 'Men', href: '/shop?gender=men' },
      { label: 'Kids', href: '/shop?gender=kids' },
      { label: 'Sale', href: '/shop?sale=true' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Delivery', href: '/help/delivery' },
      { label: 'Returns & exchanges', href: '/help/returns' },
      { label: 'Size guide', href: '/help/size-guide' },
      { label: 'Track your order', href: '/account/orders' },
      { label: 'Contact us', href: '/contact' },
    ],
  },
  {
    title: 'RICOVERSE',
    links: [
      { label: 'Our story', href: '/about' },
      { label: 'Journal', href: '/journal' },
      { label: 'Careers', href: '/careers' },
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
];

export const accountNav: NavLinkItem[] = [
  { label: 'Overview', href: '/account' },
  { label: 'Orders', href: '/account/orders' },
  { label: 'Wishlist', href: '/account/wishlist' },
  { label: 'Addresses', href: '/account/addresses' },
  { label: 'Password', href: '/account/password' },
];

export const adminNav: (NavLinkItem & {
  icon: 'dashboard' | 'products' | 'orders' | 'categories' | 'coupons' | 'users' | 'reviews';
})[] = [
  { label: 'Dashboard', href: '/admin', icon: 'dashboard' },
  { label: 'Products', href: '/admin/products', icon: 'products' },
  { label: 'Orders', href: '/admin/orders', icon: 'orders' },
  { label: 'Categories', href: '/admin/categories', icon: 'categories' },
  { label: 'Coupons', href: '/admin/coupons', icon: 'coupons' },
  { label: 'Customers', href: '/admin/users', icon: 'users' },
  { label: 'Reviews', href: '/admin/reviews', icon: 'reviews' },
];

export const popularSearches = [
  'Linen',
  'Kurti',
  'Oxford shirt',
  'Chinos',
  'Party dress',
  'Kids tee',
];

/** Round category tiles on the home page (photo = Pexels id, see lib/photos.ts) */
export const homeCategories = [
  { name: 'Women', href: '/shop?gender=women', photo: 15233095, tone: 'clay' },
  { name: 'Men', href: '/shop?gender=men', photo: 14072176, tone: 'stone' },
  { name: 'Kids', href: '/shop?gender=kids', photo: 8421900, tone: 'sand' },
  { name: 'Kurtis', href: '/shop?category=women-kurtis', photo: 28512787, tone: 'taupe' },
  { name: 'Linen', href: '/shop?tag=linen', photo: 37166938, tone: 'olive' },
  { name: 'Party Dresses', href: '/shop?category=kids-dresses', photo: 32624873, tone: 'cream' },
] as const;
