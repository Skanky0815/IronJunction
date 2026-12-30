import { g82Pilot } from './g82-model';
import { pilotParts } from './g73-model';
import {
  driverRadius,
  driverAngle,
  wetGoods,
  type GoodsVariant,
} from '../shared/g9-geometry';
import { turned } from './s9-hatches';
import { g81WaterHatch } from './g81-water-hatch';
import { G80 } from '../shared/g80-geometry';

import { optimizeG81Parts } from './g81-render-detail';
import { point } from './modular/assembly';
import type { G81Motion } from './g81-motion';
import type { G81Variant } from './g81-model';
import { placeG81, shortParts } from './g81-model';
import { g81Wheel } from './g81-wheel';
import { g81MotionGear } from './g81-motion-gear';
import { g81SandLids } from './g81-sand-lids';
import { G81 } from './g81-spec';
export const isG81MovingPart = (p: { id: string }) =>
  /:(spokes|counterweight|water-lid)$/.test(p.id) ||
  /^g81:(coupling-rod|connecting-rod|heusinger|sand-lid|reverser):/.test(p.id);
export function placedG81MovingParts(
  angle: number,
  motion: G81Motion,
  variant: G81Variant,
  short: GoodsVariant = false,
) {
  const components = movingComponents(
    motion,
    variant,
    short ? (wetGoods(short)?.drivers ?? G80.drivers) : G81.axles,
  );
  const parts = short ? shortParts(components, short) : components;
  if (short === 'g73' && variant !== 'tender')
    parts.push(...pilotParts(motion.rotation, false));
  if ((short === 'g82' || short === 'g83') && variant !== 'tender')
    parts.push(...g82Pilot(motion.rotation, false));
  return placeG81(optimizeG81Parts(parts), angle, variant, short).slice(3);
}
function wheelParts(rotation: number, axles: number[]) {
  const radius = driverRadius(axles[0], G81.radius);
  return [
    ...axles.flatMap((x) =>
      [-1, 1].flatMap((side) =>
        g81Wheel(
          x,
          radius,
          side,
          true,
          driverAngle(axles, side, rotation),
          false,
        ),
      ),
    ),
    ...G81.tenderAxles.flatMap((x) =>
      [-1, 1].flatMap((side) =>
        g81Wheel(
          x,
          G81.tenderRadius,
          side,
          false,
          (rotation * radius) / G81.tenderRadius,
          false,
        ).map((p) => ({ ...p, parent: 'g81:tender' })),
      ),
    ),
  ];
}

function movingComponents(
  motion: G81Motion,
  variant: G81Variant,
  axles: number[],
) {
  return [
    { id: 'g81', origin: point(), shapes: [] },
    { id: 'g81:engine', parent: 'g81', origin: point(), shapes: [] },
    { id: 'g81:tender', parent: 'g81', origin: point(), shapes: [] },
    ...wheelParts(motion.rotation, axles),
    ...g81MotionGear(motion.rotation, axles).filter(isG81MovingPart),
    ...(variant !== 'chassis' && variant !== 'engine'
      ? [
          turned(
            g81WaterHatch()[1],
            point(0.28, 0, 0.04),
            -(motion.water ?? 0) * 1.5,
            'y',
          ),
        ]
      : []),
    ...(variant !== 'chassis' ? g81SandLids(motion.sand) : []),
  ].filter((p) =>
    variant === 'engine'
      ? p.parent !== 'g81:tender'
      : variant === 'tender'
        ? p.parent !== 'g81:engine'
        : true,
  );
}
