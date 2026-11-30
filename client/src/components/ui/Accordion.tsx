// client/src/components/ui/Accordion.tsx
// Built on native <details>/<summary>: keyboard and screen-reader support for free.
//   <Accordion>
//     <AccordionItem title="Fabric & fit" defaultOpen>70% silk, 30% wool.</AccordionItem>
//     <AccordionItem title="Care">Dry clean only.</AccordionItem>
//   </Accordion>
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Accordion({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('divide-y divide-line border-y border-line', className)}>{children}</div>
  );
}

interface AccordionItemProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Give items the same name to allow only one open at a time */
  name?: string;
}

export function AccordionItem({ title, children, defaultOpen, name }: AccordionItemProps) {
  return (
    <details name={name} open={defaultOpen} className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <Plus
          aria-hidden="true"
          className="size-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45"
        />
      </summary>
      <div className="pb-5 text-sm leading-relaxed text-ink-soft">{children}</div>
    </details>
  );
}
