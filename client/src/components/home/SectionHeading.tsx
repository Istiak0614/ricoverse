// client/src/components/home/SectionHeading.tsx
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  link?: { label: string; href: string };
}

export function SectionHeading({ id, eyebrow, title, link }: SectionHeadingProps) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="mt-2 text-3xl sm:text-4xl">
          {title}
        </h2>
      </div>
      {link && (
        <Link
          to={link.href}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline"
        >
          {link.label} <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
