import { useEffect, useState } from 'react';

function read(key: string, fallback: boolean) {
  try {
    const value = window.localStorage.getItem(key);
    return value === 'true' ? true : value === 'false' ? false : fallback;
  } catch {
    return fallback;
  }
}

export function useStoredBoolean(name: string, fallback: boolean) {
  const key = `ironjunction.${name}`;
  const [value, setValue] = useState(() => read(key, fallback));
  useEffect(() => {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      return;
    }
  }, [key, value]);
  return [value, setValue] as const;
}
