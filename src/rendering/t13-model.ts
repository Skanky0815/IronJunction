import { surfaceHeater } from './t13-heater';
import {
  point,
  placeAssembly,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { enginePaint } from './engine-paint';
import {
  t13Coal,
  t13Sand,
  t13Ladder,
  t13Layouts,
  type UnionKey,
} from '../shared/t13-layout';
import type { T11Motion } from './t11-motion';
import { cityAnchors } from './t11-variants';
import { t11Anchors } from './t11-anchors';
import type { Plaque } from './loco-plate-lettering';
import { unionDrive, unionFrame } from './t13-drive';
import { unionHatches, unionBody } from './t13-body';
const paint = {
  t13o: enginePaint(0x304637, 0x425947, 0x883b30, 0x622b21, 0xc0a164),
  t13el: enginePaint(0x24352a, 0x354a39, 0x812d22, 0x61231d, 0xc67839),
};
export function unionPlates(key: UnionKey): Plaque[] {
  const front: Plaque = [
    'front',
    0.16,
    1.26,
    2.28,
    { text: '', serial: true, height: 0.156 },
  ];
  if (key === 't13' || key === 't131p')
    return [front, ['emblem', -2.44, 1.3, 2.35], ['cab', -2.44, 1.3, 2]];
  return [
    front,
    [
      'cab',
      -2.44,
      1.3,
      2.33,
      { text: key === 't13el' ? 'E.L.' : 'G.O.E.', height: 0.122 },
    ],
    [
      'cab',
      -2.44,
      1.3,
      2.035,
      { text: key === 't131' ? 'T 13.1' : 'T 13', height: 0.11 },
    ],
  ];
}
export function unionAnchors(key: UnionKey = 't13') {
  const { axles, radius, height } = t13Layouts[key];
  const a: Record<string, Vec3> = cityAnchors('t93', t11Anchors());
  for (const [id, v] of Object.entries(a)) {
    if (id.startsWith('wheel:')) v.x = axles[Number(id.split(':')[1])];
    if (/^(coupling|buffer|lamp|light)/.test(id)) v.x += Math.sign(v.x) * 0.2;
  }
  return {
    ...a,
    'motion:drive-axle': point(axles[1], 0, radius),
    'smoke:chimney': point(3.88, 0, height),
    'crew:1': { ...t13Ladder },
    'crew:-1': { ...t13Ladder, y: -t13Ladder.y },
    'sand:fill': { ...t13Sand },
    'coal:fill': { ...t13Coal },
    'hatch:coal': point(-3.935, 0, 2.7),
    'crew:bunker-rear': point(-5, 0, 2.454),
  };
}
function family(q: Part, key: UnionKey): Part {
  const id = q.id.replace(/^t11:/, 't13:');
  return {
    ...q,
    id,
    parent: 't13',
    shapes:
      key === 't13' || key === 't131p'
        ? q.shapes
        : q.shapes.map((shape) =>
            paint[key === 't131' ? 't13o' : key](id.endsWith(':rim'), shape),
          ),
  };
}
function unionRoot(key: UnionKey, moving: boolean) {
  return {
    id: 't13',
    origin: point(),
    shapes: [],
    anchors: moving ? {} : unionAnchors(key),
  };
}
export function placedUnion(
  key: UnionKey,
  angle: number,
  motion: T11Motion,
  chassis: boolean,
  moving = false,
) {
  const { axles } = t13Layouts[key],
    hot = key === 't131' || key === 't131p';
  const single = key !== 't13' && key !== 't131p';
  const parts = [
    ...unionDrive(motion.rotation, moving, axles),
    ...(moving ? [] : unionFrame(axles, hot, single)),
    ...(chassis || moving ? [] : unionBody(single)),
    ...(hot && !moving && !chassis ? [surfaceHeater()] : []),
    ...(chassis ? [] : unionHatches(motion)),
  ];
  const root = unionRoot(key, moving);
  return placeAssembly(
    { id: 't13', parts: [root, ...parts.map((q) => family(q, key))] },
    {},
  ).map((q) => ({
    ...q,
    position: transform(q.position, point(), angle),
    angle: q.angle + angle,
  }));
}
