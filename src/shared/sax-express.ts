export const sax09 = {
  model: 'ABBü · Sächsischer Durchgangswagen I./II. Klasse',
  number: '113',
  length: 20,
  weight: 42.37,
  pivot: 6.55,
  base: 2.5,
  centers: [-6.15, -4.1, -2.05, 0, 2.05, 4.1, 6.15],
};
export const sax10 = {
  ...sax09,
  model: 'ABCCü · Sächsischer Durchgangswagen I.–III. Klasse',
  number: '911',
  centers: [-6.375, -4.775, -3.175, -1.575, 0.3, 2.4, 4.35, 6.25],
};
export const sax503 = {
  model: 'ABBü · Sächsischer Dreiachser mit Oberlicht',
  number: '503',
  length: 13.6,
  weight: 22,
  pivot: 4.15,
  centers: [-2.925, -0.975, 0.975, 2.925],
};
export const sax250 = {
  model: 'ABBü · Sächsischer Vierachser mit Oberlicht',
  number: '250',
  length: 17.6,
  weight: 32,
  pivot: 5.75,
  base: 2.5,
  centers: [-4.875, -2.925, -0.975, 0.975, 2.925, 4.875],
};
export const saxCoaches = { sax09, sax10, sax503, sax250 };
export type SaxCoach = keyof typeof saxCoaches;
export const isSaxCoach = (key: string): key is SaxCoach =>
  Object.hasOwn(saxCoaches, key);
export function saxCompartments(key: SaxCoach) {
  const edges =
    key === 'sax250'
      ? [-5.85, -3.9, -1.95, 0, 1.95, 3.9, 5.85]
      : key === 'sax503'
        ? [-3.9, -1.95, 0, 1.95, 3.9]
        : key === 'sax10'
          ? [-7.175, -5.575, -3.975, -2.375, -0.775, 1.375, 3.425, 5.275, 7.175]
          : Array.from({ length: 8 }, (_, i) => -7.175 + i * 2.05);
  return saxCoaches[key].centers.map((x, i) => ({
    x,
    left: edges[i],
    right: edges[i + 1],
    third: key === 'sax10' && i < 4,
    first: key === 'sax10' ? i === 4 : i < 2,
  }));
}
export const saxSigns = {
  sax250: {
    plate: 0,
    height: 3.231,
    classes: [
      ['I', -4.875],
      ['II', 4.875],
    ],
  },
  sax503: {
    plate: 0,
    height: 3.231,
    classes: [
      ['I', -2.925],
      ['II', 2.925],
    ],
  },
  sax09: {
    plate: 1.025,
    height: 3.255,
    classes: [
      ['I', -6.15],
      ['II', 6.15],
    ],
  },
  sax10: {
    plate: -0.775,
    height: 2.99,
    classes: [
      ['III', -6.375],
      ['I', 0.3],
      ['II', 6.25],
    ],
  },
} as const;
