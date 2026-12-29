import { S36 } from '../shared/s36-geometry';
import { point as p, transform, type PlacedPart } from './modular/assembly';
import { part, black, gold, type Bogies } from './s36-gear';
import { tube, surface } from './platform-primitives';
import { rotatePoint, tiltT11Part } from './t11-hinge';
import {
  exposedChamber,
  swivelDoor,
  workshopMotion,
  workshopParts,
} from './workshop-model';
export type S36Motion = {
  water?: number;
  sand?: number;
  door?: number;
  cleaning?: number;
  fill?: number;
  bogies?: Bogies;
};
function cover(
  lid: ReturnType<typeof part>,
  angle: number,
  handle: ReturnType<typeof p>,
) {
  return {
    ...tiltT11Part(lid, 'y', angle),
    anchors: { handle: rotatePoint(handle, 'y', angle) },
  };
}
function oval(z: number, inset = 0) {
  return Array.from({ length: 20 }, (_, i) => {
    const a = (i * Math.PI) / 10;
    return p(
      0.37 + (0.37 - inset) * Math.cos(a),
      (0.235 - inset) * Math.sin(a),
      z,
    );
  });
}
function band(
  a: ReturnType<typeof oval>,
  b: ReturnType<typeof oval>,
  color: number,
) {
  return a.map((q, i) => {
    const j = (i + 1) % a.length;
    return surface([q, a[j], b[j], b[i]], color, 'locomotivePaint');
  });
}
function waterCover(s: number, green: number, hinge: typeof S36.sandHinge) {
  const top = oval(0.04, 0.012);
  const lid = part(
    'hatch:water:' + s,
    [
      ...band(oval(0), top, green),
      surface(top, green, 'locomotivePaint'),
      surface(oval(0).reverse(), black),
      tube(p(0.47, 0, 0.063), p(0.61, 0, 0.063), 0.025, gold),
    ],
    hinge,
  );
  return lid;
}
export function waterLid(
  s: number,
  green: number,
  open = 0,
  hinge = S36.waterHinge(s),
) {
  const base = oval(0, 0.01),
    inside = oval(0, 0.045);
  const neck = part(
    'water-neck:' + s,
    [
      ...band(oval(-0.075, 0.01), base, green),
      ...band(base, inside, green),
      ...band(inside, oval(-0.07, 0.045), black),
      surface(oval(-0.069, 0.045), black),
      tube(p(0, -0.105), p(0, 0.105), 0.025, black),
    ],
    hinge,
  );
  const lid = waterCover(s, green, hinge);
  return [neck, cover(lid, -open * 1.48, p(0.54, 0, 0.063))];
}
export function sandLid(green: number, open = 0, hinge = S36.sandHinge) {
  return cover(
    part(
      'hatch:sand',
      [
        tube(p(0.21), p(0.21, 0, 0.03), 0.21, green),
        tube(p(0.14, 0, 0.046), p(0.28, 0, 0.046), 0.022, black),
        tube(p(0, -0.09), p(0, 0.09), 0.021, green),
      ],
      hinge,
    ),
    -open * 1.6,
    p(0.21, 0, 0.046),
  );
}
function openDoor(door: PlacedPart, m: S36Motion, id: string) {
  return m.cleaning
    ? workshopParts(
        door,
        workshopMotion(m.cleaning, 11 - m.cleaning),
        id === 'bay55',
      )
    : [
        swivelDoor(door, m.door ?? 0),
        ...(id === 'p35n' || id === 'g34h' ? [exposedChamber(door)] : []),
      ];
}
export function servicePose(
  parts: PlacedPart[],
  m: S36Motion,
  id = 's36',
  hinge = S36.doorHinge,
) {
  if (!m.door && !m.cleaning) return parts;
  const door = parts.find((q) => q.id === id + ':smokebox-door');
  if (!door) return parts;
  door.anchors = { hinge };
  const opened = openDoor(door, m, id);
  return parts.flatMap((q) => {
    if (q === door) return opened;
    if (q.id !== id + ':lamp:1:0') return [q];
    const { angle, position } = opened[0],
      lamp = transform(q.origin, position, angle),
      root = parts[0];
    const local = transform(
      p(lamp.x - root.position.x, lamp.y - root.position.y, lamp.z),
      p(),
      -root.angle,
    );
    root.anchors!['lamp:1:0'] = local;
    root.anchors!['light:1:0'] = transform(p(0.14), local, angle - root.angle);
    return [{ ...q, angle, position: lamp }];
  });
}
