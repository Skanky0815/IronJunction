import { point } from './modular/assembly';

export function coachAttachmentAnchors() {
  return {
    'tail:-1:-1': point(-5.26, -1.29, 3.28),
    'tail:-1:1': point(-5.26, 1.29, 3.28),
    'tail:1:-1': point(4.44, -1.29, 3.28),
    'tail:1:1': point(4.44, 1.29, 3.28),
    shunterFrontRight: point(5.05, 1.55, 0.945),
    shunterRearRight: point(-5.05, -1.55, 0.945),
  };
}
