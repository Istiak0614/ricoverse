// client/src/lib/cn.ts
// Merge Tailwind classes safely: cn('px-4', isActive && 'bg-ink', className)
import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Tell tailwind-merge about our custom font sizes (index.css → --text-*). Without this it
// thinks "text-eyebrow" is a colour and drops it when a colour like "text-ink-soft" follows.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: ['eyebrow'] }] } },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
