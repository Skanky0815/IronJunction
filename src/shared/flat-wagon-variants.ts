export const bay310Styles = [
  {
    key: 'bay310',
    variant: 'bay310',
    name: '310 I · 1,10 m',
    number: '52 096',
    mark: 'O',
    weight: 6.1,
  },
  {
    key: 'bay310hoch',
    variant: 'bay310-high',
    name: '310 II · 1,35 m',
    number: '52 077',
    mark: 'Oc',
    weight: 6.9,
  },
] as const;
export const bay310Style = (key: string) =>
  bay310Styles.find((s) => s.key === key);
export const bay310Loads = {
  gravel: 'Schotter',
  coal: 'Kohle',
  timber: 'Rundholz',
  ore: 'Eisenerz',
  limestone: 'Kalkstein',
  beets: 'Zuckerrüben',
  pulp: 'Rübenschnitzel',
  clay: 'Ton',
  bricks: 'Ziegel',
  tiles: 'Dachpfannen',
} as const;
export type Bay310Load = keyof typeof bay310Loads;
export const bay310LoadKeys = Object.keys(bay310Loads) as Bay310Load[];
const saxonDimensions = { length: 12, axleBase: 6 };
export const saxonStyles = [
  { key: 'sax15', variant: 'sax15', name: 'Rotbraun' },
  { key: 'sax15grau', variant: 'sax15-grey', name: 'Grau' },
] as const;
export const saxonStyle = (key: string) =>
  saxonStyles.find((s) => s.key === key);

export const FLAT_WAGON_VARIANTS = {
  bay309: { model: 'O · Bayern Blatt 309', length: 7.924, axleBase: 3.59 },
  'bay309-cab': {
    model: 'O · Bayern Blatt 309 mit Bremserhaus',
    length: 7.924,
    axleBase: 3.59,
  },
  bay313: { model: 'O · Bayern Blatt 313 I', length: 8.224, axleBase: 3.59 },
  'bay313-cab': {
    model: 'O · Bayern Blatt 313 I mit Bremserhaus',
    length: 8.224,
    axleBase: 3.59,
  },
  bay351: { model: 'SmlRu · Bayern Blatt 351', length: 12.2, axleBase: 6.5 },
  bay349: { model: 'R · Bayern Blatt 349', length: 11.424, axleBase: 6 },
  bay356: {
    model: 'Sml · Bayern Blatt 356 mit Bremserhaus',
    length: 12.2,
    axleBase: 6.6,
  },
  bay358: { model: 'Sml · Bayern Blatt 358 I', length: 11.224, axleBase: 7 },
  bay310: { model: 'O · Bayern Blatt 310 I', length: 8.224, axleBase: 3.65 },
  'bay310-high': {
    model: 'Oc · Bayern Blatt 310 II',
    length: 8.224,
    axleBase: 3.65,
  },
  iid5: {
    model: 'Sml · Rungenwagen (II d 5)',
    length: 11.5,
    axleBase: 6,
  },
  'iid5-cab': {
    model: 'Sml · Rungenwagen (II d 5 mit Bremserhaus)',
    length: 12.2,
    axleBase: 6,
  },
  sax15: {
    model: 'Sächsischer Rungenwagen · 15 t · Rotbraun',
    ...saxonDimensions,
  },
  'sax15-grey': {
    model: 'Sächsischer Rungenwagen · 15 t · Grau',
    ...saxonDimensions,
  },
  a11: {
    model: 'Sml · Schienenwagen, zweiachsig',
    length: 14.4,
    axleBase: 8,
  },
};
export type FlatWagonVariant = keyof typeof FLAT_WAGON_VARIANTS;
