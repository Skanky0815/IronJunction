import { previewRegion } from './regions';
import { useEffect, useState } from 'react';

const DARK = 'ironjunction.darkMode';
const FPS = 'ironjunction.showFps';

function stored(key: string) {
  try {
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function store(key: string, on: boolean) {
  try {
    window.localStorage.setItem(key, String(on));
  } catch {
    return;
  }
}

export function applyTheme(dark = stored(DARK)) {
  if (dark) document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
}

export function useDisplayOptions() {
  const [darkMode, setDark] = useState(() => stored(DARK)),
    [showFps, setFps] = useState(() => stored(FPS));
  useEffect(() => {
    function toggle(e: KeyboardEvent) {
      if (e.key !== 'F3' || e.repeat || e.altKey || e.ctrlKey || e.metaKey)
        return;
      e.preventDefault();
      store(FPS, !showFps);
      setFps(!showFps);
    }
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, [showFps]);
  return {
    darkMode,
    setDarkMode: (on: boolean) => {
      if (!previewRegion()) store(DARK, on);
      applyTheme(on);
      setDark(on);
    },
    showFps,
    setShowFps: (on: boolean) => {
      store(FPS, on);
      setFps(on);
    },
  };
}
