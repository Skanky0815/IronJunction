import { box } from './platform-primitives';
export function expressBadges(side: number) {
  return [
    box(0.25, side * 1.55 - 0.012, 3.15, 0.8, 0.024, 0.23, 0x34362c),
    ...[-5.8, 6.1].map((x) =>
      box(x - 0.1, side * 1.56 - 0.012, 1.71, 0.2, 0.024, 0.24, 0x333830),
    ),
  ];
}
