export const diningKeys = ['wr4u', 'wr6u'] as const;
export type Dining = (typeof diningKeys)[number];
export const diningCars = {
  wr4u: {
    model: 'WR4ü · CIWL',
    number: '1883',
    operator: 'CIWL',
    length: 20.09,
    weight: 43.9,
    color: 0x98532a,
    tables: [-6.64, -4.47, -2.3, -0.13, 2.04],
    windows: [-7.35, -5.78, -4.21, -2.64, -1.07, 0.5, 2.07],
    kitchen: [3.92, 5.91, 6.69, 7.47],
  },
  wr6u: {
    model: 'WR6ü · DESG Hannover',
    number: '0758',
    operator: 'DESG',
    length: 21.5,
    weight: 56.8,
    color: 0x713720,
    tables: [-6.86, -5, -3.14, -1.28, 0.58, 2.44],
    windows: [-7.35, -5.7, -4.05, -2.4, -0.75, 0.9, 2.55],
    kitchen: [3.94, 4.64, 6.14, 6.84, 7.54],
  },
};
export function isDining(key: string): key is Dining {
  return Object.hasOwn(diningCars, key);
}
