import { coachRearAccess } from './compartment-coach-rear-access';
import { point } from './modular/assembly';
import { PW3 } from './pw3-spec';

export function pw3RearAccess(end = 1) {
  return {
    ...coachRearAccess(PW3.paint),
    id: end > 0 ? 'pw3:rear-access' : 'pw3:front-access',
    parent: 'pw3',
    origin: point(end * (PW3.end - 5.25)),
    yaw: end > 0 ? Math.PI : 0,
  };
}
