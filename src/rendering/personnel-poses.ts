import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
export type PersonnelRole =
  'shunter' | 'driver' | 'fireman' | 'brakeman' | 'soldier';
export type PersonnelPose = {
  hip: Vec3;
  shoulder: Vec3;
  head: Vec3;
  feet: [Vec3, Vec3];
  knees: [Vec3, Vec3];
  elbows: [Vec3, Vec3];
  hands: [Vec3, Vec3];
};
export function personnelPose(role: PersonnelRole): PersonnelPose {
  if (role === 'brakeman') return brakemanPose();
  if (role === 'shunter') return shunterPose();
  if (role === 'fireman') return firemanPose();
  return {
    hip: point(0, 0, 0.88),
    shoulder: point(0.14, 0, 1.37),
    head: point(0.23, 0, 1.62),
    feet: [point(-0.08, -0.12), point(0.1, 0.12)],
    knees: [point(-0.06, -0.12, 0.47), point(0.07, 0.13, 0.48)],
    elbows: [point(0.36, -0.2, 1.14), point(0.22, 0.36, 1.28)],
    hands: [point(0.5, -0.08, 1.17), point(0.45, 0.36, 1.28)],
  };
}
function shunterPose(): PersonnelPose {
  return {
    hip: point(0, 0.28, 0.86),
    shoulder: point(0.02, 0.32, 1.37),
    head: point(0.03, 0.32, 1.62),
    feet: [point(-0.105, 0), point(0.105, 0)],
    knees: [point(-0.11, 0.1, 0.48), point(0.1, 0.17, 0.48)],
    elbows: [point(-0.21, 0.0, 1.31), point(0.08, 0.53, 1.06)],
    hands: [point(-0.17, 0.1, 1.16), point(0.09, 0.49, 0.87)],
  };
}
function firemanPose(): PersonnelPose {
  return {
    hip: point(0.04, 0, 0.85),
    shoulder: point(0.25, 0.04, 1.29),
    head: point(0.39, 0.05, 1.51),
    feet: [point(-0.11, -0.14), point(0.26, 0.15)],
    knees: [point(-0.08, -0.12, 0.45), point(0.27, 0.15, 0.43)],
    elbows: [point(0.1, -0.12, 1.09), point(0.6, 0.4, 1.06)],
    hands: [point(0.338, 0.2475, 1.0195), point(0.753, 0.4575, 0.7815)],
  };
}

export function brakemanPose(): PersonnelPose {
  return {
    hip: point(0, 0, 0.88),
    shoulder: point(0.06, 0, 1.37),
    head: point(0.13, 0, 1.62),
    feet: [point(-0.08, -0.13), point(0.08, 0.13)],
    knees: [point(-0.04, -0.13, 0.47), point(0.08, 0.13, 0.47)],
    elbows: [point(0.18, -0.25, 1.03), point(0.18, 0.25, 1.03)],
    hands: [point(0.36, -0.14, 0.895), point(0.36, 0.14, 0.895)],
  };
}

export function seatedSoldierPose(seat = 0.45): PersonnelPose {
  return {
    hip: point(0, 0, seat + 0.05),
    shoulder: point(0.03, 0, seat + 0.53),
    head: point(0.07, 0, seat + 0.78),
    feet: [point(0.46, -0.13), point(0.46, 0.13)],
    knees: [point(0.4, -0.12, seat + 0.07), point(0.4, 0.12, seat + 0.07)],
    elbows: [point(0.13, -0.22, seat + 0.27), point(0.13, 0.22, seat + 0.27)],
    hands: [point(0.34, -0.12, seat + 0.13), point(0.34, 0.12, seat + 0.13)],
  };
}
