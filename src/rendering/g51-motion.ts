import { G51 as g } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { tube, box } from './platform-primitives';
import { g81Phase } from './g81-motion-points';
import { flutedRod } from './p8-running-gear';

export function goodsPoints(s: number, rotation: number) {
  const a = g81Phase(s, rotation);
  const dx = 0.5 * g.stroke * Math.cos(a),
    dz = 0.5 * g.stroke * Math.sin(a);
  const [rear, drive, pin] = g.drivers.map((x) =>
    point(x + dx, s * 1.01, g.radius + dz),
  );
  const shoe = point(
    drive.x + Math.sqrt(2.02 ** 2 - dz ** 2),
    s * 1.14,
    g.radius,
  );
  return { rear, drive, pin, shoe };
}

export function goodsRods(s: number, rotation: number) {
  const { rear, drive, pin, shoe } = goodsPoints(s, rotation);
  const y = shoe.y;
  return [
    g3Part('coupling-rods:' + s, [
      ...flutedRod(rear, drive, s, 0.056, c.gearSteel),
      ...flutedRod(drive, pin, s, 0.056, c.gearSteel),
      ...[rear, drive, pin].map((p) =>
        tube(
          { ...p, y: s * 0.84 },
          { ...p, y: p === drive ? s * 1.216 : s * 1.068 },
          0.083,
          c.red,
        ),
      ),
    ]),
    g3Part('connecting-rod:' + s, [
      ...flutedRod({ ...drive, y }, shoe, s, 0.069, c.gearSteel),
      tube(shoe, point(4.88, y, g.radius), 0.038, c.gearSteel),
      box(
        shoe.x - 0.105,
        y - 0.055,
        g.radius - 0.08,
        0.21,
        0.11,
        0.16,
        c.gearSteel,
      ),
    ]),
  ];
}
