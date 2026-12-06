import { brakeCabInterior } from './brake-cab-interior';
import { point, type Part, type Vec3 } from './modular/assembly';
import { box } from './platform-primitives';
import { omkGroundedCab } from './omk-grounded-cab';
import { hrmzPart, HRMZ } from './hrmz-spec';
const scale = HRMZ.cabExtension / 0.845;
const fit = (p: Vec3) => point(4 + (p.x - 3.27) * scale, p.y, p.z);
export function hrmzCab() {
  return [
    hrmzPart('cab-frame-extension', [
      ...[-1, 1].map((s) =>
        box(
          4,
          s * 1.16 - 0.07,
          0.94,
          HRMZ.cabExtension,
          0.14,
          0.26,
          HRMZ.black,
        ),
      ),
      box(4, -0.2, 0.98, HRMZ.cabExtension, 0.4, 0.15, HRMZ.black),
      box(4, -1.25, 1.225, HRMZ.cabExtension, 2.5, 0.08, 0x252a26),
    ]),
    ...fittedCab(),
    brakeCabInterior(
      'hrmz:brake-cab-interior',
      'hrmz',
      fit(point(3.66, 0, 1.305)),
      0,
      point(0.36 * scale, 0, 0.895),
    ),
  ];
}
function fittedCab() {
  return omkGroundedCab(true)
    .filter((p) => !p.id.endsWith('brake-cab-interior'))
    .map((p) => ({
      ...p,
      id: p.id.replace('omk:', 'hrmz:'),
      parent: 'hrmz',
      origin: point(p.origin.x * scale, p.origin.y, p.origin.z),
      shapes: (p.id === 'omk:brake-platform'
        ? p.shapes.slice(1)
        : p.shapes
      ).map(fitShape),
    }));
}
function fitShape(shape: Part['shapes'][number]): Part['shapes'][number] {
  if (shape.kind === 'box')
    return {
      ...shape,
      from: fit(shape.from),
      size: point(shape.size.x * scale, shape.size.y, shape.size.z),
    };
  if (shape.kind === 'tube')
    return { ...shape, from: fit(shape.from), to: fit(shape.to) };
  return { ...shape, points: shape.points.map(fit) };
}
