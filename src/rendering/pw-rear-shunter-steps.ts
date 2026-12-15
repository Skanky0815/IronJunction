import { baggageStep } from '../shared/baggage-steps';
import { point } from './modular/assembly';
import { wagonEndStep, wagonStepAnchor } from './goods-wagon-steps';
import { PW, pwPart } from './pw-spec';

export function pwShunterSteps() {
  return [-1, 1].map((end) => ({
    ...pwPart(
      'shunter-step:' + end,
      wagonEndStep(end, end, { x: -0.04, y: 1.12 }, PW.iron),
      point(end * PW.end),
    ),
    anchors: { stand: wagonStepAnchor(end, 0) },
  }));
}
export function pwShunterAnchor(end: number, side = end) {
  return (
    baggageStep('pw', end, side) ?? wagonStepAnchor(end, end * PW.end, side)
  );
}
