export const bavarianCoaches = {
  bay01: {
    model: 'AB4ü Bay 01 · I./II. Klasse',
    length: 18.79,
    pivot: 6,
    base: 2.5,
    half: 1.5,
    sill: 2.09,
    number: '1325',
    centers: [-7.06, -5.83, -3.68, -1.57, 0.5, 2.5, 4.43, 5.88, 6.97],
    widths: [0.55, 0.98, 0.55, 0.98, 0.98, 0.55, 0.95, 0.55, 0.55],
  },
  bay08: {
    model: 'AB4ü Bay 08 · I./II. Klasse',
    length: 19.725,
    pivot: 6.6,
    base: 3.5,
    half: 1.45,
    sill: 2.21,
    number: '1383',
    centers: [-7.55, -6, -3.9, -1.83, 0.2, 2.15, 4.16, 6.04, 7.52],
    widths: [0.91, 1.09, 1.09, 1.09, 1.09, 1.09, 1.09, 1.09, 0.9],
  },
  bay11: {
    model: 'C4ü Bay 11 · III. Klasse',
    length: 19.125,
    pivot: 6.25,
    base: 3.5,
    half: 1.47,
    sill: 2.22,
    number: '13031',
    weight: 40.5,
    capacity: 64,
    centers: [-7.1, -5.78, -4.18, -2.58, -0.98, 0.62, 2.22, 3.82, 5.42, 7.05],
    widths: [0.8, 1, 1, 1, 1, 1, 1, 1, 1, 0.8],
  },
};
export type BayVariant = keyof typeof bavarianCoaches;
export const isBayCoach = (v: string): v is BayVariant =>
  Object.hasOwn(bavarianCoaches, v);
