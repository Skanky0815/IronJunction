export type PlatformEnds = 'mixed' | 'open' | 'closed';
export type PrussianStudySpec = {
  name: string;
  number: string;
  district: string;
  classes: string;
  ends: PlatformEnds;
  colors: [number, number];
  pivot: number;
};
const olive = 0x787955,
  brown = 0x875843,
  grey = 0xb6b8aa;
export const prussianStudies = {
  ab: {
    name: 'AB3i',
    number: '214',
    district: '',
    classes: '21',
    ends: 'mixed',
    colors: [olive, olive],
    pivot: 3.75,
  },
  bc: {
    name: 'BC3i',
    number: '1184',
    district: 'Bromberg',
    classes: '23',
    ends: 'mixed',
    colors: [olive, brown],
    pivot: 3.75,
  },
  c: {
    name: 'C3i',
    number: '1538',
    district: '',
    classes: '33',
    ends: 'closed',
    colors: [brown, brown],
    pivot: 3.75,
  },
  cd: {
    name: 'CD3i',
    number: '2429',
    district: 'Breslau',
    classes: '43',
    ends: 'mixed',
    colors: [grey, brown],
    pivot: 3.75,
  },
  closed: {
    name: 'CD3i',
    number: '2282',
    district: 'Breslau',
    classes: '34',
    ends: 'closed',
    colors: [brown, grey],
    pivot: 3.75,
  },
  d: {
    name: 'D3i',
    number: '2653',
    district: 'Halle',
    classes: '44',
    ends: 'open',
    colors: [grey, grey],
    pivot: 3.75,
  },
  stettin: {
    name: 'D3i',
    number: '2842',
    district: 'Stettin',
    classes: '44',
    ends: 'open',
    colors: [olive, olive],
    pivot: 3.5,
  },
} satisfies Record<string, PrussianStudySpec>;
export type PrussianStudy = keyof typeof prussianStudies;
export const studyKeys = Object.keys(prussianStudies) as PrussianStudy[];

export const prussianVariants = {
  ab: 'pr214',
  bc: 'pr1184',
  c: 'pr1538',
  cd: 'pr2429',
  closed: 'pr2282',
  d: 'pr2653',
  stettin: 'pr2842',
} as const;
export type PrussianVariant = (typeof prussianVariants)[PrussianStudy];
export const prussianKeys = Object.values(prussianVariants);
export const isPrussianPlatform = (key: string): key is PrussianVariant =>
  prussianKeys.some((k) => k === key);
export const studyFor = (variant: PrussianVariant) =>
  studyKeys.find((k) => prussianVariants[k] === variant)!;
export const openPlatform = (ends: PlatformEnds, end: number) =>
  ends === 'open' || (ends === 'mixed' && end < 0);
export const platformWindows = [-3.8, -2.16, -0.69, 0.69, 2.16, 3.8];
export const classBoundary = (key: PrussianStudy) =>
  key === 'ab' ? 2.34 : key === 'closed' ? -0.69 : key === 'cd' ? 0.69 : 0;
export function platformGrade(key: PrussianStudy, x: number) {
  return prussianStudies[key].classes[x < classBoundary(key) ? 0 : 1];
}
function platform(key: PrussianStudy, grade: string, detail: string) {
  const { name, number, pivot } = prussianStudies[key];
  const centers =
    key === 'ab'
      ? [-3.65, -1.62, 0.15, 3.3]
      : platformWindows.filter((x) => x !== (key === 'cd' ? 0.69 : -0.69));
  return {
    model:
      name + ' · Preußischer Durchgangswagen ' + grade + ' Klasse · ' + detail,
    number,
    length: 12.8,
    pivot,
    centers,
    grade,
    detail,
  };
}
export const prussianAdditions = {
  pr214: platform('ab', 'I./II.', 'Blatt I.2'),
  pr1538: platform('c', 'III.', 'Geschlossene Einstiege'),
  pr2429: platform('cd', 'III./IV.', 'Offene Bühne und geschlossener Einstieg'),
  pr2282: platform('closed', 'III./IV.', 'Geschlossene Einstiege'),
  pr2653: platform('d', 'IV.', 'Halle'),
  pr2842: platform('stettin', 'IV.', 'Stettin'),
};
export type AdditionalPrussian = keyof typeof prussianAdditions;
export const additionalKeys = Object.keys(
  prussianAdditions,
) as AdditionalPrussian[];
export const isAdditionalPrussian = (key: string): key is AdditionalPrussian =>
  Object.hasOwn(prussianAdditions, key);
