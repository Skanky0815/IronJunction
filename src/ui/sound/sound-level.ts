export const SOUND_LEVELS = ['off', 'quiet', 'normal', 'loud'] as const;
export type SoundLevel = (typeof SOUND_LEVELS)[number];

const KEY = 'ironjunction.sound';
const VOLUME: Record<SoundLevel, number> = {
  off: 0,
  quiet: 0.25,
  normal: 0.55,
  loud: 1,
};

const known = (value: string | null): value is SoundLevel =>
  SOUND_LEVELS.includes(value as SoundLevel);

export function soundLevel(): SoundLevel {
  try {
    const stored = window.localStorage.getItem(KEY);
    return known(stored) ? stored : 'normal';
  } catch {
    return 'normal';
  }
}

export function setSoundLevel(level: SoundLevel) {
  try {
    window.localStorage.setItem(KEY, level);
  } catch {
    return;
  }
}

export const soundVolume = () => VOLUME[soundLevel()];
