export function textSeed(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++)
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function hash(seed: number, index: number) {
  let h = (seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function dice(seed: number, puff: number) {
  let draw = 0;
  return (low = 0, high = 1) =>
    low + (high - low) * hash(seed, puff * 16 + draw++);
}
export type Dice = ReturnType<typeof dice>;
