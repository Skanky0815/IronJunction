export const t12Models = {
  t12: 'Preußische T 12',
  t12el: 'Elsaß-Lothringische T 12',
};
export const t12Entries = <T>(value: T) => ({
  [t12Models.t12]: value,
  [t12Models.t12el]: value,
});
export const t9Keys = ['t93', 't9w', 't9el'] as const;
export const t9Models = {
  t93: 'Preußische T 9.3',
  t9el: 'Elsaß-Lothringische T 9.3',
  t9w: 'Württembergische T 9',
};
export const t9Entries = <T>(value: T) => ({
  [t9Models.t93]: value,
  [t9Models.t9el]: value,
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
function alsaceGoodsNumber(key: string, offset: number) {
  if (key === 'g3-elsass')
    return 'G 3 · ' + (offset < 37 ? 1212 + offset : 1300 + offset - 37);
  if (key === 'g81-elsass')
    return 'G 8.1 · ' + (offset < 110 ? 5151 + offset : 6000 + offset - 110);
  if (key === 'g10-elsass')
    return 'G 10 · ' + (offset < 35 ? 5401 + offset : 5800 + offset - 35);
  if (key === 'g121-elsass')
    return 'G 12.1 · ' + (offset < 12 ? 5551 + offset : 5700 + offset - 12);
  if (key === 'g12-elsass') return 'G 12 · ' + (5563 + offset);
}
const glehnNumbers = [1101, 1102, 1103, 1104, 1117];
function alsaceNumber(key: string, offset: number) {
  if (key === 's101b')
    return 'S 10.1 · ' + (offset < 12 ? 1105 + offset : 1200 + offset - 12);
  if (key === 's101el')
    return 'S 10.1 · ' + (glehnNumbers[offset] ?? 1295 + offset);
  if (key === 's5el') return 'S 5 · ' + (501 + offset);
  if (key === 's4el') return 'S 4 · ' + (401 + offset);
  if (key === 's3el') return 'S 3 · ' + (201 + offset);
  if (key === 't18-elsass')
    return (
      'T 18 · ' +
      (offset < 27 ? 8401 + ((18 + offset) % 27) : 8428 + offset - 27)
    );
  if (key === 't9el')
    return 'T 9.3 · ' + (offset < 132 ? 7051 + offset : 7200 + offset - 132);
  if (key === 't161el')
    return (
      'T 16.1 · ' + (offset < 6 ? 8113 + ((offset + 1) % 6) : 8300 + offset - 6)
    );
  if (key === 't16el')
    return (
      'T 16 · ' +
      (offset < 12 ? 8101 + ((4 + offset) % 12) : 8200 + offset - 12)
    );
  if (key === 't12el')
    return (
      'T 12 · ' +
      (offset < 25 ? 7701 + ((15 + offset) % 25) : 7800 + offset - 25)
    );
}
export function cityNumber(
  key: string,
  index: number,
  use: 'purchase' | 'service',
) {
  const offset = 2 * (index - 1) + Number(use === 'service');
  const regional =
    regionalPassengerNumber(key, offset) ?? alsaceGoodsNumber(key, offset);
  const number = regional ?? alsaceNumber(key, offset);
  if (number) return number;
  if (key === 'g71') return 'G 7.1 · ' + (4419 + offset);
  if (key === 'g72') return 'G 7.2 · ' + (4112 + offset);
  if (key === 'g73') return 'G 7.3 · ' + (4113 + offset);
  if (key === 'g83') return 'G 8.3 · ' + (5901 + offset);
  if (key === 'g82') return 'G 8.2 · ' + (5354 + offset);
  if (key === 'g9') return 'G 9 · ' + (4117 + offset);
  if (key === 'g80') return 'G 8 · ' + (4114 + offset);
  if (key === 'g3-mecklenburg')
    return 'G 3 · ' + (offset < 8 ? 350 + offset : 1350 + offset - 8);
  if (key === 'g81-mecklenburg')
    return 'G 8.1 · ' + (offset < 10 ? 481 + offset : 1481 + offset - 10);
  if (key === 't4m')
    return (
      'T 4 · ' + (offset < 30 ? 701 + ((13 + offset) % 30) : 751 + offset - 30)
    );
  if (key === 'sivt') return 'IV T · ' + (1767 + offset);
  return tankNumber(key, index, use, offset);
}
function tankNumber(
  key: string,
  index: number,
  use: 'purchase' | 'service',
  offset: number,
) {
  if (key === 'svt') return 'V T · ' + (616 + offset);
  if (key === 'xiht') return 'XI HT · ' + (2001 + offset);
  if (key === 't43') return 'T 4.3 · ' + (6401 + offset);
  if (key === 't42') return 'T 4.2 · ' + (6501 + offset);
  if (key === 't41') return 'T 4.1 · ' + (6411 + offset);
  if (key === 't2') return 'T 2 · ' + (1504 + offset);
  if (key === 't1') return 'T 1 · ' + (810 + offset);
  if (key === 't0') return 'T 0 · ' + (6001 + offset);
  if (key === 't20') return 'T 20 · 77 ' + String(offset + 2).padStart(3, '0');
  if (key === 't16') return 'T 16 · ' + (8115 + offset);
  if (key === 't15') return 'T 15 · ' + (8004 + offset);
  if (key === 't141') return 'T 14.1 · ' + (8930 + offset);
  if (key === 't14' || key === 't14el') {
    const start = key === 't14' ? 8504 : 8521;
    return 'T 14 · ' + (start + offset);
  }
  if (key === 't51o') return t51oNumber(index, use);
  if (key === 't10') return 'T 10 · ' + (6213 + offset);
  if (key === 't8') return 'T 8 · ' + (6210 + offset);
  if (key === 't7') return 'T 7 · ' + (6209 + offset);
  if (key === 't6') return t6Number(index, use);
  if (key === 't51' || key === 't52') return t5Number(key, index, use);
  if (key === 't91') return t91Number(index, use);
}
function t51oNumber(index: number, use: 'purchase' | 'service') {
  const n = 2 * (index - 1) + Number(use === 'service');
  const numbers = [
    185, 186, 187, 207, 208, 216, 217, 218, 226, 227, 228, 236, 256, 257, 258,
    269, 270, 271, 279, 280,
  ];
  return 'T 5.1 · ' + (numbers[n] ?? 281 + n - numbers.length);
}
export function t5Number(
  key: 't51' | 't52',
  index: number,
  use: 'purchase' | 'service',
) {
  const offset = 4 * (index - 1) + (use === 'service' ? 2 : 0);
  return key === 't51'
    ? 'T 5.1 · ' + (6206 + offset)
    : 'T 5.2 · ' + (6207 + offset);
}
export function t6Number(index: number, use: 'purchase' | 'service') {
  return 'T 6 · ' + (2201 + 2 * (index - 1) + (use === 'service' ? 1 : 0));
}
export function t91Number(index: number, use: 'purchase' | 'service') {
  return 'T 9.1 · ' + (7270 + 2 * (index - 1) + (use === 'service' ? 1 : 0));
}
export const T10_LIFT = 0.28;
export const T8_CAB = { front: -2.05, rear: -4.06, door: -3.32 };
export const T7_LOWER = 0.16;
export const T7_CAB = { front: -1.76, rear: -3.83, door: -3.14 };
export const T91_DROP = 0.21;
export const T51_DROP = 0.16;
export const cityDrop = (key: string) =>
  key === 't10'
    ? -T10_LIFT
    : key === 't7'
      ? 0.1 + T7_LOWER
      : key === 't51' || key === 't52'
        ? T51_DROP
        : key === 't91'
          ? T91_DROP
          : 0;
export const waterShift = (key: string) =>
  key === 't51' ? -0.18 : key === 't52' ? 1.31 : 0;
const berlinExtension = (11.685 - 11.19) / 2;
export const T15_DROP = 0.12;
export const T15_COAL = { rear: -5.02, start: -5.66, top: 2.96 };
export const t15CoalPoint = {
  x: (T15_COAL.start + T15_COAL.rear) / 2,
  y: 0,
  z: T15_COAL.top + 0.045 - T15_DROP,
};
export const cityOffsets = {
  t4m: { extension: -0.4075, water: -0.205, cab: 0.34 },
  sivt: { extension: 0.29, water: -0.12, cab: 0.94 },
  svt: { extension: -0.957, water: -0.54, cab: 0.49 },
  xiht: { extension: 0.505, water: 0.075, cab: 1.095 },
  t43: { extension: -0.715, water: 0, cab: -1.22 },
  t42: { extension: -0.83, water: 0, cab: -1.22 },
  t41: { extension: -0.675, water: 0, cab: -1.22 },
  t2: { extension: -1.5505, water: 0, cab: -1.22 },
  t1: { extension: -2.005, water: 0, cab: -1.22 },
  t0: { extension: -2.395, water: 0, cab: -0.93 },
  t20: { extension: 1.955, water: 0.18, cab: 1.91 },
  t16: { extension: 0.655, water: 0.075, cab: 1.245 },
  t15: { extension: 0.36, water: 0.055 - T15_DROP, cab: 1.24 },
  t141: { extension: 1.655, water: 0.175, cab: 1.23 },
  t14: { extension: 1.305, water: 0.095, cab: 1.16 },
  t10: { extension: 0.305, water: 0.195, cab: 1.01 },
  t8: { extension: -0.865, water: 0.065, cab: -2.97 - T8_CAB.door },
  t7: { extension: -0.815, water: -0.105 - T7_LOWER, cab: -2.97 - T7_CAB.door },
  t6: { extension: (13.4 - 11.19) / 2, water: 0.075, cab: 1.52 },
  t52: { extension: (10.856 - 11.19) / 2, water: 0.035, cab: 0.61 },
  t51: { extension: berlinExtension, water: -0.42, cab: 0.88 },
  t11: { extension: 0, water: 0, cab: 0 },
  t91: { extension: (11.32 - 11.19) / 2, water: 0.005 - T91_DROP, cab: 0.38 },
  t92: { extension: (10.65 - 11.19) / 2, water: 0.005, cab: 0.38 },
  t93: { extension: (10.7 - 11.19) / 2, water: 0.165, cab: 0.38 },
  t12: { extension: (11.8 - 11.19) / 2, water: 0.115, cab: 0.78 },
};
export const T20_COAL = { rear: -6.94, front: -5.54, half: 0.79, top: 3.32 };
export const t20CoalPoint = {
  x: (T20_COAL.rear + T20_COAL.front) / 2,
  y: 0,
  z: T20_COAL.top + 0.045,
};
export const T14_COAL = { start: -6.22, half: 0.59, top: 3.41 };
export const t0Sand = (s: number) => ({ x: -0.115, y: s * 1.032, z: 2.32 });
export const citySand = {
  t4m: { x: -0.73, y: 0, z: 3.355 },
  sivt: { x: 0.04, y: 0, z: 3.575 },
  svt: { x: -0.37, y: 0, z: 2.886 },
  xiht: { x: 0.03, y: 0, z: 4.065 },
  t43: { x: 0.02, y: 0, z: 3.14 },
  t42: { x: 0.74, y: 0, z: 2.895 },
  t41: { x: 0.23, y: 0, z: 2.76 },
  t2: { x: 0.41, y: 0, z: 2.69 },
  t1: { x: 0.72, y: 0, z: 2.72 },
  t0: t0Sand(1),
  t20: { x: 0.61, y: 0, z: 4.255 },
  t16: { x: -0.23, y: 0, z: 3.74 },
  t15: { x: -0.02, y: 0, z: 3.575 - T15_DROP },
  t141: { x: 0.21, y: 0, z: 4.07 },
  t14: { x: 0.34, y: 0, z: 4.145 },
  t10: { x: -0.17, y: 0, z: 3.945 },
  t8: { x: 0.02, y: 0, z: 3.475 },
  t7: { x: 0.64, y: 0, z: 3.085 - T7_LOWER },
  t6: { x: -0.105, y: 0, z: 3.625 },
  t52: { x: -0.4, y: 0, z: 3.145 },
  t51: { x: 1.05, y: 0, z: 3.145 },
  t91: { x: 1.04, y: 0, z: 3.16 },
  t92: { x: 0.225, y: 0, z: 3.16 },
  t93: { x: -0.94, y: 0, z: 3.55 },
  t12: { x: -1.33, y: 0, z: 3.635 },
};
export const cabExtension = (key: string) =>
  key === 't20'
    ? -0.595
    : key === 't141'
      ? -0.67
      : key === 't14'
        ? -0.245
        : key === 't10'
          ? 0.24
          : key === 't7'
            ? T11_GEOMETRY.cabRear - cityOffsets.t7.extension - T7_CAB.rear
            : key === 't52'
              ? 0.22
              : 0;
export const t141CoalPoint = { x: -5.875, y: 0, z: 3.64 };
export const t14CoalPoint = {
  x:
    (T14_COAL.start +
      T11_GEOMETRY.cabRear -
      cityOffsets.t14.extension -
      cabExtension('t14')) /
    2,
  y: 0,
  z: T14_COAL.top + 0.04,
};
export const t4mInlets = {
  water: { x: -0.84, y: 0.99, z: 2.525 },
  coal: { x: -4.3475, y: 0, z: 2.465 },
};
export const sivtInlets = {
  water: { x: -1.96, y: 1.08, z: 2.64 },
  coal: { x: -4.93, y: 0, z: 2.53 },
};
export const svtInlets = {
  water: { x: -1.575, y: 1.016, z: 2.257 },
  coal: { x: -2.87, y: 1.016, z: 2.228 },
};
export const xihtInlets = {
  water: { ...T11_WATER_INLET, z: T11_WATER_INLET.z + cityOffsets.xiht.water },
  coal: { x: -5.21, y: 0, z: 2.885 },
};
export const t43Inlets = {
  water: { x: 1.38, y: 1.024, z: 2.51 },
  coal: { x: -3.96, y: 0, z: 2.443 },
};
export const t42Inlets = {
  water: { x: -0.47, y: 1.024, z: 2.51 },
  coal: { x: -3.985, y: 0, z: 2.505 },
};
export const t41Inlets = {
  water: { x: 1.75, y: 1.025, z: 2.51 },
  coal: { x: -3.963, y: 0, z: 2.505 },
};
export const t2Inlets = {
  water: { x: -0.35, y: 0.91, z: 2.34 },
  coal: { x: -0.89, y: -0.91, z: 2.335 },
};
export const t1Inlets = {
  water: { x: -0.92, y: 0.91, z: 2.24 },
  coal: { x: -0.92, y: -0.91, z: 2.235 },
};
export const t0Inlets = {
  water: { x: -0.51, y: 0.91, z: 2.32 },
  coal: { x: -0.78, y: -0.89, z: 2.319 },
};
export function t11ServicePoints(
  kind: 'water' | 'coal',
  key: keyof typeof cityOffsets = 't11',
) {
  if (key === 't0' || key === 't1' || key === 't2')
    return [
      {
        id: kind === 'water' ? 'water-right' : 'coal-box',
        part: 'body' as const,
        evidence: 'provisional' as const,
        position: { t0: t0Inlets, t1: t1Inlets, t2: t2Inlets }[key][kind],
      },
    ];
  if (kind === 'coal' && key === 't8') return t8CoalPoints();
  const inlet = inletPoint(key, kind);
  return (kind === 'water' ? [-1, 1] : [1]).map((side) => ({
    id: kind === 'coal' ? 'coal-box' : `water-${side < 0 ? 'left' : 'right'}`,
    part: 'body' as const,
    evidence: 'provisional' as const,
    position: { ...inlet, y: inlet.y * side },
  }));
}
function inletPoint(key: keyof typeof cityOffsets, kind: 'water' | 'coal') {
  if (key === 't4m') return t4mInlets[kind];
  if (key === 'sivt') return sivtInlets[kind];
  if (key === 'svt') return svtInlets[kind];
  if (key === 'xiht') return xihtInlets[kind];
  if (key === 't43') return t43Inlets[kind];
  if (key === 't42') return t42Inlets[kind];
  if (key === 't41') return t41Inlets[kind];
  if (key === 't20' && kind === 'coal') return t20CoalPoint;
  const d = cityOffsets[key];
  return key === 't15' && kind === 'coal'
    ? t15CoalPoint
    : key === 't141' && kind === 'coal'
      ? t141CoalPoint
      : key === 't14' && kind === 'coal'
        ? t14CoalPoint
        : kind === 'water'
          ? {
              ...T11_WATER_INLET,
              x: T11_WATER_INLET.x + waterShift(key),
              z: T11_WATER_INLET.z + d.water,
            }
          : {
              ...T11_COAL_INLET,
              x: T11_COAL_INLET.x - d.extension - cabExtension(key) / 2,
              z: T11_COAL_INLET.z - cityDrop(key),
            };
}
export const T11_SAND_INLET = {
  x: T11_GEOMETRY.sandBoxShiftX - 0.075,
  y: 0,
  z: 3.535,
};
export const t8CoalInlet = (side: number) => ({
  x: T8_CAB.front + 0.61,
  y: side * 0.97,
  z: T11_GEOMETRY.tankTopZ + cityOffsets.t8.water + 0.1,
});
function t8CoalPoints() {
  return [-1, 1].map((side) => ({
    id: side < 0 ? 'coal-left' : 'coal-right',
    part: 'body' as const,
    evidence: 'provisional' as const,
    position: t8CoalInlet(side),
  }));
}
function regionalPassengerNumber(key: string, offset: number) {
  if (key === 'p6') return 'P 6 · ' + (2124 + offset);
  if (key === 'p1') return 'P 1 · ' + (2101 + offset);
  if (key === 's102') return 'S 10.2 · ' + (1201 + offset);
  if (key === 'p8-oldenburg')
    return 'P 8 · ' + (offset < 5 ? 290 + offset : 1290 + offset - 5);
  if (key === 'p8-mecklenburg')
    return 'P 8 · ' + (offset < 13 ? 251 + offset : 1251 + offset - 13);
  if (key === 'p31m') return 'P 3.1 · ' + (offset + (offset < 41 ? 101 : 1060));
  if (key === 'p2m') return 'P 2 · ' + (offset + (offset < 6 ? 60 : 1054));
}
