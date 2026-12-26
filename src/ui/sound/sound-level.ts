const KEYS = {
  interlocking: 'ironjunction.sound',
  loco: 'ironjunction.sound.loco',
};
export type SoundGroup = keyof typeof KEYS;

export const LOUDEST = 100;
const DEFAULT_LEVEL = 70;
const LOUDNESS_CURVE = 1.7;

const valid = (level: number) => level >= 0 && level <= LOUDEST;

export function soundLevel(group: SoundGroup) {
  try {
    const stored = window.localStorage.getItem(KEYS[group]);
    const level = stored === null ? NaN : Number(stored);
    return valid(level) ? level : DEFAULT_LEVEL;
  } catch {
    return DEFAULT_LEVEL;
  }
}

export function setSoundLevel(group: SoundGroup, level: number) {
  try {
    window.localStorage.setItem(KEYS[group], String(level));
  } catch {
    return;
  }
}

export const soundVolume = (group: SoundGroup) =>
  (soundLevel(group) / LOUDEST) ** LOUDNESS_CURVE;
export const anySound = () =>
  soundVolume('interlocking') > 0 || soundVolume('loco') > 0;
