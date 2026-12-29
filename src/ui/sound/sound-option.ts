import { useState } from 'react';
import { unlockSound } from './sound-context';
import { playSound, type SoundName } from './sound-engine';
import { setSoundLevel, soundLevel, type SoundGroup } from './sound-level';

const SAMPLES: Record<SoundGroup, SoundName> = {
  interlocking: 'notice',
  office: 'page',
  loco: 'shuntingWhistle',
  industry: 'woodDoor',
  nature: 'pigeon',
};

export function useVolume(group: SoundGroup) {
  const [level, setState] = useState(() => soundLevel(group));
  const setLevel = (next: number) => {
    setSoundLevel(group, next);
    setState(next);
  };
  const sample = () => void unlockSound().then(() => playSound(SAMPLES[group]));
  return { level, setLevel, sample };
}
