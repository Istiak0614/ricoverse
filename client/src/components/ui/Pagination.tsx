// client/src/components/ui/Pagination.tsx
//   <Pagination page={meta.page} totalPages={meta.totalPage} onPageChange={setPage} />
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getPageItems } from '@/lib/pagination';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const cell =
    'grid size-10 place-items-center font-mono text-sm transition-colors disabled:pointer-events-none disabled:opacity-30';

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex items-center justify-center gap-1', className)}
    >
      <button
        type="button"
        className={cn(cell, 'hover:bg-sand/50')}
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" />
      </button>

      {getPageItems(page, totalPages).map((item, index) =>
        item === '…' ? (
          <span key={`gap-${index}`} className={cn(cell, 'text-muted')} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
            className={cn(cell, item === page ? 'bg-ink text-paper' : 'hover:bg-sand/50')}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        className={cn(cell, 'hover:bg-sand/50')}
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}
