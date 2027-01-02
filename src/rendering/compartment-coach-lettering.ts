import { schwerinLettering } from './schwerin-lettering';
import { coachPlates } from './coach-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { COACH_LIVERIES, coachDoorX } from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';
import type { Container } from './scene';
import { wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';

type Legend = [string, number, number, number];
export const COACH_TEXT = {
  fill: 0xe7dcb6,
  anchor: [0.5, 1] as [number, number],
};

export function addCoachLettering(
  car: Container,
  variant: CoachLivery,
  angle: number,
  sideView: boolean,
  length = 12,
  classes = true,
  vehicleNumber?: string,
) {
  if (variant === 'mffec3')
    return schwerinLettering(
      car,
      variant,
      angle,
      sideView,
      vehicleNumber,
      classes,
    );
  return standardLettering(car, variant, angle, sideView, length, classes);
}
function standardLettering(
  car: Container,
  variant: CoachLivery,
  angle: number,
  sideView: boolean,
  length: number,
  classes: boolean,
) {
  const plate = coachPlates.compartment(length);
  const legends = wagonLegends(car, angle, sideView, plate, 1, 0.12);
  for (const side of [-1, 1])
    for (const [text, x, z, h] of coachLegends(variant, classes))
      legends.add(
        { ...COACH_TEXT, text },
        wallSpec(
          point(
            (x * length) / 12,
            wagonDepthY(side * 1.52, WAGON_ART_DEPTH),
            z,
          ),
          angle,
          side,
          h / 32,
        ),
      );
  legends.mount();
}
export function coachLegends(variant: CoachLivery, classes = true) {
  const legends: Legend[] = (
    classes ? COACH_LIVERIES[variant].classes : []
  ).map((c, i) => [c, coachDoorX(i) - 0.05, 2.01, 0.16]);
  legends.push([
    variant === 'ab3' ? '764' : variant === 'd3' ? '2525' : '32202',
    -0.2,
    3.2,
    0.14,
  ]);
  legends.push(['Abort', coachDoorX(1) + 0.925, 2.7, 0.075]);
  return legends;
}
