export const ciwlStudies = {
  ciwl1868: {
    model: 'WL · CIWL Breslau',
    number: '1868',
    title: 'SCHLAFWAGEN',
    length: 19.99,
  },
  ciwl1180: {
    model: 'F · CIWL Ragheno',
    number: '1180',
    title: 'FOURGON',
    length: 19.99,
  },
};
export type CiwlStudy = keyof typeof ciwlStudies;
export const ciwlKeys = Object.keys(ciwlStudies) as CiwlStudy[];
export const isCiwlStudy = (v: string): v is CiwlStudy =>
  Object.hasOwn(ciwlStudies, v);
