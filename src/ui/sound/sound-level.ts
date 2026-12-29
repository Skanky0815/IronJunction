const KEYS = {
  office: 'ironjunction.sound.office',
  nature: 'ironjunction.sound.nature',
  interlocking: 'ironjunction.sound',
  loco: 'ironjunction.sound.loco',
  industry: 'ironjunction.sound.industry',
};
export type SoundGroup = keyof typeof KEYS;

export const LOUDEST = 100;
const DEFAULT_LEVEL = 70;
const LOUDNESS_CURVE = 1.7;

const valid = (level: number) => level >= 0 && level <= LOUDEST;

const levels = new Map<SoundGroup, number>();

if (typeof window !== 'undefined')
  window.addEventListener('storage', ({ key }) => {
    if (key === null) levels.clear();
    else if (key === KEYS.office) levels.delete('office');
    else if (key === KEYS.nature) levels.delete('nature');
    else if (key === KEYS.industry) levels.delete('industry');
    else if (key === KEYS.loco) levels.delete('loco');
    else if (key === KEYS.interlocking) levels.delete('interlocking');
  });

function readLevel(group: SoundGroup) {
  try {
    const stored = window.localStorage.getItem(KEYS[group]);
    const level = stored === null ? NaN : Number(stored);
    return valid(level) ? level : DEFAULT_LEVEL;
  } catch {
    return DEFAULT_LEVEL;
  }
}

export function soundLevel(group: SoundGroup) {
  const cached = levels.get(group);
  if (cached !== undefined) return cached;
  const level = readLevel(group);
  levels.set(group, level);
  return level;
}

export function setSoundLevel(group: SoundGroup, level: number) {
  if (!valid(level)) return;
  levels.set(group, level);
  try {
    window.localStorage.setItem(KEYS[group], String(level));
  } catch {
    return;
  }
}

export const soundVolume = (group: SoundGroup) =>
  (soundLevel(group) / LOUDEST) ** LOUDNESS_CURVE;
export const anySound = () =>
  soundVolume('interlocking') > 0 ||
  soundVolume('office') > 0 ||
  soundVolume('loco') > 0 ||
  soundVolume('industry') > 0 ||
  soundVolume('nature') > 0;
