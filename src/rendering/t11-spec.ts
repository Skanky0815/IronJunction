import { T11_GEOMETRY } from '../shared/t11-geometry';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';

const frontCoupledAxle = 1.05;
const coupledRadius = 0.75;
const tankBottomZ = 1.56;
const boilerZ = 2.43;
const boilerRadius = 0.73;
const boilerLift = (2.18 + 0.065 + boilerRadius - boilerZ) / 2;
const boilerBottomZ = boilerZ + boilerLift - boilerRadius;

export const T11 = {
  length: 11.19,
  frameRear: T11_GEOMETRY.frameRear,
  rearFrameHalfWidth: 1.29,
  frameFront: 4.945,
  frontBufferBeamTopZ: 1.18,
  frontBufferBeamBottomZ: 0.9,
  axles: [-2.25, -0.6, frontCoupledAxle],
  radius: coupledRadius,
  leadingAxle: 3.55,
  leadingRadius: 0.5,
  boilerZ,
  boilerLift,
  boilerRadius,
  boilerBottomZ,
  sandBoxShiftX: T11_GEOMETRY.sandBoxShiftX,
  whistleShiftX: 0.35,
  smokeboxFootRearX: 3.12,
  smokeboxFootFrontX: 4.43,
  deckZ: 1.72,
  cylinderDeckZ: boilerBottomZ - 0.065,
  tankBottomZ,
  tankLowerStepX: T11_GEOMETRY.tankLowerStepX,
  cabFloorZ: tankBottomZ,
  cabFloorThickness: 0.035,
  cylinderTopZ: 1.83,
  tankTopZ: T11_GEOMETRY.tankTopZ,
  bunkerTopZ: T11_GEOMETRY.bunkerTopZ,
  bunkerRearLean: T11_GEOMETRY.bunkerRearLean,
  valvePivotX: 0.39,
  valvePivotZ: 1.28,
  crossheadGuideRear: 0.96,
  crossheadGuideFront: 2.11,
  crossheadGuideBottom: 1.12,
  crossheadGuideTop: 1.24,
  tankFront: 2.87,
  windowRear: -2.03,
  windowFront: -1.74,
  entryTopFront: -2.32,
  cabRear: T11_GEOMETRY.cabRear,
  cabFront: -1.5,
  green: 0x62694e,
  greenLight: 0x7d8261,
  red: 0xb15b43,
  darkRed: 0x824035,
  black: 0x353a34,
  steel: 0xb1b5a4,
  gearSteel: 0xc4c8c9,
  brass: 0xbba46a,
  glass: 0x829c9e,
  doorRear: -3.33,
  doorFront: -2.61,
  stepY: 1.43,
  stepDepth: 0.12,
};
export const t11Part = (
  id: string,
  shapes: Part['shapes'],
  origin: Vec3 = point(),
): Part => ({
  id: `t11:${id}`,
  parent: 't11',
  origin,
  shapes: shapes.map((s) =>
    !s.material &&
    [T11.green, T11.greenLight, T11.red, T11.darkRed, T11.black].includes(
      s.color,
    )
      ? { ...s, material: 'locomotivePaint' }
      : s,
  ),
});
