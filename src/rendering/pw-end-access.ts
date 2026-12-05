import { coachRearAccess } from './compartment-coach-rear-access';
import { point } from './modular/assembly';
import { PW } from './pw-spec';

export function pwEndAccess() {
  const shared = coachRearAccess(PW.iron, -PW.end, PW.paint, PW.step);
  return [-1, 1].map((end) => ({
    ...shared,
    id: end < 0 ? 'pw:front-access' : 'pw:rear-access',
    parent: 'pw',
    yaw: end < 0 ? 0 : Math.PI,
    anchors: {
      tread: point(-PW.end - 0.16, 0, 1.82),
      shunter: point(-PW.end - 0.12, 0.86, 1.18),
    },
  }));
}
export function pwEndStepAnchor(end: number) {
  return point(end * (PW.end + 0.12), -end * 0.86, 1.18);
}
