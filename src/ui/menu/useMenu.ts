import { useRef, useState } from 'react';
import type { CameraPose } from '../../shared/camera-pose';
import { startMenuOnLoad, startWithWelcome } from './start-menu';

export type MenuMode = 'start' | 'pause';

export function useMenu() {
  const [menu, setMenu] = useState<MenuMode | null>(() =>
    startMenuOnLoad() ? 'start' : null,
  );
  const [loading, setLoading] = useState<string | null>(null),
    [welcome, setWelcome] = useState(startWithWelcome),
    [savedMark, setSavedMark] = useState<string | null>(null),
    resume = useRef(false),
    pendingPose = useRef<CameraPose | null | undefined>(undefined);
  return {
    menu,
    setMenu,
    loading,
    setLoading,
    welcome,
    setWelcome,
    savedMark,
    setSavedMark,
    resume,
    pendingPose,
  };
}
