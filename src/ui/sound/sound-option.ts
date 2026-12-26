import { useState } from 'react';
import { playSound, unlockSound } from './sound-engine';
import { setSoundLevel, soundLevel, type SoundLevel } from './sound-level';

export function useSoundOption() {
  const [sound, setState] = useState(soundLevel);
  const setSound = (level: SoundLevel) => {
    setSoundLevel(level);
    setState(level);
    void unlockSound().then(() => playSound('notice'));
  };
  return { sound, setSound };
}
