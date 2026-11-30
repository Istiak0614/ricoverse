// client/src/components/layout/MobileNav.tsx
// Left drawer menu for phones and tablets (below the lg breakpoint).
import { Link } from 'react-router';
import { Accordion, AccordionItem } from '@/components/ui/Accordion';
import { Drawer } from '@/components/ui/Drawer';
import { cn } from '@/lib/cn';
import { mainNav } from '@/lib/navigation';

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="left">
      <nav aria-label="Mobile" className="px-5">
        <Accordion className="border-t-0">
          {mainNav.map((item) =>
            item.columns ? (
              <AccordionItem key={item.label} title={item.label} name="mobile-nav">
                <div className="space-y-5">
                  {item.columns.map((column) => (
                    <div key={column.title}>
                      <p className="eyebrow">{column.title}</p>
                      <ul className="mt-2 space-y-2">
                        {column.links.map((link) => (
                          <li key={link.href}>
                            <Link to={link.href} onClick={onClose} className="block py-1 text-ink">
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <Link
                    to={item.href}
                    onClick={onClose}
                    className="inline-block font-mono text-eyebrow tracking-[0.14em] text-bronze uppercase"
                  >
                    Shop all {item.label} →
                  </Link>
                </div>
              </AccordionItem>
            ) : (
              <Link
                key={item.label}
                to={item.href}
                onClick={onClose}
                className={cn('block py-4 text-sm font-medium', item.highlight && 'text-error')}
              >
                {item.label}
              </Link>
            ),
          )}
        </Accordion>

        <ul className="mt-8 space-y-3 pb-8 text-sm text-ink-soft">
          <li>
            <Link to="/account" onClick={onClose}>
              My account
            </Link>
          </li>
          <li>
            <Link to="/account/orders" onClick={onClose}>
              Track an order
            </Link>
          </li>
          <li>
            <Link to="/contact" onClick={onClose}>
              Contact us
            </Link>
          </li>
        </ul>
      </nav>
    </Drawer>
  );
}
