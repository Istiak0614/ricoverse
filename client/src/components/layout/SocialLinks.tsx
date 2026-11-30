// client/src/components/layout/SocialLinks.tsx
// Simple outline icons (lucide no longer ships brand logos). Update the hrefs to the brand's pages.
import type { ReactNode } from 'react';

const icon = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-5"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const links = [
  {
    label: 'Instagram',
    href: 'https://instagram.com/',
    svg: icon(
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
      </>,
    ),
  },
  {
    label: 'Facebook',
    href: 'https://facebook.com/',
    svg: icon(
      <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5Z" />,
    ),
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com/',
    svg: icon(
      <>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="m10 9.5 5 2.5-5 2.5v-5Z" />
      </>,
    ),
  },
  {
    label: 'TikTok',
    href: 'https://tiktok.com/',
    svg: icon(<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.5 4.5 5 4.5" />),
  },
];

export function SocialLinks() {
  return (
    <ul className="flex items-center gap-1">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`RICOVERSE on ${link.label}`}
            className="grid size-10 place-items-center text-ink-soft transition-colors hover:text-bronze"
          >
            {link.svg}
          </a>
        </li>
      ))}
    </ul>
  );
}
