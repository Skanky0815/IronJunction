export const bb18Model = 'BB · B4 Pr 18';
export const ccModels = {
  cc18: 'CC · C4 Pr 18',
  cc12: 'CC pr 12 · Ib 4a II',
  cc12a: 'CC pr 12a · Ib 4a III',
  cc04: 'CC pr 04 · Ib 4',
  cc06: 'CC pr 06 · Ib 4a',
};
export function isPrussianCc(key: string): key is keyof typeof ccModels {
  return Object.hasOwn(ccModels, key);
}
export const bccModels = {
  bcc05: 'BCC pr 05 · Ib 3',
  bcc07: 'BCC pr 07 · Ib 3a',
};
export const fourAxleCompartments = [
  'cc',
  'abc4',
  'ab4',
  'bcc05',
  'bcc07',
  'cc04',
  'cc06',
  'cc12',
  'cc12a',
  'bb18',
  'cc18',
  'sax3322',
  'saxOne',
  'saxAB97',
  'saxBC97',
  'saxBC',
  'saxAB',
  'saxC13',
];
export const twoAxleCompartments = ['saxC95', 'saxBC01'];
export const elAb3 = {
  el065: {
    pattern: 'E.L. · Skizze 065',
    since: 1898,
    length: 13.88,
    axleBase: 8.9,
    number: '887',
  },
  el069: {
    pattern: 'E.L. · Skizze 069',
    since: 1899,
    length: 13.78,
    axleBase: 9.3,
    number: '913',
  },
};
export const elAb3Keys = Object.keys(elAb3) as (keyof typeof elAb3)[];
export const elCompartmentKeys = [...elAb3Keys, 'el073'];
export const isElAb3 = (key: string): key is keyof typeof elAb3 =>
  Object.hasOwn(elAb3, key);
export const COACH_TEMPLATES = {
  mffec3: {
    pattern: 'Mecklenburg · C3',
    since: 1911,
    length: 13.2,
    axleBase: 8.5,
  },
  ...elAb3,
  el073: {
    model: 'D3 · E.L. de Dietrich 1907',
    pattern: 'E.L. · Skizze 073 a · Ib 11',
    since: 1907,
    length: 12.2,
    axleBase: 7.5,
    number: '1204',
  },
  saxC95: { pattern: 'C Sa 95', since: 1895, length: 9.725, axleBase: 5.5 },
  saxBC01: {
    pattern: 'BC · Sachsen 1901',
    since: 1901,
    length: 10.16,
    axleBase: 5.5,
  },
  ab3: {
    pattern: 'AB3 Pr 89 · I 5a',
    since: 1889,
    length: 11.6,
    axleBase: 6.5,
  },
  b3: {
    pattern: 'B3 · I 11a (1896)',
    since: 1896,
    length: 12.2,
    axleBase: 6.5,
  },
  bc3: {
    pattern: 'BC3 · I 14 (1891)',
    since: 1891,
    length: 12.2,
    axleBase: 7.5,
  },
  c3: { pattern: 'C3 Pr 91 · I 18', since: 1891, length: 11.3, axleBase: 7 },
  d3: { pattern: 'D3 Pr 04 · Ib 11', since: 1904, length: 12.2, axleBase: 7.5 },
  saxC13: {
    pattern: 'CC · C4 Sa 13',
    since: 1913,
    length: 18.37,
    axleBase: 2.15,
    bogieBase: 11,
  },
  saxAB97: {
    pattern: 'ABB · B4 Sa 97',
    since: 1897,
    length: 16.01,
    axleBase: 2.5,
    bogieBase: 9.5,
  },
  saxBC97: {
    pattern: 'BCC · BC4 Sa 97',
    since: 1897,
    length: 17.83,
    axleBase: 2.5,
    bogieBase: 11.5,
  },
  saxAB: {
    pattern: 'ABB · B4 Sa 11',
    since: 1911,
    length: 20.33,
    axleBase: 2.15,
    bogieBase: 13.9,
  },
  saxBC: {
    pattern: 'BCC · BC4 Sa 13',
    since: 1913,
    length: 20.11,
    axleBase: 2.15,
    bogieBase: 12.5,
  },
  sax3322: {
    pattern: 'C4 Sa 11 · Lfd. Nr. 141a',
    since: 1911,
    length: 20,
    axleBase: 2.15,
    bogieBase: 13.5,
  },
  bb18: {
    pattern: 'BB · Bd 38 Fig. 3',
    since: 1920,
    length: 19.2,
    axleBase: 2.15,
    bogieBase: 12.25,
  },
  cc18: {
    pattern: 'CC · Bd 38 Fig. 2',
    since: 1920,
    length: 19.2,
    axleBase: 2.15,
    bogieBase: 12.25,
  },
  cc12: {
    pattern: 'CC · Ib 4a II',
    since: 1912,
    length: 18.62,
    axleBase: 2.15,
    bogieBase: 12.25,
  },
  cc12a: {
    pattern: 'CC · Ib 4a III',
    since: 1913,
    length: 18.62,
    axleBase: 2.15,
    bogieBase: 12.25,
  },
  cc04: {
    pattern: 'CC · Ib 4',
    since: 1904,
    length: 18.55,
    axleBase: 2.5,
    bogieBase: 12.25,
  },
  cc06: {
    pattern: 'CC · Ib 4a',
    since: 1905,
    length: 18.62,
    axleBase: 2.5,
    bogieBase: 12.25,
  },
  bcc05: {
    pattern: 'BCC · Ib 3',
    since: 1905,
    length: 18.55,
    axleBase: 2.5,
    bogieBase: 12.25,
  },
  bcc07: {
    pattern: 'BCC · Ib 3a',
    since: 1907,
    length: 18.73,
    axleBase: 2.5,
    bogieBase: 12.25,
  },
  cc: {
    pattern: 'CC · D.I.23',
    since: 1902,
    length: 18.55,
    axleBase: 2.5,
    bogieBase: 12.25,
  },
  abc4: {
    pattern: 'ABCC · D.I.22',
    since: 1902,
    length: 18.55,
    axleBase: 2.5,
    bogieBase: 12.25,
  },
  ab4: {
    pattern: 'ABB · D.I.21',
    since: 1901,
    length: 18.55,
    axleBase: 2.5,
    bogieBase: 12.25,
  },
};
