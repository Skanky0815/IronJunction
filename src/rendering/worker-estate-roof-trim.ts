import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { ESTATE as H } from './worker-estate-layout';

export function estateDrainage() {
  const x = H.width / 2 + 0.32,
    y = H.depth / 2 + 0.32;
  return [-1, 1].flatMap((s) => [
    tube(point(-x, s * y, H.eave), point(x, s * y, H.eave), 0.065, 0x7d817a),
    tube(point(s * x, -y, H.eave), point(s * x, y, H.eave), 0.065, 0x7d817a),
    ...[-1, 1].map((t) =>
      tube(
        point(s * (x - 0.5), t * (H.depth / 2 + 0.05), 0.15),
        point(s * (x - 0.5), t * (H.depth / 2 + 0.05), H.eave),
        0.038,
        0x7d817a,
      ),
    ),
  ]);
}
export function estateChimneys(): Part[] {
  return [-3.2, 3.2].map((x, i) => ({
    id: `house:chimney:estate:${i}`,
    parent: 'house',
    origin: point(x, -0.6),
    anchors: { outlet: point(0, 0, 11.15) },
    shapes: [
      box(-0.3, -0.25, 9.65, 0.6, 0.5, 1.4, 0x9a5d44, 'hutBrick'),
      box(-0.35, -0.3, 10.97, 0.7, 0.6, 0.12, 0x965b40, 'hutBrick'),
      box(-0.22, -0.17, 11.095, 0.44, 0.34, 0.005, 0x3b3830),
    ],
  }));
}
