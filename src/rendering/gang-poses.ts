import { point } from './modular/assembly';
import type { PersonnelPose } from './personnel-poses';
import { brakemanPose } from './personnel-poses';

export const CLIPBOARD_HANDS = { x: 0.33, z: 1.12 };

export function readingPose(): PersonnelPose {
  return {
    ...brakemanPose(),
    head: point(0.17, 0, 1.6),
    elbows: [point(0.1, -0.24, 1.05), point(0.1, 0.24, 1.05)],
    hands: [
      point(CLIPBOARD_HANDS.x, -0.1, CLIPBOARD_HANDS.z),
      point(CLIPBOARD_HANDS.x, 0.1, CLIPBOARD_HANDS.z),
    ],
  };
}

export function reachingPose(): PersonnelPose {
  return {
    ...brakemanPose(),
    hip: point(0.02, 0, 0.87),
    shoulder: point(0.14, 0, 1.35),
    head: point(0.23, 0, 1.6),
    feet: [point(-0.12, -0.13), point(0.16, 0.13)],
    knees: [point(-0.08, -0.13, 0.47), point(0.16, 0.13, 0.47)],
    elbows: [point(0.36, -0.22, 1.18), point(0.36, 0.22, 1.18)],
    hands: [point(0.58, -0.16, 1.3), point(0.58, 0.16, 1.3)],
  };
}

export function restingPose(): PersonnelPose {
  return {
    ...brakemanPose(),
    feet: [point(-0.06, -0.17), point(0.06, 0.17)],
    knees: [point(-0.03, -0.15, 0.47), point(0.05, 0.15, 0.47)],
    elbows: [point(-0.02, -0.36, 1.06), point(-0.02, 0.36, 1.06)],
    hands: [point(0.06, -0.21, 0.92), point(0.06, 0.21, 0.92)],
  };
}
