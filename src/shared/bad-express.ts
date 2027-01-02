export const badExpress = {
  badPw06: {
    model: 'PPü · Badischer D-Zug-Packwagen 1906',
    number: '14536',
    length: 18.61,
    pivot: 6.15,
  },
  badAB07: {
    model: 'ABBü · Badischer D-Zugwagen 1907',
    number: '13898',
    length: 19.61,
    pivot: 6.6,
  },
  badC07: {
    model: 'CCü · Badischer D-Zugwagen 1907',
    number: '14001',
    length: 19.3,
    pivot: 5.95,
  },
};
export const elExpress = {
  elPp04: {
    model: 'PPü · E.L. Gastell 1904',
    number: '40340',
    length: 16.3,
    pivot: 5,
  },
  elAbb97: {
    model: 'ABBü · E.L. Gastell 1897',
    number: '1901',
    length: 19.03,
    pivot: 6.5,
  },
};
export type ElExpress = keyof typeof elExpress;
export const elExpressKeys = Object.keys(elExpress) as ElExpress[];
export const oldABC = {
  model: 'ABC4ü old 10 · Oldenburg',
  number: '652',
  length: 20.1,
  pivot: 6.8,
};
export const regionalExpress = { ...badExpress, ...elExpress, oldABC };
export type BadExpress = keyof typeof regionalExpress;
export const badExpressKeys = Object.keys(
  badExpress,
) as (keyof typeof badExpress)[];
export const regionalExpressKeys = Object.keys(regionalExpress) as BadExpress[];
export const isBadExpress = (id: string): id is BadExpress =>
  Object.hasOwn(regionalExpress, id);
export function badCompartments(v: BadExpress) {
  if (v === 'badPw06' || v === 'elPp04') return [];
  if (v === 'oldABC') return oldBays();
  const widths =
    v === 'elAbb97'
      ? [2.1, 2.1, 1.8, 1.8, 1.8, 1.8, 1.8]
      : v === 'badC07'
        ? Array<number>(8).fill(1.63)
        : [2.12, 2.12, 1.83, 1.83, 1.83, 1.83, 1.83];
  let left =
    -widths.reduce((sum, w) => sum + w, 0) / 2 + (v === 'elAbb97' ? 0 : 0.38);
  return widths.map((width, i) => {
    const x = left + width / 2;
    left += width;
    return { x, width, grade: v === 'badC07' ? 3 : i < 2 ? 1 : 2 };
  });
}

function oldBays() {
  let start = -7.08;
  return [3, 3, 3, 3, 2, 2, 1, 1].map((grade) => {
    const width = grade === 3 ? 1.54 : grade === 2 ? 1.89 : 2.1;
    const x = start + width / 2;
    start += width;
    return { x, width, grade };
  });
}
