import { schwerinLettering } from './schwerin-lettering';
import { isElAb3, elAb3 } from '../shared/coach-templates';
import { coachPlates } from './coach-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { COACH_LIVERIES, doorCenter } from './compartment-coach-spec';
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

function coachPlate(variant: CoachLivery, length: number) {
  const plate = coachPlates.compartment(length);
  if (isElAb3(variant) || variant === 'el073') {
    if (variant === 'el073') plate.x = (0.93 * length) / 12;
    plate.mark = 'elsass';
    plate.height = 0.16;
  }
  return plate;
}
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
  return standardLettering(
    car,
    variant,
    angle,
    sideView,
    length,
    classes,
    vehicleNumber,
  );
}
function standardLettering(
  car: Container,
  variant: CoachLivery,
  angle: number,
  sideView: boolean,
  length: number,
  classes: boolean,
  number?: string,
) {
  const plate = coachPlate(variant, length);
  const legends = wagonLegends(car, angle, sideView, plate, 1, 0.12);
  for (const side of [-1, 1])
    for (const [text, x, z, h] of coachLegends(variant, classes, number))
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
export function coachLegends(
  variant: CoachLivery,
  classes = true,
  number?: string,
) {
  const legends: Legend[] = (
    classes ? COACH_LIVERIES[variant].classes : []
  ).map((c, i) => [c, doorCenter(i, variant) - 0.05, 2.01, 0.16]);
  if (variant === 'el073') {
    legends.push([number?.match(/\d+$/)?.[0] ?? '1204', 0.93, 3.2, 0.14]);
    for (const i of [1, 4])
      legends.push(['Abort', doorCenter(i, variant) + 0.78, 2.7, 0.075]);
    return legends;
  }
  legends.push([
    isElAb3(variant)
      ? (number?.match(/\d+$/)?.[0] ?? elAb3[variant].number)
      : variant === 'ab3'
        ? '764'
        : variant === 'd3'
          ? '2525'
          : '32202',
    -0.2,
    3.2,
    0.14,
  ]);
  legends.push(['Abort', doorCenter(1, variant) + 0.925, 2.7, 0.075]);
  return legends;
}
