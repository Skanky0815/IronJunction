import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3SmokeboxBase() {
  const front = [
    point(2.97, -1.08, 1.285),
    point(2.97, 1.08, 1.285),
    point(2.97, 0.635, 2.12),
    point(2.97, -0.635, 2.12),
  ];
  const rear = [
    point(1.94, -1.08, 1.285),
    point(1.94, 1.08, 1.285),
    point(1.94, 0.635, 2.12),
    point(1.94, -0.635, 2.12),
  ];
  return [
    surface(front, T3.black),
    surface([...rear].reverse(), T3.black),
    ...front.map((p, i) =>
      surface([p, rear[i], rear[(i + 1) % 4], front[(i + 1) % 4]], T3.black),
    ),
    ...Array.from({ length: 17 }, (_, i) => {
      const y = -0.76 + i * 0.095;
      return tube(
        point(2.975, y, 1.46),
        point(2.991, y, 1.46),
        0.012,
        0x686d60,
      );
    }),
  ];
}
