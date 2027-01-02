export const talbots = [
  {
    key: 'el425',
    model: 'Omt · E.L. Talbot 1903',
    number: '20192',
    length: 10,
    base: 4.4,
    weight: 14.31,
    capacity: 25,
    axles: [-2.2, 0, 2.2],
    rim: 4.32,
    bays: [-3.18, -1.1, 1.1, 3.09],
    pitch: 1.36,
  },
  {
    key: 'el449',
    model: 'OOmt(u) · E.L. Talbot 1907',
    number: '21528',
    length: 13.1,
    base: 8.8,
    weight: 22.726,
    capacity: 39,
    axles: [-5.25, -3.55, 3.55, 5.25],
    rim: 4.45,
    bays: [-2.1, -0.7, 0.7, 2.1],
    pitch: 1.4,
  },
];
export type Talbot = (typeof talbots)[number];
export const talbotFor = (model?: string) =>
  talbots.find((t) => t.model === model);
