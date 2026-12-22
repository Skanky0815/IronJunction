import { point as p, transform, type PlacedPart } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c } from './t11-spec';
import { tiltT11Part } from './t11-hinge';
import { part, sides, line } from './t18-gear';
import { swivelDoor, workshopMotion, workshopParts } from './workshop-model';

export const closed = { water: 0, coal: 0, sand: 0, door: 0, cleaning: 0 };
export type T18Service = typeof closed;
export const coalHinge = p(-5.76, 0, 2.72);
export const waterHinge = (s: number) => p(0.37, s * 0.87, 2.79);
export const sandHinge = p(-0.005, 0, 3.956);
export const doorOffset = 0.74;

function coalLid(s: number, opening: number) {
  const lid = part(
    'hatch:coal:' + s,
    [
      box(-1.1, s * 0.69 - 0.683, 0, 1.1, 1.366, 0.03, c.black),
      ...[0.06, 0.96].map((y) =>
        box(-1.08, y * s - 0.034, 0.03, 1.03, 0.068, 0.024, c.black),
      ),
      tube(p(0, s * 0.69 - 0.56, 0), p(0, s * 0.69 + 0.56, 0), 0.032, c.black),
    ],
    coalHinge,
  );
  return tiltT11Part(lid, 'y', opening * 1.35);
}
function waterLid(s: number, opening: number) {
  const y = s * 0.25;
  const lid = part(
    'hatch:water:' + s,
    [
      box(-0.52, y - 0.25, 0, 1.04, 0.5, 0.036, c.green),
      ...line(
        [
          p(-0.09, y, 0.036),
          p(-0.09, y, 0.115),
          p(0.08, y, 0.115),
          p(0.08, y, 0.036),
        ],
        c.black,
      ),
    ],
    waterHinge(s),
  );
  return tiltT11Part(lid, 'x', s * opening * 1.45);
}
export function hatches(m: T18Service) {
  const sand = part(
    'hatch:sand',
    [
      tube(p(0.265), p(0.265, 0, 0.029), 0.258, c.green),
      tube(p(0, -0.09), p(0, 0.09), 0.025, c.green),
    ],
    sandHinge,
  );
  return [
    tiltT11Part(sand, 'y', -m.sand * 1.43),
    ...sides.flatMap((s) => [waterLid(s, m.water), coalLid(s, m.coal)]),
  ];
}
export function servicePose(
  parts: PlacedPart[],
  m: T18Service & { remaining?: number | undefined },
  family = 't18',
  depth = 0.127,
) {
  if (!m.door && !m.cleaning) return parts;
  const door = parts.find((q) => q.id === family + ':smokebox-door');
  if (!door) return parts;
  const opened = m.cleaning
    ? workshopParts(
        door,
        workshopMotion(m.cleaning, m.remaining ?? 11 - m.cleaning),
      )
    : [swivelDoor(door, m.door)];
  return parts.flatMap((q) => {
    if (q === door) return opened;
    if (q.id !== family + ':lamp:1:0') return [q];
    const { angle, position } = opened[0];
    const offset = p(q.origin.x - door.origin.x, 0, q.origin.z - door.origin.z);
    const lamp = transform(offset, position, angle);
    const root = parts[0];
    const local = transform(lamp, p(), -root.angle);
    root.anchors!['lamp:1:0'] = local;
    root.anchors!['light:1:0'] = transform(p(depth), local, angle - root.angle);
    return [{ ...q, angle, position: lamp }];
  });
}
