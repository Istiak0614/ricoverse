// client/src/components/layout/SearchDialog.tsx
// Opens from the header search button. Submitting goes to /shop?search=...
// Live suggestions while typing are added in WEB-5 (Search, Filter & Sort).
import { Search, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { IconButton } from '@/components/ui/IconButton';
import { useDialog } from '@/components/ui/useDialog';
import { popularSearches } from '@/lib/navigation';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
}

export function SearchDialog({ open, onClose }: SearchDialogProps) {
  const dialog = useDialog(open, onClose);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const go = (term: string) => {
    const value = term.trim();
    if (!value) return;
    onClose();
    setQuery('');
    navigate(`/shop?search=${encodeURIComponent(value)}`);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    go(query);
  };

  return (
    <dialog
      {...dialog}
      aria-label="Search products"
      className="m-0 w-full max-w-none bg-paper p-0 text-ink shadow-card open:animate-fade-in"
    >
      {open && (
        <div className="container-site py-6">
          <form
            onSubmit={onSubmit}
            role="search"
            className="flex items-center gap-3 border-b border-ink pb-3"
          >
            <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <input
              id="site-search"
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dresses, panjabi, bags…"
              className="h-12 flex-1 bg-transparent font-display text-2xl placeholder:text-muted/60 focus:outline-none sm:text-3xl"
            />
            <IconButton label="Close search" onClick={onClose}>
              <X />
            </IconButton>
          </form>

          <div className="mt-6">
            <p className="eyebrow">Popular searches</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {popularSearches.map((term) => (
                <li key={term}>
                  <button
                    type="button"
                    onClick={() => go(term)}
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
    </dialog>
  );
}
