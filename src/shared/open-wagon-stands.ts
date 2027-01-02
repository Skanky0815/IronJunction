import { FRONT_STEP } from './shunter-platforms';
export const sax316Step = { x: 0.43, y: 1.35, z: 0.725 };
export function sax316Stand(length: number, end: number, cab: boolean) {
  return cab && end > 0
    ? { ...sax316Step, x: length / 2 - 1.45 + sax316Step.x }
    : bayPlatformStand(length, end, false);
}
export function sax416Stand(length: number, end: number, cab: boolean) {
  return cab && end > 0
    ? { x: length / 2 - 0.995, y: 0.93, z: BRAKE_DECK_HEIGHT }
    : bayPlatformStand(length, end, false);
}
export function oqrStand(length: number, end: number, braked: boolean) {
  return braked && end > 0
    ? { x: length / 2 - 0.615, y: 0.86, z: 1.2 }
    : bayPlatformStand(length, end, false);
}
export function sax447Stand(length: number, end: number, seat: boolean) {
  return seat && end > 0
    ? { x: 2.96, y: 0.86, z: 1.2 }
    : bayPlatformStand(length, end, false);
}
export function segStand(length: number, end: number, cab: boolean) {
  return cab && end > 0
    ? { x: 3.38, y: 0.9, z: 1.2 }
    : bayPlatformStand(length, end, false);
}
export function ostbahnStand(
  length: number,
  end: number,
  cab: boolean,
  gable: boolean,
) {
  return cab && end > 0
    ? { x: length / 2 - (gable ? 0.8 : 0.65), y: 0.87, z: gable ? 1.202 : 1.2 }
    : bayPlatformStand(length, end, false);
}
export function bayPlatformStand(length: number, end: number, cab: boolean) {
  const beam = length / 2 - 0.65;
  return cab && end > 0
    ? { x: beam - 0.35, y: 1.3, z: 0.725 }
    : {
        x: end * (beam + FRONT_STEP.reach),
        y: end * FRONT_STEP.y,
        z: FRONT_STEP.top,
      };
}

export const BRAKE_DECK_HEIGHT = 1.305;
export const shortWorkStand = { x: 1.68, y: -1.08, z: 1.305 };
export const workDeckStand = { x: 2.5, y: 0.88, z: BRAKE_DECK_HEIGHT };
export const shelterStand = (beam: number) => ({
  x: beam - 0.26,
  y: 0.94,
  z: BRAKE_DECK_HEIGHT,
});
export const tankDeckStand = (beam: number) => ({
  x: beam - 0.3,
  y: 1.01,
  z: BRAKE_DECK_HEIGHT,
});
