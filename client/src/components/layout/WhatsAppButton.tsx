// client/src/components/layout/WhatsAppButton.tsx
// Floating "chat with us" button (CR-3). Opens WhatsApp (app on phones, web on computers) with a
// message already typed — on a product page it names the product, so the shop knows what it's about.
// Hidden when VITE_WHATSAPP_NUMBER isn't set.
import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { whatsappLink } from '@/lib/contact';

interface WhatsAppButtonProps {
  /** Ready-made message, e.g. "Hi! I have a question about Chikankari Cotton Kurti: <link>" */
  message?: string;
  className?: string;
}

export function WhatsAppButton({
  message = 'Hi RICOVERSE! I have a question.',
  className,
}: WhatsAppButtonProps) {
  const href = whatsappLink(message);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        // WhatsApp's dark green: white on it passes contrast, the bright green doesn't
        'group fixed right-4 bottom-4 z-40 flex h-14 items-center gap-2 rounded-pill bg-[#0f7a5c] pr-5 pl-4 text-paper shadow-card transition-colors hover:bg-[#0b5f48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze sm:right-6 sm:bottom-6',
        className,
      )}
    >
      <MessageCircle className="size-6" aria-hidden="true" />
      <span className="text-sm font-medium">
        Chat<span className="hidden sm:inline"> on WhatsApp</span>
      </span>
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}
