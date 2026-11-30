// client/src/components/ui/Drawer.tsx
// Full-height side panel: mobile menu (left), cart and filters (right).
//   <Drawer open={open} onClose={close} side="right" title="Your bag">...</Drawer>
import { X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { IconButton } from './IconButton';
import { useDialog } from './useDialog';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: 'left' | 'right';
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  children,
  footer,
  className,
}: DrawerProps) {
  const dialog = useDialog(open, onClose);
  const titleId = useId();

  return (
    <dialog
      {...dialog}
      aria-labelledby={titleId}
      className={cn(
        'fixed inset-y-0 m-0 h-dvh max-h-none w-[min(100vw-3rem,26rem)] max-w-none bg-paper p-0 text-ink shadow-card',
        side === 'left'
          ? 'left-0 open:animate-slide-in-left'
          : 'right-0 left-auto open:animate-slide-in-right',
        className,
      )}
    >
      {open && (
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 id={titleId} className="font-mono text-eyebrow tracking-[0.14em] uppercase">
              {title}
            </h2>
            <IconButton label="Close" onClick={onClose} className="-mr-2">
              <X />
            </IconButton>
          </header>
          <div className="flex-1 overflow-y-auto">{children}</div>
          {footer && <footer className="border-t border-line p-5">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
