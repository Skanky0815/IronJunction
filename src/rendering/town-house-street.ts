import { townKey, type TownOptions } from './town-house-layout';
const BASE: TownOptions = {
  floors: '3',
  windows: 'cross',
  bay: 'none',
  roof: 'flat',
  palette: 'ivory',
  decor: 'bands',
  form: 'row',
  doorColor: 'green',
  entrance: 'single',
  cellar: 'windows',
  use: 'home',
  roofDetail: 'none',
  tower: 'none',
};
export const TOWN_STREET_SITES = [
  {
    id: 'E01',
    x: 0,
    y: 0,
    angle: 0,
    sign: 'KOLONIALWAREN · E. WEBER',
    options: {
      ...BASE,
      form: 'corner',
      tower: 'curved',
      decor: 'ornate',
      entrance: 'double',
      use: 'shop',
      doorColor: 'oak',
    },
  },
  {
    id: 'S01',
    x: -11.6,
    y: 0,
    angle: 0,
    options: {
      ...BASE,
      palette: 'rose',
      bay: 'balcony',
      roofDetail: 'five',
      entrance: 'double',
    },
  },
  {
    id: 'S02',
    x: -23.2,
    y: 0,
    angle: 0,
    options: {
      ...BASE,
      roofDetail: 'central',
      cellar: 'coal',
      palette: 'sage',
      floors: '2',
      roof: 'gable',
      bay: 'balconyStone',
    },
  },
  {
    id: 'S03',
    sign: 'BÄCKEREI · FRANZ MÜLLER',
    x: -34.8,
    y: 0,
    angle: 0,
    options: {
      ...BASE,
      doorColor: 'red',
      entrance: 'double',
      use: 'shop',
      roofDetail: 'scroll',
      palette: 'cream',
      bay: 'balconySmall',
      windows: 'arch',
      decor: 'ornate',
    },
  },
  {
    id: 'S04',
    x: 1.6,
    y: -10,
    angle: -Math.PI / 2,
    options: { ...BASE, palette: 'brick', roof: 'mansard', windows: 'arch' },
  },
  {
    id: 'S05',
    x: 1.6,
    y: -21.6,
    angle: -Math.PI / 2,
    options: { ...BASE, palette: 'ivory', bay: 'balcony', doorColor: 'blue' },
  },
  {
    id: 'S06',
    x: 1.6,
    y: -33.2,
    angle: -Math.PI / 2,
    options: {
      ...BASE,
      palette: 'rose',
      floors: '2',
      roof: 'gable',
      decor: 'plain',
    },
  },
] satisfies {
  id: string;
  x: number;
  y: number;
  angle: number;
  options: TownOptions;
  sign?: string;
}[];
export const townStreetKey = (site: (typeof TOWN_STREET_SITES)[number]) =>
  townKey(site.options);
