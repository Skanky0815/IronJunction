import { optimizeG81Parts } from './g81-render-detail';
import type { Part } from './modular/assembly';
import { p8Anchors } from './p8-anchors';
import { p8Equipment } from './p8-equipment';
import { point, placeAssembly, transform } from './modular/assembly';
import { p8Frame } from './p8-frame';
import { p8Boiler } from './p8-boiler';
import { p8Cab } from './p8-cab';
import { p8Tender } from './p8-tender';
import { p8Gear } from './p8-gear';
import { p8Part } from './p8-spec';
import { box, tube } from './platform-primitives';
import { P8 } from './p8-spec';
export type P8Variant =
  | 'model'
  | 'side'
  | 'front'
  | 'rear'
  | 'engine'
  | 'tender'
  | 'chassis'
  | 'bogie-left'
  | 'bogie-right';
export function p8Parts(variant: P8Variant = 'model') {
  const parts: Part[] = [
    { id: 'p8', origin: point(), shapes: [], anchors: p8Anchors(variant) },
    { id: 'p8:engine', parent: 'p8', origin: point(), shapes: [] },
    { id: 'p8:tender', parent: 'p8', origin: point(), shapes: [] },
    ...p8Frame(),
    ...p8Gear(),
    ...(variant === 'chassis'
      ? []
      : [
          ...p8Boiler(),
          ...p8Cab(),
          ...p8Tender(),
          ...p8Equipment(),
          ...[-1, 1].map((end) =>
            p8Part(`lamps:${end}`, lamps(end), end > 0 ? 'engine' : 'tender'),
          ),
        ]),
  ];
  return optimizeG81Parts(parts, 'p8:engine').filter((p) =>
    variant === 'engine'
      ? p.parent !== 'p8:tender'
      : variant === 'tender'
        ? p.parent !== 'p8:engine' && p.parent !== 'p8:leading'
        : true,
  );
}
function lamps(end: number) {
  return [end > 0 ? 8.44 + P8.frontExtension : -8.48].flatMap((x) =>
    [-1, 1].flatMap((s) => [
      box(x - 0.06, s * 0.99 - 0.06, 1.18, 0.12, 0.12, 0.22, P8.black),
      tube(
        point(x - 0.09, s * 0.99, 1.55),
        point(x + 0.09, s * 0.99, 1.55),
        0.14,
        P8.black,
      ),
      tube(
        point(x + (x > 0 ? 0.1 : -0.1), s * 0.99, 1.55),
        point(x + (x > 0 ? 0.105 : -0.105), s * 0.99, 1.55),
        0.105,
        0xe7eadf,
      ),
    ]),
  );
}
export function placedP8Parts(angle = 0, variant: P8Variant = 'model') {
  const offset = p8DisplayOffset(variant);
  return placeAssembly(
    { id: 'p8', parts: p8Parts(variant) },
    {
      leadingYaw:
        variant === 'bogie-left' ? -0.12 : variant === 'bogie-right' ? 0.12 : 0,
    },
  ).map((p) => ({
    ...p,
    position: transform(
      point(p.position.x + offset, p.position.y, p.position.z),
      point(),
      angle,
    ),
    angle: p.angle + angle,
  }));
}

export const p8DisplayOffset = (variant: P8Variant) =>
  variant === 'engine'
    ? -3.2 - P8.frontExtension / 2
    : variant === 'tender'
      ? 5.7
      : 0;
