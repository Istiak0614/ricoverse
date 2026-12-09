// client/src/components/Logo.tsx
// The RICOVERSE logo. To use your own logo, just add the file — no code changes:
//   client/src/assets/brand/logo.svg         (or .png / .webp) — for light backgrounds
//   client/src/assets/brand/logo-light.svg   (optional)        — for dark backgrounds (admin sidebar)
// Without a file, the text wordmark below is shown. SVG is best: sharp at every size and tiny.
import { Link } from 'react-router';
import { cn } from '@/lib/cn';

// Vite finds the files at build time; missing files simply aren't in the list
const logoFiles = import.meta.glob<string>('/src/assets/brand/logo.{svg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const lightLogoFiles = import.meta.glob<string>('/src/assets/brand/logo-light.{svg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const LOGO = Object.values(logoFiles)[0];
const LIGHT_LOGO = Object.values(lightLogoFiles)[0];

interface LogoProps {
  className?: string;
  /** "light" = white logo for dark backgrounds */
  tone?: 'dark' | 'light';
  /** Where the logo links to (default: home) */
  to?: string;
}

export function Logo({ className, tone = 'dark', to = '/' }: LogoProps) {
  const src = tone === 'light' ? (LIGHT_LOGO ?? LOGO) : LOGO;
  // No light version? Turn the normal logo white with a CSS filter (works for one-colour logos)
  const needsInvert = tone === 'light' && !LIGHT_LOGO && Boolean(LOGO);

  return (
    <Link
      to={to}
      aria-label="RICOVERSE home"
      className={cn(
        'inline-flex shrink-0 items-center',
        !src && 'font-display text-xl font-semibold tracking-[0.18em] sm:text-2xl',
        !src && (tone === 'light' ? 'text-paper' : 'text-ink'),
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt="RICOVERSE"
          className={cn(
            'h-7 w-auto max-w-40 object-contain sm:h-8',
            needsInvert && 'brightness-0 invert',
          )}
        />
      ) : (
        'RICOVERSE'
      )}
    </Link>
  );
}
