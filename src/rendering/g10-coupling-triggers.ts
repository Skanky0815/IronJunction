import { point } from './modular/assembly';
import { wagonFrameEnd } from './goods-wagon-frame';

export function g10CouplingTriggers(cab: boolean) {
  return [-1, 1].map((end) => ({
    id: end > 0 ? 'couplingTriggerFront' : 'couplingTriggerRear',
    position: point(wagonFrameEnd(end, cab) + end * 0.65, 0, 1.04),
    outward: point(end, 0, 0),
    radius: 0.18,
  }));
}
