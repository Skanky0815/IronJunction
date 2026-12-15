import { wagonStepAnchor } from './goods-wagon-steps';
import { point } from './modular/assembly';

export function coachAttachmentAnchors() {
  return {
    'tail:-1:-1': point(-5.26, -1.29, 3.28),
    'tail:-1:1': point(-5.26, 1.29, 3.28),
    'tail:1:-1': point(4.44, -1.29, 3.28),
    'tail:1:1': point(4.44, 1.29, 3.28),
    shunterFrontRight: wagonStepAnchor(1, 5.35),
    shunterRearRight: wagonStepAnchor(-1, -5.35),
  };
}
