import { point } from './modular/assembly';
import { wagonEndStep, wagonStepAnchor } from './goods-wagon-steps';
import { tube } from './platform-primitives';
import { PW, pwPart } from './pw-spec';

export function pwRearShunterSteps() {
  return [-1, 1].map((side) => ({
    ...pwPart(
      'rear-shunter-step:' + side,
      [
        ...wagonEndStep(1, side).map((shape) =>
          shape.kind === 'box'
            ? { ...shape, color: PW.step, material: 'coachPaint' as const }
            : shape,
        ),
        tube(
          point(-0.18, side * 1.17, 1.35),
          point(-0.18, side * 1.17, 2.05),
          0.018,
          PW.iron,
        ),
      ],
      point(PW.end, side * 0.23),
    ),
    anchors: { stand: wagonStepAnchor(1, 0, side) },
  }));
}
export function pwRearShunterAnchor(side: number) {
  const p = wagonStepAnchor(1, PW.end, side);
  return point(p.x, p.y + side * 0.23, p.z);
}
