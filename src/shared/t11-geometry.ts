export const t9Keys = ['t93', 't9w'] as const;
export const t9Models = {
  t93: 'Preußische T 9.3',
  t9w: 'Württembergische T 9',
};
export const t9Entries = <T>(value: T) => ({
  [t9Models.t93]: value,
  [t9Models.t9w]: value,
});
export const isT9 = (model: string) => Object.values(t9Models).includes(model);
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
export const cityOffsets = {
  t11: { extension: 0, water: 0, cab: 0 },
  t92: { extension: (10.65 - 11.19) / 2, water: 0.005, cab: 0.38 },
  t93: { extension: (10.7 - 11.19) / 2, water: 0.165, cab: 0.38 },
  t12: { extension: (11.8 - 11.19) / 2, water: 0.115, cab: 0.78 },
};
export const citySand = {
  t92: { x: 0.225, y: 0, z: 3.16 },
  t93: { x: -0.94, y: 0, z: 3.55 },
  t12: { x: -1.33, y: 0, z: 3.635 },
};
export function t11ServicePoints(
  kind: 'water' | 'coal',
  key: keyof typeof cityOffsets = 't11',
) {
  const d = cityOffsets[key];
  const inlet =
    kind === 'water'
      ? { ...T11_WATER_INLET, z: T11_WATER_INLET.z + d.water }
      : { ...T11_COAL_INLET, x: T11_COAL_INLET.x - d.extension };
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
