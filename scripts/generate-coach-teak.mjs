import { execFileSync } from 'node:child_process';
const size = 128;
const pixels = Buffer.alloc(size * size * 3);
const boardTones = [
  214, 231, 207, 222, 239, 219, 232, 210, 226, 217, 234, 225, 209, 230, 216,
  237,
];
const pitch = size / boardTones.length;
const tau = Math.PI * 2;
for (let x = 0; x < size; x++) {
  const board = Math.floor(x / pitch);
  const u = x % pitch;
  for (let y = 0; y < size; y++) {
    const v = (tau * y) / size;
    const phase = board * 2.39;
    const grain =
      u + 0.38 * Math.sin(v + phase) + 0.15 * Math.sin(3 * v - phase);
    const figure =
      9 * Math.sin(2.8 * grain + phase) +
      6 * Math.cos(4.7 * grain - 2 * phase) +
      5 * Math.sin(1.3 * grain + v);
    const seam = u === 0 ? -62 : u === 1 ? 12 : 0;
    const tone = boardTones[board] + seam + figure;
    const i = (y * size + x) * 3;
    pixels[i] = Math.min(255, Math.round(tone));
    pixels[i + 1] = Math.min(255, Math.round(tone - 4 * Math.cos(phase)));
    pixels[i + 2] = Math.min(255, Math.round(tone - 9 * Math.cos(phase)));
  }
}
execFileSync(
  'cwebp',
  [
    '-quiet',
    '-q',
    '92',
    '-m',
    '6',
    '-o',
    'src/rendering/assets/coal-materials/teak@0.25x.webp',
    '--',
    '-',
  ],
  { input: Buffer.concat([Buffer.from(`P6\n${size} ${size}\n255\n`), pixels]) },
);
