import { coachGasTanks } from './compartment-coach-gas-tanks';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { endFittings } from './goods-wagon-frame';
import { coachPart } from './compartment-coach-spec';

export function coachChassis() {
  const outer = wagonRunningGear(7);
  const middle = wagonRunningGear(7)
    .filter((p) => p.id.includes(':0'))
    .map((p) => ({
      ...p,
      id: p.id.replace(':0', ':2'),
      origin: point(0, p.origin.y, p.origin.z),
    }));
  return [
    ...[...outer, ...middle].map((p) => ({
      ...p,
      id: p.id.replace('g10:', 'coach:'),
      parent: 'coach',
    })),
    coachPart('frame', frame()),
    ...coachGasTanks(),
    ...[-1, 1].map((end) =>
      coachPart(
        `end:${end}`,
        endFittings(end, false, true, { x: -0.11, y: 1.08 }),
        point(end * 5.35),
      ),
    ),
    ...[-1, 1].map((side) =>
      coachPart(`running-board:${side}`, runningBoard(side)),
    ),
  ];
}
function frame() {
  return [
    box(-5.25, -1.32, 1.2, 10.5, 2.64, 0.1, 0x464e3f),
    ...[-1, 1].map((side) =>
      box(-5.35, side * 1.15 - 0.07, 0.98, 10.7, 0.14, 0.24, 0x30392f),
    ),
    ...[-5.28, -3.5, 0, 3.5, 5.28].map((x) =>
      box(x - 0.045, -1.3, 1.02, 0.09, 2.6, 0.18, 0x454c3f),
    ),
    tube(point(-3.2, 0.2, 0.73), point(3.2, 0.2, 0.73), 0.025, 0x535b4c),
  ];
}
function runningBoard(side: number) {
  return [
    box(-5.52, side * 1.55 - 0.15, 0.88, 11.04, 0.3, 0.065, 0x252a27),
    box(-5.52, side * 1.43 - 0.11, 1.13, 11.04, 0.22, 0.05, 0x252a27),
    ...Array.from({ length: 11 }, (_, i) => {
      const x = -5.25 + i * 1.05;
      return tube(
        point(x, side * 1.47, 1.2),
        point(x, side * 1.47, 0.87),
        0.022,
        0x252a27,
      );
    }),
  ];
}
