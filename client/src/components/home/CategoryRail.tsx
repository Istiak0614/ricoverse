// client/src/components/home/CategoryRail.tsx
// Round category tiles. Scrolls sideways on phones, 6 across on desktop.
import { Link } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { homeCategories } from '@/lib/navigation';

export function CategoryRail() {
  return (
    <section aria-labelledby="categories-heading" className="bg-cream py-14">
      <div className="container-site">
        <h2 id="categories-heading" className="sr-only">
          Shop by category
        </h2>
        <ul className="-mx-4 flex snap-x scroll-px-4 gap-6 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
          {homeCategories.map((category) => (
            <li key={category.name} className="w-24 shrink-0 snap-start sm:w-auto">
              <Link to={category.href} className="group flex flex-col items-center text-center">
                <span className="block size-24 overflow-hidden rounded-pill ring-1 ring-taupe/50 transition-transform duration-300 group-hover:-translate-y-1 sm:size-28">
                  <ProductImage tone={category.tone} kind={category.icon} alt="" />
                </span>
                <span className="mt-3 text-sm font-medium underline-offset-4 group-hover:underline">
                  {category.name}
                </span>
                <span className="text-xs text-muted">{category.count}+ items</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
