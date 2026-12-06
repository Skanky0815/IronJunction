import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { P8 } from './p8-spec';
export function p8SmokeboxSaddle() {
  const profile = [
    [-0.92, 1.785],
    [0.92, 1.785],
    [0.56, 2.35],
    [-0.56, 2.35],
  ];
  const rear = profile.map(([y, z]) => point(P8.smokeboxRear, y, z));
  const front = profile.map(([y, z]) => point(8.02, y, z));
  return [
    surface([...rear].reverse(), P8.black),
    surface(front, P8.black),
    ...rear.map((p, i) =>
      surface([p, rear[(i + 1) % 4], front[(i + 1) % 4], front[i]], P8.black),
    ),
  ];
}
