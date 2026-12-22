// client/src/lib/navigation.ts
// Every menu in the site reads from here: desktop mega menu, mobile menu and footer.
// Links point at /shop with filters. The Shop page arrives in WEB-4/WEB-5.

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
          { label: 'Dresses', href: '/shop?gender=women&category=dresses' },
          { label: 'Tops & Shirts', href: '/shop?gender=women&category=tops' },
          { label: 'Kurtis & Three-piece', href: '/shop?gender=women&category=kurtis' },
          { label: 'Trousers', href: '/shop?gender=women&category=trousers' },
          { label: 'Outerwear', href: '/shop?gender=women&category=outerwear' },
        ],
      },
      {
        title: 'Accessories',
        links: [
          { label: 'Bags', href: '/shop?gender=women&category=bags' },
          { label: 'Shoes', href: '/shop?gender=women&category=shoes' },
          { label: 'Scarves', href: '/shop?gender=women&category=scarves' },
          { label: 'Jewellery', href: '/shop?gender=women&category=jewellery' },
        ],
      },
      {
        title: 'Edits',
        links: [
          { label: 'Linen Season', href: '/shop?gender=women&tag=linen' },
          { label: 'Eid Collection', href: '/shop?gender=women&tag=eid' },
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
          { label: 'Shirts', href: '/shop?gender=men&category=shirts' },
          { label: 'Panjabi', href: '/shop?gender=men&category=panjabi' },
          { label: 'T-shirts & Polos', href: '/shop?gender=men&category=tshirts' },
          { label: 'Trousers & Chinos', href: '/shop?gender=men&category=trousers' },
          { label: 'Outerwear', href: '/shop?gender=men&category=outerwear' },
        ],
      },
      {
        title: 'Accessories',
        links: [
          { label: 'Shoes', href: '/shop?gender=men&category=shoes' },
          { label: 'Watches', href: '/shop?gender=men&category=watches' },
          { label: 'Belts & Wallets', href: '/shop?gender=men&category=leather' },
        ],
      },
      {
        title: 'Edits',
        links: [
          { label: 'Eid Panjabi', href: '/shop?gender=men&tag=eid' },
          { label: 'Office Essentials', href: '/shop?gender=men&tag=work' },
        ],
      },
    ],
    feature: {
      eyebrow: 'New season',
      title: 'Tailoring, softened',
      href: '/shop?gender=men&tag=tailoring',
      tone: 'stone',
    },
  },
  { label: 'Kids', href: '/shop?gender=kids' },
  {
    label: 'Accessories',
    href: '/shop?category=accessories',
    columns: [
      {
        title: 'Shop by type',
        links: [
          { label: 'Bags', href: '/shop?category=bags' },
          { label: 'Shoes', href: '/shop?category=shoes' },
          { label: 'Watches', href: '/shop?category=watches' },
          { label: 'Sunglasses', href: '/shop?category=sunglasses' },
          { label: 'Jewellery', href: '/shop?category=jewellery' },
        ],
      },
    ],
    feature: {
      eyebrow: 'Carry it well',
      title: 'Leather that gets better with age',
      href: '/shop?category=bags',
      tone: 'olive',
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

export const popularSearches = ['Linen shirt', 'Panjabi', 'Tote bag', 'Loafers', 'Kurti', 'Trench'];

/** Round category tiles on the home page (counts are approximate marketing numbers) */
export const homeCategories = [
  { name: 'Women', href: '/shop?gender=women', count: 160, tone: 'clay', icon: 'dress' },
  { name: 'Men', href: '/shop?gender=men', count: 120, tone: 'stone', icon: 'shirt' },
  { name: 'Panjabi', href: '/shop?category=panjabi', count: 45, tone: 'taupe', icon: 'shirt' },
  { name: 'Bags', href: '/shop?category=bags', count: 60, tone: 'sand', icon: 'bag' },
  { name: 'Shoes', href: '/shop?category=shoes', count: 80, tone: 'olive', icon: 'shoe' },
  { name: 'Watches', href: '/shop?category=watches', count: 30, tone: 'cream', icon: 'watch' },
] as const;
