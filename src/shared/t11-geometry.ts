export const T11_GEOMETRY = {
  frameRear: -4.945,
  cabRear: -4.18,
  bunkerRearLean: 0.18,
  bunkerTopZ: 2.7,
  tankTopZ: 2.625,
  tankLowerStepX: 0.3,
  sandBoxShiftX: 0.3,
};
export const T11_WATER_INLET = {
  x: T11_GEOMETRY.tankLowerStepX - 0.25 - 0.06,
  y: 0.99,
  z: T11_GEOMETRY.tankTopZ + 0.105,
};
export const T11_COAL_INLET = {
  x:
    (T11_GEOMETRY.frameRear -
      T11_GEOMETRY.bunkerRearLean +
      T11_GEOMETRY.cabRear) /
    2,
  y: 0,
  z: T11_GEOMETRY.bunkerTopZ + 0.045,
};
export function t11ServicePoints(kind: 'water' | 'coal') {
  const inlet = kind === 'water' ? T11_WATER_INLET : T11_COAL_INLET;
  return (kind === 'water' ? [-1, 1] : [1]).map((side) => ({
    id: kind === 'coal' ? 'coal-box' : `water-${side < 0 ? 'left' : 'right'}`,
    part: 'body' as const,
    evidence: 'provisional' as const,
    position: { ...inlet, y: inlet.y * side },
  }));
}

export const T11_SAND_INLET = {
  x: T11_GEOMETRY.sandBoxShiftX - 0.075,
  y: 0,
  z: 3.535,
};
