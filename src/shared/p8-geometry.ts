export const p8Models = {
  preussen: 'Preußische P 8',
  baden: 'Badische P 8',
  mecklenburg: 'Mecklenburgische P 8',
  oldenburg: 'Oldenburgische P 8',
};
export const p8Numbers = {
  preussen: 'P 8 · 2424',
  baden: 'P 8 · 1153',
  mecklenburg: 'P 8 · 251',
  oldenburg: 'P 8 · 290',
};
export type P8Region = keyof typeof p8Models;
export const p8Region = (model: string): P8Region =>
  model === p8Models.oldenburg
    ? 'oldenburg'
    : model === p8Models.mecklenburg
      ? 'mecklenburg'
      : model === p8Models.baden
        ? 'baden'
        : 'preussen';
export const p8Keys = ['p8', 'p8-baden', 'p8-mecklenburg', 'p8-oldenburg'];
export const isP8 = (model: string) => model === p8Models[p8Region(model)];
export const p8Entries = <const T>(value: T) => ({
  [p8Models.preussen]: value,
  [p8Models.baden]: value,
  [p8Models.mecklenburg]: value,
  [p8Models.oldenburg]: value,
});
export const P8_TENDER_GAP = 0.2;
export const P8_TENDER_RISE = 0.2375;
export const P8_LENGTH = 18.835 + P8_TENDER_GAP;
export const P8_ART_CENTER = 0.125 - P8_TENDER_GAP / 2;
export const P8_TENDER_LENGTH = 6.9425;
export const P8_ENGINE_CENTER = P8_TENDER_LENGTH / 2;
export const P8_TENDER_CENTER = -(P8_LENGTH - P8_TENDER_LENGTH) / 2;
export type P8Point = { x: number; y: number; z: number };
export const p8TenderPoint = (p: P8Point): P8Point => ({
  x: -8.25 + ((p.x + 8.145) * 5.47) / 4.985,
  y: p.y,
  z: 1.31 + ((p.z - 1.23) * 1.37) / 1.27,
});
export function raiseTenderPoint(p: P8Point): P8Point {
  const weight = Math.max(0, Math.min(1, (p.z - 1.31) / 1.37));
  return { ...p, z: p.z + weight * P8_TENDER_RISE };
}
export const P8_WATER_INLET = raiseTenderPoint(
  p8TenderPoint({ x: -7.62, y: 0, z: 2.585 }),
);
export const P8_COAL_INLET = {
  x: (-7.32 - 3.41) / 2,
  y: 0,
  z: 3.08 + P8_TENDER_RISE,
};
export function p8ServicePoints(kind: 'water' | 'coal') {
  const inlet = kind === 'water' ? P8_WATER_INLET : P8_COAL_INLET;
  return [
    {
      id: `tender-${kind}`,
      part: 'tender' as const,
      evidence: 'provisional' as const,
      position: {
        ...inlet,
        x: inlet.x - P8_TENDER_GAP - P8_ART_CENTER - P8_TENDER_CENTER,
      },
    },
  ];
}

export const P8_SAND_INLET = { x: 3.1, y: 0, z: 3.86 };
