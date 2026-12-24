// client/src/components/layout/MegaMenu.tsx
// Desktop navigation. Items with columns open a full-width panel on hover, click or keyboard.
// Esc closes it; moving the mouse away closes it after a short delay.
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { cn } from '@/lib/cn';
import { mainNav, type NavItem } from '@/lib/navigation';

const toneClass = {
  clay: 'bg-clay',
  stone: 'bg-stone',
  olive: 'bg-olive',
  sand: 'bg-sand',
} as const;

function MegaPanel({ item, id }: { item: NavItem; id: string }) {
  return (
    <div
      id={id}
      className="absolute inset-x-0 top-full animate-fade-in border-y border-line bg-paper shadow-card"
    >
      <div className="container-site grid grid-cols-[1fr_18rem] gap-10 py-10">
        <div className="grid grid-cols-3 content-start gap-x-8 gap-y-10">
          {item.columns?.map((column) => (
            <div key={column.title}>
              <p className="eyebrow">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-3">
            <Link
              to={item.href}
              className="inline-flex items-center gap-2 font-mono text-eyebrow tracking-[0.14em] uppercase hover:text-bronze"
            >
              Shop all {item.label} <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {item.feature && (
          <Link
            to={item.feature.href}
            className={cn(
              'group relative flex aspect-[4/5] flex-col justify-end overflow-hidden p-5 whitespace-normal text-paper',
              toneClass[item.feature.tone],
            )}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
            <p className="relative font-mono text-eyebrow tracking-[0.14em] uppercase opacity-90">
              {item.feature.eyebrow}
            </p>
            <p className="relative mt-1 font-display text-2xl leading-tight underline-offset-4 group-hover:underline">
              {item.feature.title}
            </p>
          </Link>
        )}
      </div>
    </div>
  );
}

export function MegaMenu() {
  const location = useLocation();
  const here = location.pathname + location.search;
  // Remember which page the menu was opened on, so it closes by itself after navigating
  const [openState, setOpenState] = useState<{ label: string; at: string } | null>(null);
  const openLabel = openState?.at === here ? openState.label : null;
  const setOpenLabel = (label: string | null) => setOpenState(label ? { label, at: here } : null);
  const closeTimer = useRef<number | undefined>(undefined);
  const baseId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenState(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const open = (label: string) => {
    window.clearTimeout(closeTimer.current);
    setOpenLabel(label);
  };
  const scheduleClose = () => {
    closeTimer.current = window.setTimeout(() => setOpenState(null), 120);
  };

  return (
    <nav aria-label="Main" onMouseLeave={scheduleClose}>
      <ul className="flex items-center gap-6 whitespace-nowrap">
        {mainNav.map((item) => {
          const hasPanel = Boolean(item.columns?.length);
          const isOpen = openLabel === item.label;
          const panelId = `${baseId}-${item.label}`;

          return (
            <li
              key={item.label}
              onMouseEnter={() => (hasPanel ? open(item.label) : setOpenLabel(null))}
            >
              {hasPanel ? (
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? panelId : undefined}
                  onClick={() => (isOpen ? setOpenLabel(null) : open(item.label))}
                  className={cn(
                    'inline-flex h-[var(--header-height)] items-center gap-1 text-sm transition-colors hover:text-bronze',
                    isOpen && 'text-bronze',
                  )}
                >
                  {item.label}
                  <ChevronDown
                    aria-hidden="true"
                    className={cn('size-3.5 transition-transform', isOpen && 'rotate-180')}
                  />
                </button>
              ) : (
                <Link
                  to={item.href}
                  className={cn(
                    'inline-flex h-[var(--header-height)] items-center text-sm transition-colors hover:text-bronze',
                    item.highlight && 'text-error',
                  )}
                >
                  {item.label}
                </Link>
              )}
              {hasPanel && isOpen && <MegaPanel item={item} id={panelId} />}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
