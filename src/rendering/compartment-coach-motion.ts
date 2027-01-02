import { point } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';

export type CoachMotion = {
  door: number;
  wheelAngle: number;
  doorSide: number;
};
export const coachDoorPart = (p: PlacedPart) => p.id.startsWith('coach:door:');
export const coachSpokesPart = (p: PlacedPart) =>
  p.id.startsWith('coach:wheel-spokes:');
export const coachMovingPart = (p: PlacedPart) =>
  coachDoorPart(p) || coachSpokesPart(p);
export function coachDoorDrives(motion: CoachMotion, count = 5) {
  const opening = Math.max(0, Math.min(1, motion.door)) * Math.PI * 0.48;
  return Object.fromEntries(
    [-1, 1].flatMap((side) =>
      Array.from({ length: count }, (_, i) => [
        `coachDoor:${side}:${i}`,
        side === motion.doorSide ? side * opening : 0,
      ]),
    ),
  );
}
export function coachRotatedSpokes(
  parts: PlacedPart[],
  phase: number,
  spokes: (p: PlacedPart) => boolean = coachSpokesPart,
): PlacedPart[] {
  const rotate = (p: Vec3) =>
    point(
      p.x * Math.cos(phase) - (p.z - 0.5) * Math.sin(phase),
      p.y,
      0.5 + p.x * Math.sin(phase) + (p.z - 0.5) * Math.cos(phase),
    );
  return parts.filter(spokes).map((p) => ({
    ...p,
    shapes: p.shapes.map((s) =>
      s.kind === 'tube' ? { ...s, from: rotate(s.from), to: rotate(s.to) } : s,
    ),
  }));
}
