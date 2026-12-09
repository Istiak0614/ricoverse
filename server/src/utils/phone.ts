// server/src/utils/phone.ts
// Bangladeshi mobile numbers are stored in ONE format: 01XXXXXXXXX (11 digits).
// "+880 1712-345678", "8801712345678" and "01712345678" all become "01712345678",
// so the same person can't register twice by typing their number differently.
export const normalizeBdPhone = (input: string): string | null => {
  const digits = input.replace(/[\s\-().]/g, '').replace(/^\+/, '');
  const local = digits.startsWith('880') ? `0${digits.slice(3)}` : digits;
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
};

/** "01712345678" → "01712-345678" (for display) */
export const formatBdPhone = (phone: string) => `${phone.slice(0, 5)}-${phone.slice(5)}`;
