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
};
export type BayVariant = keyof typeof bavarianCoaches;
export const isBayCoach = (v: string): v is BayVariant =>
  v === 'bay01' || v === 'bay08';
