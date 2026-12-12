import { boardRow } from './cargo-boards';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';

export function finishedBoards(length: number, width: number, layers: number) {
  const count = Math.max(3, Math.round(width / 0.22));
  return Array.from({ length: layers }, (_, row) => [
    ...[-length * 0.35, length * 0.35].map((x) =>
      box(
        x - 0.06,
        -width / 2,
        row * 0.15,
        0.12,
        width,
        0.045,
        0x746048,
        'hutTimber',
      ),
    ),
    ...boardRow(length, width, count, 0.045 + row * 0.15, 0.105),
  ]).flat();
}
export function boardBundle(
  length: number,
  width: number,
  layers: number,
): Part['shapes'] {
  const top = 0.045 + (layers - 1) * 0.15 + 0.105;
  return [
    ...finishedBoards(length, width, layers),
    ...[-length * 0.3, length * 0.3].flatMap((x) => [
      box(x - 0.018, -width / 2, top + 0.002, 0.036, width, 0.01, 0x4b4539),
      ...[-1, 1].map((side) =>
        box(
          x - 0.018,
          (side * width) / 2 - 0.006,
          0,
          0.036,
          0.012,
          top,
          0x4b4539,
        ),
      ),
    ]),
  ];
}
