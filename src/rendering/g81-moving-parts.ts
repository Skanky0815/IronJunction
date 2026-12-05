import { optimizeG81Parts } from './g81-render-detail';
import { point, placeAssembly, transform } from './modular/assembly';
import type { G81Motion } from './g81-motion';
import type { G81Variant } from './g81-model';
import { g81DisplayOffset } from './g81-model';
import { g81Wheel } from './g81-wheel';
import { g81MotionGear } from './g81-motion-gear';
import { g81SandLids } from './g81-sand-lids';
import { G81 } from './g81-spec';
export const isG81MovingPart = (p: { id: string }) =>
  /:(spokes|counterweight)$/.test(p.id) ||
  /^g81:(coupling-rod|connecting-rod|heusinger|sand-lid|reverser):/.test(p.id);
export function placedG81MovingParts(
  angle: number,
  motion: G81Motion,
  variant: G81Variant,
) {
  const components = movingComponents(motion, variant);
  return placeAssembly({ id: 'g81', parts: optimizeG81Parts(components) }, {})
    .slice(3)
    .map((p) => ({
      ...p,
      position: transform(
        point(
          p.position.x + g81DisplayOffset(variant),
          p.position.y,
          p.position.z,
        ),
        point(),
        angle,
      ),
      angle: p.angle + angle,
    }));
}
function wheelParts(rotation: number) {
  return [
    ...G81.axles.flatMap((x) =>
      [-1, 1].flatMap((side) =>
        g81Wheel(x, G81.radius, side, true, rotation, false),
      ),
    ),
    ...G81.tenderAxles.flatMap((x) =>
      [-1, 1].flatMap((side) =>
        g81Wheel(
          x,
          G81.tenderRadius,
          side,
          false,
          (rotation * G81.radius) / G81.tenderRadius,
          false,
        ).map((p) => ({ ...p, parent: 'g81:tender' })),
      ),
    ),
  ];
}

function movingComponents(motion: G81Motion, variant: G81Variant) {
  return [
    { id: 'g81', origin: point(), shapes: [] },
    { id: 'g81:engine', parent: 'g81', origin: point(), shapes: [] },
    { id: 'g81:tender', parent: 'g81', origin: point(), shapes: [] },
    ...wheelParts(motion.rotation),
    ...g81MotionGear(motion.rotation).filter(isG81MovingPart),
    ...(variant !== 'chassis' ? g81SandLids(motion.sand) : []),
  ].filter((p) =>
    variant === 'engine'
      ? p.parent !== 'g81:tender'
      : variant === 'tender'
        ? p.parent !== 'g81:engine'
        : true,
  );
}
