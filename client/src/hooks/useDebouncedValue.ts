// client/src/hooks/useDebouncedValue.ts
// Returns `value` only after it has stopped changing for `delay` ms.
// Used for live search: we ask the API once the user pauses typing, not on every key press.
import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
