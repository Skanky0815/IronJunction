import {
  G1,
  G2,
  G51,
  P32,
  type SingleLeadingGear,
} from '../shared/s1-geometry';
import { g81Phase } from './g81-motion-points';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { flatRod } from './flat-rod';
import { ostbahnGear } from './g1-gear';
import { marschValveGear } from './g2-running';

export function insideGear(s: number, rotation: number, g: SingleLeadingGear) {
  if (g === G2) return marschValveGear(s, rotation);
  if (g === G1) return ostbahnGear(s, rotation);
  const phase = g81Phase(s, rotation) + Math.PI / 2;
  const x = g.drivers[g === P32 ? 0 : 1];
  const pin = point(
    x + 0.062 * Math.cos(phase),
    s * 0.32,
    g.radius + 0.062 * Math.sin(phase),
  );
  const slide = point(pin.x + 2.42, pin.y, 1.14);
  return g3Part('eccentric:' + s, [
    tube(
      { ...pin, y: pin.y - 0.06 },
      { ...pin, y: pin.y + 0.06 },
      0.155,
      c.darkRed,
    ),
    flatRod(pin, slide, 0.037, c.gearSteel),
    tube(
      slide,
      point(g === G51 ? 5.06 : g === P32 ? 4.34 : 5.89, pin.y, 1.14),
      0.044,
      c.gearSteel,
    ),
  ]);
}
