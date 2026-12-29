import type { PlacedPart } from './modular/assembly';
import type { CoachMotion } from './compartment-coach-motion';
import { ccCells } from './cc-spec';
import type { CcVariant } from './cc-spec';
import { spokePart } from './wheel-spokes';
export const ccDoorPart = (p: PlacedPart) => p.id.startsWith('cc:door:');
export const ccSpokePart = (p: PlacedPart) => p.id.includes(':wheel-spokes:');
export function ccDoorDrives(variant: CcVariant, motion: CoachMotion) {
  const opening = Math.max(0, Math.min(1, motion.door)) * Math.PI * 0.48;
  return Object.fromEntries(
    [-1, 1].flatMap((side) =>
      ccCells(variant)
        .filter((c) => !c.abort)
        .map((c) => [
          `ccDoor:${side}:${c.index}`,
          side === motion.doorSide ? side * opening : 0,
        ]),
    ),
  );
}
export function ccWheelParts(parts: PlacedPart[], phase: number, base = 2.5) {
  return parts
    .filter((p) => /^cc:bogie:(front|rear)$/.test(p.id))
    .map((p) => ({
      ...p,
      id: p.id + ':animated-spokes',
      anchors: undefined,
      shapes: spokePart(base === 0 ? [0] : [-base / 2, base / 2], phase, 0)
        .shapes,
    }));
}
export const closedCcMotion = () => ({ door: 0, doorSide: 0, wheelAngle: 0 });
