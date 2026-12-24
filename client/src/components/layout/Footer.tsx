// client/src/components/layout/Footer.tsx
import { Link } from 'react-router';
import { Logo } from '@/components/Logo';
import { footerNav } from '@/lib/navigation';
import { NewsletterForm } from './NewsletterForm';
import { SocialLinks } from './SocialLinks';

const YEAR = new Date().getFullYear();
const paymentMethods = ['bKash', 'Nagad', 'Visa', 'Mastercard', 'Cash on delivery'];

export function Footer() {
  return (
    <footer className="mt-auto bg-cream">
      {/* Newsletter */}
      <div className="border-b border-taupe/60">
        <div className="container-site flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-md">
            <p className="eyebrow">Letters from RICOVERSE</p>
            <p className="mt-2 font-display text-3xl leading-tight">
              New drops, quiet sales and stories from the studio.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      {/* Links */}
      <div className="container-site grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-ink-soft">
            Considered clothing for women, men and kids, designed in Dhaka and made to be kept.
          </p>
          <SocialLinks />
        </div>

        {footerNav.map((column) => (
          <nav key={column.title} aria-label={column.title}>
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
          </nav>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-taupe/60">
        <div className="container-site flex flex-col gap-4 py-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>© {YEAR} RICOVERSE. All rights reserved. Made in Bangladesh.</p>
          <ul aria-label="Payment methods we accept" className="flex flex-wrap gap-2">
            {paymentMethods.map((method) => (
              <li
                key={method}
                className="border border-taupe/70 bg-paper px-2 py-1 font-mono text-[0.625rem] tracking-[0.08em] text-ink-soft uppercase"
              >
                {method}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
