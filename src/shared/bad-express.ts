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
export type BadExpress = keyof typeof badExpress;
export const badExpressKeys = Object.keys(badExpress) as BadExpress[];
export const isBadExpress = (id: string): id is BadExpress =>
  Object.hasOwn(badExpress, id);
export function badCompartments(v: BadExpress) {
  if (v === 'badPw06') return [];
  const widths =
    v === 'badC07'
      ? Array<number>(8).fill(1.63)
      : [2.12, 2.12, 1.83, 1.83, 1.83, 1.83, 1.83];
  let left = -widths.reduce((sum, w) => sum + w, 0) / 2 + 0.38;
  return widths.map((width, i) => {
    const x = left + width / 2;
    left += width;
    return { x, width, grade: v === 'badC07' ? 3 : i < 2 ? 1 : 2 };
  });
}
