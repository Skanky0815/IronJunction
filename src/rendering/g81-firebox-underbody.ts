import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { G81 } from './g81-spec';
const ASH_PAN_HALF = 0.68;
export function g81FireboxUnderbody() {
  const profile = [
    [-1.4, G81.cabFloorZ - 0.035],
    [-1.1, 0.38],
    [0.05, 0.45],
    [0.1, G81.cabFloorZ - 0.035],
  ];
  const left = profile.map(([x, z]) => point(x, -ASH_PAN_HALF, z));
  const right = profile.map(([x, z]) => point(x, ASH_PAN_HALF, z));
  return [
    surface(left, G81.red),
    surface([...right].reverse(), G81.red),
    ...left.map((p, i) => {
      const j = (i + 1) % left.length;
      return surface([p, right[i], right[j], left[j]], G81.red);
    }),
    ...[-1, 1].flatMap(fireboxDetails),
  ];
}
function fireboxDetails(side: number) {
  const y = side * (ASH_PAN_HALF + 0.015);
  return [
    tube(point(-1.08, y, 0.43), point(-0.02, y, 0.495), 0.022, G81.darkRed),
    ...[-1.16, -0.88, -0.6, -0.32].map((x) =>
      tube(
        point(x, y, 0.98),
        point(x, y + side * 0.015, 0.98),
        0.018,
        G81.darkRed,
      ),
    ),
  ];
}
