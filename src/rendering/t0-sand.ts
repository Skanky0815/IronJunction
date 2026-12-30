import { t0Sand, t0Inlets } from '../shared/t11-geometry';
import { point as p } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import { T11, t11Part } from './t11-spec';

export function sandHopper(s: number) {
  const { x, y, z } = t0Sand(s);
  const edge = (i: number, h: number, r: number) =>
    p(
      x + r * Math.cos((i * Math.PI) / 8),
      y + r * Math.sin((i * Math.PI) / 8),
      h,
    );
  return t11Part('sand-box:' + s, [
    ...Array.from({ length: 16 }, (_, i) =>
      surface(
        [
          edge(i, 1.27, 0.078),
          edge(i + 1, 1.27, 0.078),
          edge(i + 1, z, 0.156),
          edge(i, z, 0.156),
        ],
        T11.greenLight,
      ),
    ),
    tube(p(x, y, z - 0.045), p(x, y, z - 0.004), 0.17, T11.black),
    tube(p(x, y, z - 0.004), p(x, y, z - 0.002), 0.138, 0x89724d),
    tube(p(x, y, 1.205), p(x, y, 1.285), 0.09, T11.black),
    ...sandPipe(s),
  ]);
}

function sandPipe(s: number) {
  const { x, y } = t0Sand(s);
  const bend = p(-0.34, s * 0.645, 0.94);
  const clamp = p(-0.99, s * 0.645, 0.49);
  const tip = p(-1.32, s * 0.745, 0.08);
  return [
    tube(p(x, y, 1.17), bend, 0.019, T11.red),
    tube(bend, clamp, 0.019, T11.red),
    tube(
      p(clamp.x, s * 0.58, clamp.z),
      p(clamp.x, s * 0.68, clamp.z),
      0.04,
      T11.darkRed,
    ),
    tube(clamp, tip, 0.019, T11.red),
  ];
}

export function omnibusHatches(motion: T11Motion) {
  const { x, y, z } = t0Inlets.water;
  return [
    ...sandLids(motion.sand),
    tiltT11Part(
      t11Part(
        'hatch:water:1',
        [tube(p(-0.153, 0, 0), p(-0.153, 0, 0.04), 0.153, T11.green)],
        p(x + 0.153, y, z - 0.04),
      ),
      'y',
      1.45 * t11Opening(motion.water),
    ),
  ];
}
function sandLids(opening: number) {
  return [-1, 1].map((s) => {
    const { x, y, z } = t0Sand(s);
    return tiltT11Part(
      t11Part(
        'hatch:sand:' + s,
        [
          tube(p(-0.17, 0, 0), p(-0.17, 0, 0.03), 0.17, T11.green),
          tube(p(-0.17, 0, 0.03), p(-0.17, 0, 0.064), 0.031, T11.black),
        ],
        p(x + 0.17, y, z),
      ),
      'y',
      1.45 * t11Opening(opening),
    );
  });
}
