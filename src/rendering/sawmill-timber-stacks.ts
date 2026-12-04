import type { Part } from './modular/assembly';
import { box } from './platform-primitives';

export function finishedBoards(length: number, width: number, layers: number) {
  const count = Math.max(3, Math.round(width / 0.22));
  return Array.from({ length: layers }, (_, row) => [
    ...[-length * 0.35, length * 0.35].map((x) =>
      box(
        x - 0.06,
        -width / 2,
        0.12 + row * 0.15,
        0.12,
        width,
        0.045,
        0x746048,
        'hutTimber',
      ),
    ),
    ...Array.from({ length: count }, (_, i) =>
      plank(
        length,
        width / count - 0.018,
        -width / 2 + (i * width) / count,
        0.165 + row * 0.15,
      ),
    ).flat(),
  ]).flat();
}
function plank(length: number, width: number, y: number, z: number) {
  return [
    box(-length / 2, y, z, length, width, 0.095, 0xc3ac7f, 'timber'),
    ...[-1, 1].map((side) =>
      box((side * length) / 2 - 0.006, y, z, 0.012, width, 0.095, 0xc6ad7c),
    ),
  ];
}
export function boardBundle(
  length: number,
  width: number,
  layers: number,
): Part['shapes'] {
  const top = 0.165 + (layers - 1) * 0.15 + 0.095;
  return [
    ...finishedBoards(length, width, layers),
    ...[-length * 0.3, length * 0.3].flatMap((x) => [
      box(x - 0.018, -width / 2, top + 0.002, 0.036, width, 0.01, 0x4b4539),
      ...[-1, 1].map((side) =>
        box(
          x - 0.018,
          (side * width) / 2 - 0.006,
          0.12,
          0.036,
          0.012,
          top - 0.12,
          0x4b4539,
        ),
      ),
    ]),
  ];
}
