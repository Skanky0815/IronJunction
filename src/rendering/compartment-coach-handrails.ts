import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import {
  doorCenter,
  COACH_LIVERIES,
  type CoachLivery,
  coachPart,
} from './compartment-coach-spec';
export function coachHorizontalHandrails(
  side: number,
  variant: CoachLivery,
  coachDoorX = (i: number) => doorCenter(i, variant),
) {
  const count = COACH_LIVERIES[variant].classes.length;
  const spans = [
    [-5.19, coachDoorX(0) - 0.425],
    ...Array.from({ length: count }, (_, i) => [
      coachDoorX(i) + 0.425,
      i === count - 1 ? 4.3 : coachDoorX(i + 1) - 0.425,
    ]),
  ];
  return coachPart(
    `horizontal-handrails:${side}`,
    spans.flatMap(([start, end]) => rail(start, end, side)),
  );
}
function rail(start: number, end: number, side: number) {
  const black = 0x252a27,
    z = 1.96;
  return [
    tube(
      point(start, side * 1.54, z),
      point(end, side * 1.54, z),
      0.018,
      black,
    ),
    ...[start + 0.04, end - 0.04].map((x) =>
      tube(point(x, side * 1.445, z), point(x, side * 1.54, z), 0.018, black),
    ),
  ];
}
