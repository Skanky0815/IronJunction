import { locoShuntingSteps } from './loco-shunting-steps';
import {
  P8_ART_CENTER,
  P8_ENGINE_CENTER,
  P8_TENDER_CENTER,
} from '../shared/p8-geometry';
import { p8Articulate } from './p8-articulation';
import { p8BogieDrives } from './p8-bogie-drives';
import { p8Hatches } from './p8-hatches';
import { P8_REST, type P8Motion } from './p8-motion';
import { optimizeG81Parts } from './g81-render-detail';
import type { Part } from './modular/assembly';
import { p8LampPosition, p8Anchors } from './p8-anchors';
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
export function p8Parts(
  variant: P8Variant = 'model',
  motion: P8Motion = P8_REST,
) {
  const parts: Part[] = [
    {
      id: 'p8',
      origin: point(),
      shapes: [],
      anchors: p8Anchors(variant, motion),
    },
    { id: 'p8:engine', parent: 'p8', origin: point(), shapes: [] },
    { id: 'p8:tender', parent: 'p8', origin: point(), shapes: [] },
    ...p8Frame(motion.rotation),
    ...locoShuntingSteps('Preußische P 8', 'p8', true),
    ...p8Gear(motion.rotation),
    ...bodyParts(variant),
  ];
  return optimizeG81Parts(
    p8Hatches(p8Articulate(parts, motion), motion),
    'p8:engine',
  ).filter((p) =>
    variant === 'engine'
      ? !p.parent?.startsWith('p8:tender')
      : variant === 'tender'
        ? p.parent !== 'p8:engine' && p.parent !== 'p8:leading'
        : true,
  );
}
function bodyParts(variant: P8Variant) {
  return variant === 'chassis'
    ? []
    : [
        ...p8Boiler(),
        ...p8Cab(),
        ...p8Tender(),
        ...p8Equipment(),
        ...[-1, 1].map((end) =>
          p8Part(`lamps:${end}`, lamps(end), end > 0 ? 'engine' : 'tender'),
        ),
      ];
}
function lamps(end: number) {
  return [-1, 1].flatMap((s) => {
    const x = p8LampPosition(end, s).x;
    return [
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
      ...squareHandle(x, s * 0.99, 1.55),
    ];
  });
}
function squareHandle(x: number, y: number, z: number) {
  const low = z + 0.12,
    high = z + 0.24;
  return [
    tube(point(x, y - 0.07, low), point(x, y - 0.07, high), 0.012, P8.black),
    tube(point(x, y - 0.07, high), point(x, y + 0.07, high), 0.012, P8.black),
    tube(point(x, y + 0.07, high), point(x, y + 0.07, low), 0.012, P8.black),
  ];
}
export function placedP8Parts(
  angle = 0,
  variant: P8Variant = 'model',
  motion: P8Motion = P8_REST,
) {
  const offset = p8DisplayOffset(variant);
  return placeAssembly(
    { id: 'p8', parts: p8Parts(variant, motion) },
    p8BogieDrives(motion, variant),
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
    ? -P8_ART_CENTER - P8_ENGINE_CENTER
    : variant === 'tender'
      ? -P8_ART_CENTER - P8_TENDER_CENTER
      : 0;
