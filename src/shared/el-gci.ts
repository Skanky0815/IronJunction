const body = {
  length: 10,
  half: 3.7,
  centers: [-3.1, -2.24, -1.38, 1.38, 2.24, 3.1],
  lamps: [-2.22, 2.22],
  vents: [-0.64, 0.64],
};
export const elGci = {
  elDietrich: {
    ...body,
    name: 'E.L. · Gci de Dietrich',
    number: '32538',
    seats: 40,
  },
  elMan: { ...body, name: 'E.L. · Gci MAN', number: '32539', seats: 0 },
};
export type GciKey = keyof typeof elGci;
export const isGci = (v: string): v is GciKey => Object.hasOwn(elGci, v);
