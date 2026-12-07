import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { P8 } from './p8-spec';

const DECK_EDGE = 1.33;
const CYLINDER_FRONT = 6.35 + P8.gearShift;

export function p8SmokeboxSaddle() {
  const profile = [
    [DECK_EDGE, 1.785],
    [0.56, 2.35],
    [-0.56, 2.35],
    [-DECK_EDGE, 1.785],
  ];
  const rear = profile.map(([y, z]) => point(CYLINDER_FRONT, y, z));
  const front = profile.map(([y, z]) => point(8.02, y, z));
  return [
    surface(rear, P8.black),
    surface([...front].reverse(), P8.black),
    ...rear.map((p, i) =>
      surface([p, front[i], front[(i + 1) % 4], rear[(i + 1) % 4]], P8.black),
    ),
  ];
}
