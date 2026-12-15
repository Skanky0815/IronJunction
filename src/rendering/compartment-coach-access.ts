import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { coachPart, COACH_CAB } from './compartment-coach-spec';

const BLACK = 0x252a27;

const firstStep = { y: 1.55, z: 1.13, thickness: 0.05 };
export function coachLadderStand(shift = 0, side = 1) {
  return point(
    shift + (COACH_CAB.doorStart + COACH_CAB.doorEnd) / 2,
    side * (firstStep.y + 0.075),
    firstStep.z + firstStep.thickness,
  );
}
export function coachCabAccess() {
  const c = COACH_CAB;
  return [
    coachPart('brake-cab-floor', [
      box(
        c.start - 0.02,
        -0.77,
        c.floor - 0.08,
        c.end - c.start + 0.04,
        1.54,
        0.08,
        BLACK,
      ),
    ]),
    ...[-1, 1].map((side) =>
      coachPart(`brake-cab-ladder:${side}`, ladder(side)),
    ),
  ];
}
function ladder(side: number) {
  const c = COACH_CAB;
  return [
    ...[c.doorStart - 0.08, c.doorEnd + 0.08].map((x) =>
      tube(
        point(x, side * 1.6, 1.13),
        point(x, side * (c.halfWidth + 0.03), c.floor),
        0.028,
        BLACK,
      ),
    ),
    ...Array.from({ length: 4 }, (_, i) =>
      box(
        c.doorStart - 0.1,
        side * (firstStep.y - (i * (firstStep.y - c.halfWidth - 0.09)) / 3) -
          0.09,
        firstStep.z + (i * (c.floor - firstStep.thickness - firstStep.z)) / 3,
        0.7,
        0.18,
        firstStep.thickness,
        0x343936,
      ),
    ),
    ...handrails(side),
  ];
}
function handrails(side: number) {
  const c = COACH_CAB;
  return [
    ...[c.doorStart - 0.08, c.doorEnd + 0.08].flatMap((x) => [
      tube(
        point(x, side * 1.63, 1.13),
        point(x, side * 1.63, 1.78),
        0.022,
        BLACK,
      ),
      tube(
        point(x, side * 1.63, 1.78),
        point(x, side * (c.halfWidth + 0.06), c.floor + 0.65),
        0.022,
        BLACK,
      ),
    ]),
  ];
}
