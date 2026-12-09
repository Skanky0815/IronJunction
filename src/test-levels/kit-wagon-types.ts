export type WagonLocomotive = 'T 3' | 'T 11' | 'P 8';

export type WagonType = {
  key: string;
  name: string;
  classes: string[];
  locomotive: WagonLocomotive;
  e2e?: true;
};

export const WAGON_TYPES: WagonType[] = [
  { key: 'g', name: 'G 10', classes: ['g'], locomotive: 'T 3', e2e: true },
  { key: 'gml', name: 'Gml', classes: ['gml', 'gmlcab'], locomotive: 'T 3' },
  {
    key: 'iic13',
    name: 'II c 13',
    classes: ['iic13'],
    locomotive: 'T 3',
    e2e: true,
  },
  { key: 'omk', name: 'Omk', classes: ['omk'], locomotive: 'T 3' },
  {
    key: 'ommk',
    name: 'Ommk / Otmmk',
    classes: ['ommk', 'otmmk'],
    locomotive: 'T 3',
  },
  { key: 'smlru', name: 'Sml (Ru)', classes: ['smlru'], locomotive: 'T 3' },
  {
    key: 'flachwagen',
    name: 'II d 5 und A11',
    classes: ['smlpr', 'smlprcab', 'sml'],
    locomotive: 'T 3',
  },
  { key: 'ssml', name: 'SSml', classes: ['ssml'], locomotive: 'T 3' },
  { key: 'hrmz', name: 'Hrmz', classes: ['hh', 'hhcab'], locomotive: 'T 3' },
  { key: 'pw', name: 'Pw und Pwg', classes: ['pw', 'pwg'], locomotive: 'T 3' },
  {
    key: 'abteilwagen',
    name: 'Abteilwagen',
    classes: ['c3', 'b3', 'd3', 'ab3', 'bc3'],
    locomotive: 'T 11',
  },
  { key: 'pw3', name: 'Pw3', classes: ['pw3'], locomotive: 'T 11' },
  { key: 'pwpost', name: 'PwPost', classes: ['pwpost'], locomotive: 'T 11' },
  {
    key: 'cc',
    name: 'CC, ABC4 und AB4',
    classes: ['cc', 'abc4', 'ab4'],
    locomotive: 'P 8',
  },
  {
    key: 'd-zug',
    name: 'D-Zugwagen',
    classes: ['ab4u', 'b4u', 'bc4u', 'c4u'],
    locomotive: 'P 8',
    e2e: true,
  },
  {
    key: 'pw4',
    name: 'Pw4ü und Pw4',
    classes: ['pw4u', 'pw4'],
    locomotive: 'P 8',
  },
];
