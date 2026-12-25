// client/src/lib/recentlyViewed.ts
// The last products this browser looked at (CR-3), newest first. Only slugs are kept; the
// product page fetches fresh prices and stock for them. Storage can be unavailable (private
// mode), so every access is wrapped in try/catch and quietly does nothing on failure.
const KEY = 'ricoverse:recently-viewed';
const MAX = 12;

export const getRecentlyViewed = (): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
};

export const addRecentlyViewed = (slug: string) => {
  try {
    const next = [slug, ...getRecentlyViewed().filter((s) => s !== slug)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore: it's a convenience
  }
};

export const clearRecentlyViewed = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};
