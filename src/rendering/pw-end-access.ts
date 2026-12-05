import { PW_ENTRY } from './pw-body';
import {
  pwRearShunterSteps,
  pwRearShunterAnchor,
} from './pw-rear-shunter-steps';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { PW, pwPart } from './pw-spec';

export function pwEndAccess() {
  return [
    {
      ...pwPart('rear-access', [
        ...[-1, 1].flatMap((side) => endStep(1, side)),
        ...endBoard(1),
      ]),
      anchors: { left: pwEndStepAnchor(1, -1), right: pwEndStepAnchor(1, 1) },
    },
    ...pwRearShunterSteps(),
  ];
}

function endStep(end: number, side: number) {
  const p = pwEndStepAnchor(end, side);
  return [
    box(
      p.x - 0.14,
      p.y - 0.175,
      p.z - 0.05,
      0.28,
      0.35,
      0.05,
      PW.paint,
      'coachPaint',
    ),
    tube(
      point(end * PW.end, p.y, p.z - 0.15),
      point(p.x, p.y, p.z - 0.05),
      0.021,
      PW.iron,
    ),
  ];
}
export function pwEndStepAnchor(end: number, side = -end) {
  return point(end * (PW.end + 0.06), side * 0.66, 1.7);
}

function endBoard(end: number) {
  const step = pwEndStepAnchor(end, 0);
  const p = point(step.x, step.y, step.z + 0.2);
  return [
    box(p.x - 0.14, -0.45, p.z - 0.05, 0.28, 0.9, 0.05, PW.paint, 'coachPaint'),
    ...[-0.28, 0.28].map((y) =>
      tube(
        point(end * PW.end, y, p.z - 0.15),
        point(p.x, y, p.z - 0.05),
        0.021,
        PW.iron,
      ),
    ),
  ];
}
export function pwShunterAnchor(end: number, side = -end) {
  return end > 0
    ? pwRearShunterAnchor(side)
    : point(PW_ENTRY.x + PW_ENTRY.width / 2, side * 1.48, 0.72);
}
