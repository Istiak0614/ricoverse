// client/src/components/layout/SearchDialog.tsx
// Header search with live suggestions. It is an ARIA combobox:
//   ↓/↑ move through suggestions · Enter opens the highlighted one (or searches) · Esc closes.
// The parent owns `query` and passes `suggestions` for it (mock data or the API).
import { ArrowRight, Clock, LoaderCircle, Search, X } from 'lucide-react';
import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { ProductImage } from '@/components/product/ProductImage';
import { IconButton } from '@/components/ui/IconButton';
import { useDialog } from '@/components/ui/useDialog';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/formatPrice';
import { popularSearches } from '@/lib/navigation';
import { kindFromCategory, toneFromId } from '@/lib/product';
import { addRecentSearch, clearRecentSearches, getRecentSearches } from '@/lib/recentSearches';
import type { SearchSuggestions } from '@/types/product';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  /** Suggestions for the current query (undefined while the query is shorter than 2 characters) */
  suggestions?: SearchSuggestions;
  isLoadingSuggestions?: boolean;
}

interface Option {
  id: string;
  href: string;
  /** What gets saved as a recent search */
  term: string;
}

export function SearchDialog({
  open,
  onClose,
  query,
  onQueryChange,
  suggestions,
  isLoadingSuggestions,
}: SearchDialogProps) {
  const dialog = useDialog(open, onClose);
  const navigate = useNavigate();
  const listId = useId();
  const [recent, setRecent] = useState(getRecentSearches);
  // Highlighted option, remembered together with the query it belongs to:
  // typing a new query automatically resets the highlight
  const [active, setActive] = useState<{ index: number; query: string } | null>(null);
  const activeIndex = active?.query === query ? active.index : -1;

  const trimmed = query.trim();
  const showSuggestions = trimmed.length >= 2;

  const options: Option[] = showSuggestions
    ? [
        ...(suggestions?.categories ?? []).map((c) => ({
          id: `${listId}-cat-${c.slug}`,
          href: `/shop?category=${c.slug}`,
          term: c.name,
        })),
        ...(suggestions?.products ?? []).map((p) => ({
          id: `${listId}-p-${p.slug}`,
          href: `/product/${p.slug}`,
          term: trimmed,
        })),
        {
          id: `${listId}-all`,
          href: `/shop?search=${encodeURIComponent(trimmed)}`,
          term: trimmed,
        },
      ]
    : [];

  const go = (href: string, term: string) => {
    addRecentSearch(term);
    setRecent(getRecentSearches());
    onClose();
    onQueryChange('');
    navigate(href);
  };

  const search = (term: string) => {
    const value = term.trim();
    if (value) go(`/shop?search=${encodeURIComponent(value)}`, value);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const option = options[activeIndex];
    if (option) go(option.href, option.term);
    else search(query);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!options.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = (activeIndex + step + options.length) % options.length;
      setActive({ index: activeIndex === -1 && step === -1 ? options.length - 1 : next, query });
    }
  };

  const optionClass = (id: string) =>
    cn(
      'flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors',
      options[activeIndex]?.id === id ? 'bg-cream' : 'hover:bg-cream/60',
    );

  const categories = suggestions?.categories ?? [];
  const products = suggestions?.products ?? [];

  return (
    <dialog
      {...dialog}
      aria-label="Search products"
      className="m-0 w-full max-w-none bg-paper p-0 text-ink shadow-card open:animate-fade-in"
    >
      {open && (
        <div className="container-site max-h-[85dvh] overflow-y-auto py-6">
          <form
            onSubmit={onSubmit}
            role="search"
            className="flex items-center gap-3 border-b border-ink pb-3"
          >
            {isLoadingSuggestions ? (
              <LoaderCircle
                className="size-5 shrink-0 animate-spin text-muted"
                aria-hidden="true"
              />
            ) : (
              <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
            )}
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <input
              id="site-search"
              type="search"
              role="combobox"
              autoFocus
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={showSuggestions}
              aria-controls={listId}
              aria-activedescendant={options[activeIndex]?.id}
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Search dresses, kurtis, shirts…"
              className="h-12 min-w-0 flex-1 bg-transparent font-display text-2xl placeholder:text-muted/60 focus:outline-none sm:text-3xl [&::-webkit-search-cancel-button]:hidden"
            />
            <IconButton label="Close search" onClick={onClose}>
              <X />
            </IconButton>
          </form>

          {showSuggestions ? (
            <div
              id={listId}
              role="listbox"
              aria-label="Suggestions"
              className="mt-4 grid gap-6 md:grid-cols-[14rem_1fr]"
            >
              {categories.length > 0 && (
                <div role="group" aria-labelledby={`${listId}-cat-label`}>
                  <p id={`${listId}-cat-label`} className="eyebrow px-3">
                    Categories
                  </p>
                  {categories.map((c) => {
                    const id = `${listId}-cat-${c.slug}`;
                    return (
                      <div
                        key={c.slug}
                        id={id}
                        role="option"
                        aria-selected={options[activeIndex]?.id === id}
                        tabIndex={-1}
                        onClick={() => go(`/shop?category=${c.slug}`, c.name)}
                        className={cn(optionClass(id), 'mt-1 cursor-pointer')}
                      >
                        {c.name}
                      </div>
                    );
                  })}
                </div>
              )}

              <div
                role="group"
                aria-labelledby={`${listId}-p-label`}
                className={cn(!categories.length && 'md:col-span-2')}
              >
                <p id={`${listId}-p-label`} className="eyebrow px-3">
                  Products
                </p>
                {products.length === 0 && !isLoadingSuggestions && (
                  <p className="px-3 py-3 text-sm text-ink-soft">No products match “{trimmed}”.</p>
                )}
                {products.map((p) => {
                  const id = `${listId}-p-${p.slug}`;
                  const onSale = p.discountPrice != null && p.discountPrice < p.price;
                  return (
                    <div
                      key={p.slug}
                      id={id}
                      role="option"
                      aria-selected={options[activeIndex]?.id === id}
                      tabIndex={-1}
                      onClick={() => go(`/product/${p.slug}`, trimmed)}
                      className={cn(optionClass(id), 'mt-1 cursor-pointer')}
                    >
                      <span className="size-12 shrink-0 overflow-hidden">
                        <ProductImage
                          src={p.images[0]}
                          alt=""
                          tone={toneFromId(p._id)}
                          kind={kindFromCategory(p.category.name)}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-base">{p.title}</span>
                        <span className="block text-xs text-muted">{p.category.name}</span>
                      </span>
                      <span className={cn('font-mono text-sm', onSale && 'text-error')}>
                        {formatPrice(p.finalPrice)}
                      </span>
                    </div>
                  );
                })}
                <div
                  id={`${listId}-all`}
                  role="option"
                  aria-selected={options[activeIndex]?.id === `${listId}-all`}
                  tabIndex={-1}
                  onClick={() => search(query)}
                  className={cn(optionClass(`${listId}-all`), 'mt-2 cursor-pointer font-medium')}
                >
                  See all results for “{trimmed}”
                  <ArrowRight className="ml-auto size-4" aria-hidden="true" />
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {recent.length > 0 && (
                <div>
                  <div className="flex items-center justify-between">
                    <p className="eyebrow">Recent searches</p>
                    <button
                      type="button"
                      onClick={() => {
                        clearRecentSearches();
                        setRecent([]);
                      }}
                      className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
                    >
                      Clear
                    </button>
                  </div>
                  <ul className="mt-2">
                    {recent.map((term) => (
                      <li key={term}>
                        <button
                          type="button"
                          onClick={() => search(term)}
                          className="flex w-full items-center gap-3 py-2 text-left text-sm text-ink-soft hover:text-ink"
                        >
                          <Clock className="size-4 text-muted" aria-hidden="true" />
                          {term}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <p className="eyebrow">Popular searches</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {popularSearches.map((term) => (
                    <li key={term}>
                      <button
                        type="button"
                        onClick={() => search(term)}
                        className="border border-line px-3 py-1.5 text-sm text-ink-soft transition-colors hover:border-ink hover:text-ink"
                      >
                        {term}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
