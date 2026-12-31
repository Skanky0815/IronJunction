import { a1StandX } from '../shared/saxon-a1';
import { OMK_CAB_DECK } from './omk-grounded-cab';
import { wagonStepAnchor } from './goods-wagon-steps';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { OMK } from './omk-geometry';

export const OMK_ATTACHMENT_LABELS: Record<string, string> = {
  brakemanStand: 'Bremserstand · offene Bühne',
  tailFrontLeft: 'Schluss vorn links',
  tailFrontRight: 'Schluss vorn rechts',
  tailRearLeft: 'Schluss hinten links',
  tailRearRight: 'Schluss hinten rechts',
  shunterFrontRight: 'Rangierer vorn rechts',
  shunterFrontLeft: 'Rangierer vorn links · Bühne',
  shunterRearRight: 'Rangierer hinten rechts',
};
export function omkAttachmentAnchors() {
  return {
    brakemanStand: point(3.66, 0, OMK_CAB_DECK),
    tailFrontLeft: point(3.31, -1.19, 2.42),
    tailFrontRight: point(3.31, 1.19, 2.42),
    tailRearLeft: point(-3.31, -1.19, 2.42),
    tailRearRight: point(-3.31, 1.19, 2.42),
    shunterFrontRight: point(a1StandX, 1.01, OMK_CAB_DECK),
    shunterFrontLeft: point(a1StandX, -1.01, OMK_CAB_DECK),
    shunterRearRight: wagonStepAnchor(-1, OMK.frameStart, -1),
  };
}
export function omkLampSockets() {
  return Object.entries(omkAttachmentAnchors())
    .filter(([id]) => id.startsWith('tail'))
    .flatMap(([, p]) => [
      box(p.x - 0.04, p.y - 0.045, p.z - 0.17, 0.08, 0.09, 0.12, 0x424b3d),
      tube(point(p.x, p.y, p.z - 0.08), p, 0.025, 0x586153),
      box(p.x - 0.035, p.y - 0.04, p.z - 0.02, 0.07, 0.08, 0.02, 0x333e32),
    ]);
}
