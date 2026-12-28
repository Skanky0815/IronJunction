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
export const sax1808 = {
  ...sax09,
  model: 'C4ü · Sächsischer Schnellzugwagen III. Klasse',
  number: '1808',
  length: 18.8,
  pivot: 6,
  centers: Array.from({ length: 9 }, (_, i) => (i - 4) * 1.48),
};
export const sax64 = {
  ...sax09,
  model: 'ABBü · Sächsischer Schnellzugwagen I./II. Klasse 1913',
  number: '64',
  length: 20.8,
  pivot: 6.8,
  centers: [-5.7, -3.3, -0.98, 1.22, 3.22, 5.08, 7.04],
};
export const sax1047 = {
  ...sax64,
  model: 'ABCCü · Sächsischer Schnellzugwagen mit Schlafabteilung',
  number: '1047',
  centers: [-6.78, -5, -3.27, -1.38, 0.63, 2.45, 4.38, 6.83],
};
export const sax24 = {
  ...sax09,
  model: 'A4ü · Sächsischer Gesellschaftswagen 1901',
  number: '24',
  centers: [-5.77, -3.52, -0.13, 4.36],
};
export const sax959 = {
  ...sax09,
  model: 'ABC4ü · Sächsischer Schnellzugwagen mit Mitteleinstieg',
  number: '959',
  centers: [-6, -4, -2, 1.58, 3.37, 5.16, 6.95],
};
export const sax961 = {
  ...sax959,
  model: 'ABC4ü · Sächsischer Mitteleinstieg mit elektrischer Beleuchtung',
  number: '961',
};
export const sax122 = {
  ...sax503,
  model: 'ABBü · Sächsischer Dreiachser mit Doppelfenstern 1894',
  number: '122',
};
export const saxCoaches = {
  sax122,
  sax959,
  sax961,
  sax24,
  sax1047,
  sax64,
  sax1808,
  sax09,
  sax10,
  sax503,
  sax250,
};
export type SaxCoach = keyof typeof saxCoaches;
export const isSaxCoach = (key: string): key is SaxCoach =>
  Object.hasOwn(saxCoaches, key);
export const salonWalls = [-6.88, -4.66, -2.36, 2.1, 6.62];
function salonCompartments() {
  return sax24.centers.map((x, i) => ({
    x,
    left: salonWalls[i],
    right: salonWalls[i + 1],
    third: false,
    first: true,
  }));
}
function middleCompartments() {
  return sax959.centers.map((x, i) => ({
    x,
    left: x - (i < 3 ? 1 : 0.895),
    right: x + (i < 3 ? 1 : 0.895),
    first: i === 2,
    third: i >= 3,
  }));
}
export function saxCompartments(key: SaxCoach) {
  if (key === 'sax959' || key === 'sax961') return middleCompartments();
  if (key === 'sax24') return salonCompartments();
  if (key === 'sax64' || key === 'sax1047') return laterCompartments(key);
  const edges =
    key === 'sax1808'
      ? Array.from({ length: 10 }, (_, i) => (i - 4.5) * 1.48)
      : key === 'sax250'
        ? [-5.85, -3.9, -1.95, 0, 1.95, 3.9, 5.85]
        : key === 'sax503' || key === 'sax122'
          ? [-3.9, -1.95, 0, 1.95, 3.9]
          : key === 'sax10'
            ? [
                -7.175, -5.575, -3.975, -2.375, -0.775, 1.375, 3.425, 5.275,
                7.175,
              ]
            : Array.from({ length: 8 }, (_, i) => -7.175 + i * 2.05);
  return saxCoaches[key].centers.map((x, i) => ({
    x,
    left: edges[i],
    right: edges[i + 1],
    third: key === 'sax1808' || (key === 'sax10' && i < 4),
    first: key === 'sax1808' ? false : key === 'sax10' ? i === 4 : i < 2,
  }));
}
function laterCompartments(key: 'sax64' | 'sax1047') {
  const sleeper = key === 'sax1047';
  const edges = sleeper
    ? [-7.55, -5.89, -4.13, -2.16, -0.36, 1.56, 3.22, 5.75, 7.85]
    : [-6.9, -4.5, -2.14, 0.12, 2.22, 4.15, 6.06, 8.02];
  return saxCoaches[key].centers.map((x, i) => ({
    x,
    left: edges[i],
    right: edges[i + 1],
    third: sleeper && i < 3,
    first: sleeper ? i >= 6 : i >= 5,
  }));
}
const middleSigns = {
  plate: -1.35,
  height: 3.235,
  classes: [
    ['II', -6],
    ['I', -2],
    ['III', 5.16],
  ],
} as const;
export const saxSigns = {
  sax122: {
    plate: 0,
    height: 3.231,
    classes: [
      ['I', -0.975],
      ['II', 2.925],
    ],
  },
  sax959: middleSigns,
  sax961: middleSigns,
  sax24: {
    plate: -0.13,
    height: 3.231,
    classes: [
      ['I', -5.08],
      ['I', 4.98],
    ],
  },
  sax1047: {
    plate: -0.36,
    height: 2.99,
    classes: [
      ['3', -5],
      ['2', -0.36],
      ['Schlafabteilung', 5.15],
    ],
  },
  sax64: {
    plate: 2.22,
    height: 2.99,
    classes: [
      ['2', -5.7],
      ['1', 7.04],
    ],
  },
  sax1808: {
    plate: 0.74,
    height: 3.245,
    classes: [
      ['3', -5.92],
      ['3', 5.92],
    ],
  },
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
