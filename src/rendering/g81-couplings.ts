import { point } from './modular/assembly';
import { wagonCoupling } from './goods-wagon-coupling';
import { G81, g81Part } from './g81-spec';

export function g81Couplings() {
  return [-1, 1].map((end) =>
    g81Part(
      `coupling:${end > 0 ? 'front' : 'rear'}`,
      wagonCoupling(end),
      end > 0 ? 'engine' : 'tender',
      point(end > 0 ? G81.front : G81.rear),
    ),
  );
}
export function g81CouplingAnchor(end: number, trigger = false) {
  return point(
    (end > 0 ? G81.front : G81.rear) + end * (trigger ? 0.65 : 0.46),
    0,
    1.04,
  );
}
