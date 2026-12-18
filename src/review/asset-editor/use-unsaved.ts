import { useEffect } from 'react';

const QUESTION = 'Ungespeicherte Änderungen verwerfen?';

export function confirmDiscard(count: number) {
  return count === 0 || window.confirm(QUESTION);
}

export function useUnsavedWarning(count: number) {
  useEffect(() => {
    if (!count) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [count]);
}
