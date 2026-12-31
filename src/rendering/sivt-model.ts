import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { citySand, sivtInlets } from '../shared/t11-geometry';
import { bufferBeam } from './t11-frame';
import { t11Lantern } from './t11-lamps';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import { t11RunningGear, t11WheelParts } from './t11-running-gear';
import { bareSaxonSteel } from './loco-paint';

import { wheelArch } from './t11-wheel-arch';
import { dresdenGear, dresdenDeck } from './sivt-frame';
import { t11MovingGear } from './t11-motion-gear';
import { dresdenBody } from './sivt-body';
const g = cityLayouts.sivt;
const { green, greenLight, black, red } = c;
const sides = [-1, 1],
  half = g.length / 2,
  beam = half - 0.65;
export const dresdenIvLamp = (end: number, s: number) =>
  p(end > 0 ? 5.03 : -5.415, s * 0.98, end > 0 ? 1.49 : 1.55);
export function dresdenIvAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(g.axles[1], 0, g.radius),
    'sand:center': citySand.sivt,
    'coal:fill': sivtInlets.coal,
    'crew:driver': p(-2.85, 0.66, 1.43),
    'crew:fireman': p(-2.85, -0.66, 1.43),
    'crew:driver-rest': p(-3.68, 0.68, 1.43),
  };
  for (const s of sides) {
    a['water:' + (s > 0 ? 'right' : 'left')] = {
      ...sivtInlets.water,
      y: s * sivtInlets.water.y,
    };
    a['crew:' + s] = p(-3.93, s * 1.37, 1.43);
    a['coupling:' + s] = p(s * (half - 0.2), 0, 1.04);
    a['couplingTrigger:' + s] = p(s * half, 0, 1.04);
    [...g.axles, g.leadingAxle, g.trailingAxle].forEach(
      (x, i) => (a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0)),
    );
    for (const side of sides) {
      const l = dresdenIvLamp(s, side);
      a['buffer:' + s + ':' + side] = p(s * half, side * 0.875, 1.04);
      a['lamp:' + s + ':' + side] = l;
      a['light:' + s + ':' + side] = p(l.x + s * 0.11, l.y, l.z);
    }
  }
  return a;
}
export function dresdenIvParts(m: T11Motion, chassis: boolean): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: dresdenIvAnchors() },
    frame(),
    ...sides.flatMap(ends),
    ...gear(m.rotation, false),
    ...(chassis ? [] : [...dresdenBody(), ...hatches(m)]),
  ];
}
export function dresdenIvMoving(m: T11Motion, chassis: boolean) {
  return [...gear(m.rotation, true), ...(chassis ? [] : hatches(m))];
}

function gear(rotation: number, moving: boolean) {
  const parts = [
    ...(moving
      ? t11WheelParts(rotation, true, 'sivt')
      : [...t11RunningGear(rotation, 'sivt'), ...sides.flatMap(dresdenGear)]),
    ...sides.flatMap((s) => t11MovingGear(s, rotation, 'sivt')),
  ];
  return parts.map((q) => ({ ...q, shapes: q.shapes.map(bareSaxonSteel) }));
}
function frame() {
  return t11Part('frame', [
    tube(p(-4.81, -0.97, 0.56), p(-4.81, 0.97, 0.56), 0.224, red),
    ...dresdenDeck(),
    box(4.16, -0.55, 1.245, 0.72, 1.1, 0.29, green),
    box(4.14, -0.57, 1.535, 0.76, 1.14, 0.033, black),
    ...sides.flatMap(frameSide),
  ]);
}
function frameSide(s: number) {
  const y = s * 0.58 - 0.07,
    a = g.trailingAxle,
    b = g.leadingAxle,
    r = g.leadingRadius + 0.08;
  return [
    box(-beam, y, 1.18, beam + 3.98, 0.14, 0.18, red),
    box(-beam, y, 0.4, a - r + beam, 0.14, 0.78, red),
    box(a + r, y, 0.4, b - a - 2 * r, 0.14, 0.78, red),
    box(b + r, y, 0.28, beam - b - r, 0.14, 0.9, red),
    ...[a, b].flatMap((x) => wheelArch(y, x, 1.18, g.leadingRadius)),
    box(4.86, s * 0.718 - 0.045, 0.06, 0.085, 0.09, 0.88, red),
    ...[-4.18, -3.69].map((x) =>
      box(x, s * 1.28 - 0.03, 0.36, 0.046, 0.06, 1, red),
    ),
    ...[0.36, 0.71, 1.06].map((z) =>
      box(-4.22, s * 1.3 - 0.11, z, 0.606, 0.22, 0.038, red),
    ),
  ];
}
function endBeam(end: number) {
  const part = bufferBeam(end);
  const shapes =
    end > 0
      ? part.shapes
      : [
          box(-0.08, -1.29, 0.87, 0.16, 2.58, 0.49, red),
          ...sides.map((s) =>
            box(-0.104, s * 0.875 - 0.16, 0.88, 0.024, 0.32, 0.32, red),
          ),
          ...part.shapes,
        ];
  return { ...part, shapes, origin: p(end * beam) };
}
function ends(end: number) {
  return [
    endBeam(end),
    ...sides.map((s) => {
      const { x, y, z } = dresdenIvLamp(end, s);
      return t11Part('lamp:' + end + ':' + s, [
        box(
          x - 0.08,
          y - 0.082,
          end > 0 ? 1.245 : 1.283,
          end > 0 ? 0.16 : 0.21,
          0.164,
          0.14,
          black,
        ),
        ...t11Lantern(x, y, z, end),
      ]);
    }),
  ];
}
function hatches(m: T11Motion) {
  return [
    ...sides.map((s) =>
      tiltT11Part(
        t11Part(
          'hatch:water:' + s,
          [tube(p(-0.19), p(-0.19, 0, 0.021), 0.19, green)],
          p(
            sivtInlets.water.x + 0.19,
            s * sivtInlets.water.y,
            sivtInlets.water.z - 0.021,
          ),
        ),
        'y',
        1.45 * t11Opening(m.water),
      ),
    ),
    tiltT11Part(
      t11Part(
        'hatch:sand:0',
        [tube(p(-0.325), p(-0.325, 0, 0.044), 0.325, greenLight)],
        p(0.365, 0, citySand.sivt.z - 0.044),
      ),
      'y',
      1.45 * t11Opening(m.sand),
    ),
  ];
}
