// client/src/lib/contact.ts
// The shop's contact details (CR-3) — used by the WhatsApp button, the footer and invoices.
// The number comes from VITE_WHATSAPP_NUMBER in client/.env, so it can change without code.

/** "+880 1318-835735" / "01318835735" → "8801318835735" (what wa.me wants), or "" if unusable */
export const toWhatsAppDigits = (input = '') => {
  const digits = input.replace(/\D/g, '');
  if (/^01[3-9]\d{8}$/.test(digits)) return `88${digits}`;
  if (/^8801[3-9]\d{8}$/.test(digits)) return digits;
  return '';
};

/** "8801318835735" → "+880 1318-835735" */
export const formatIntlPhone = (digits: string) =>
  digits ? `+880 ${digits.slice(3, 7)}-${digits.slice(7)}` : '';

const whatsappDigits = toWhatsAppDigits(import.meta.env.VITE_WHATSAPP_NUMBER);

export const SHOP_INFO = {
  name: 'RICOVERSE',
  tagline: 'Considered clothing — designed in Dhaka',
  city: 'Dhaka, Bangladesh',
  phone: formatIntlPhone(whatsappDigits),
  website: typeof window === 'undefined' ? '' : window.location.host,
} as const;

/** A wa.me link that opens a chat with the shop, with the message already typed */
export const whatsappLink = (message: string) =>
  whatsappDigits ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}` : null;
