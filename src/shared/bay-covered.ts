export const bayCoveredTypes = [
  {
    id: 'gk372',
    model: 'Gk · Bayern 372 · München 81 327',
    number: '81 327',
    cab: false,
    doors: [-1.42, 1.42],
    width: 1.27,
  },
  {
    id: 'nm276',
    model: 'Nm · Bayern 276 · München 45 001',
    number: '45 001',
    cab: true,
    doors: [-0.44],
    width: 1.72,
  },
];
export type BayCovered = (typeof bayCoveredTypes)[number];
export const bayCovered = (model?: string) =>
  bayCoveredTypes.find((t) => t.model === model);
export const bayCoveredSize = { length: 9.6, axleBase: 4.5 };
