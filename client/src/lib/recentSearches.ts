// client/src/lib/recentSearches.ts
// The last 5 searches, kept in this browser only. Storage can be unavailable (private mode,
// blocked cookies), so every access is wrapped in try/catch and simply does nothing on failure.
const KEY = 'ricoverse:recent-searches';
const MAX = 5;

export const getRecentSearches = (): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
};

export const addRecentSearch = (term: string) => {
  const value = term.trim();
  if (!value) return;
  try {
    const next = [
      value,
      ...getRecentSearches().filter((t) => t.toLowerCase() !== value.toLowerCase()),
    ];
    localStorage.setItem(KEY, JSON.stringify(next.slice(0, MAX)));
  } catch {
    // ignore: recent searches are a convenience, not essential
  }
};

export const clearRecentSearches = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};
