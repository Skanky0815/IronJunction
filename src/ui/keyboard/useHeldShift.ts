import { useEffect, useState } from 'react';
import { isCapturing } from './bindings';
import { ignoredTarget } from './useKeyboardShortcuts';

function pressesShift(event: KeyboardEvent) {
  return (
    event.key === 'Shift' && !isCapturing() && !ignoredTarget(event.target)
  );
}

export function useHeldShift() {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (pressesShift(event)) setHeld(true);
    };
    const up = (event: KeyboardEvent) => {
      if (event.key === 'Shift' || !event.shiftKey) setHeld(false);
    };
    const release = () => setHeld(false);
    const hidden = () => {
      if (document.visibilityState === 'hidden') setHeld(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, []);
  return held;
}
