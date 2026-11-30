// client/src/components/layout/NewsletterForm.tsx
// FRONTEND VERSION: validates the email and shows a thank-you message.
// Saving the email (a newsletter API or Brevo) is connected later by Integration via `onSubscribe`.
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';

interface NewsletterFormProps {
  onSubscribe?: (email: string) => Promise<void>;
}

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function NewsletterForm({ onSubscribe }: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isEmail(email.trim())) {
      setStatus('error');
      setMessage('Enter a valid email address');
      return;
    }
    setStatus('loading');
    try {
      await onSubscribe?.(email.trim());
      setStatus('done');
      setMessage("Thank you — you're on the list.");
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Something went wrong. Please try again.');
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-md">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === 'error') setStatus('idle');
          }}
          placeholder="Your email address"
          aria-invalid={status === 'error' || undefined}
          aria-describedby="newsletter-message"
          className="h-12 min-w-0 flex-1 border border-r-0 border-taupe bg-paper px-4 text-sm placeholder:text-muted/70 focus:border-ink focus:outline-none"
        />
        <Button type="submit" size="lg" isLoading={status === 'loading'} className="shrink-0">
          Subscribe
        </Button>
      </div>
      <p
        id="newsletter-message"
        role={status === 'error' ? 'alert' : 'status'}
        className={status === 'error' ? 'mt-2 text-xs text-error' : 'mt-2 text-xs text-success'}
      >
        {status === 'error' || status === 'done' ? message : ''}
      </p>
    </form>
  );
}
