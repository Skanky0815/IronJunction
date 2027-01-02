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
  { key: 'saxRm12', variant: 'sax15-rm12', name: 'Rm 47072', since: 1912 },
  { key: 'saxRm18', variant: 'sax15-rm18', name: 'Rm 56298', since: 1918 },
] as const;
export const saxonStyle = (key: string) =>
  saxonStyles.find((s) => s.key === key);

export const FLAT_WAGON_VARIANTS = {
  sax416: {
    model: 'Sachsen · O3 Nr. 416 ohne Bremse',
    length: 8.9,
    axleBase: 4.5,
  },
  'sax416-cab': {
    model: 'Sachsen · O3 Nr. 416 mit Bremserhaus',
    length: 9.65,
    axleBase: 4.5,
  },
  sax322: {
    model: 'Sachsen · G2 Nr. 322 ohne Bremse',
    length: 8.1,
    axleBase: 4,
  },
  'sax322-cab': {
    model: 'Sachsen · G2 Nr. 322 mit Bremserhaus',
    length: 8.85,
    axleBase: 4,
  },
  eloqr: { model: 'E.L. · Oqr 2406', length: 6.042, axleBase: 2.668 },
  'eloqr-cab': { model: 'E.L. · Oqr 2405', length: 6.212, axleBase: 2.668 },
  mffeg: { model: 'M.F.F.E. · Gm 5952', length: 9.3, axleBase: 4.5 },
  'mffeg-cab': { model: 'M.F.F.E. · Gm 5951', length: 10.1, axleBase: 4.5 },
  mffen: {
    model: 'M.F.F.E. · Wärmeschutzwagen 58211',
    length: 9.3,
    axleBase: 4.5,
  },
  'mffen-cab': {
    model: 'M.F.F.E. · Wärmeschutzwagen 57586',
    length: 10.1,
    axleBase: 4.5,
  },
  elgm: { model: 'E.L. · Gm 33106', length: 9.3, axleBase: 4.5 },
  'elgm-cab': { model: 'E.L. · Gm 33184', length: 9.6, axleBase: 4.5 },
  sax316gm98: { model: 'Sachsen · Gm 14483', length: 8.9, axleBase: 4.5 },
  sax316gm00: { model: 'Sachsen · Gm 18133', length: 8.9, axleBase: 4.5 },
  sax316gm: { model: 'Sachsen · Gm 18417', length: 8.9, axleBase: 4.5 },
  'sax316gm-cab': { model: 'Sachsen · Gm 70208', length: 9.65, axleBase: 4.5 },
  sax316: {
    model: 'Sachsen · G3 Nr. 316 ohne Bremse',
    length: 8.9,
    axleBase: 4.5,
  },
  'sax316-cab': {
    model: 'Sachsen · G3 Nr. 316 mit Bremserhaus',
    length: 9.65,
    axleBase: 4.5,
  },
  sax349: {
    model: 'Sachsen · Gedeckter Wagen Nr. 349 ohne Bremse',
    length: 7.3,
    axleBase: 3,
  },
  'sax349-cab': {
    model: 'Sachsen · Gedeckter Wagen Nr. 349 mit Bremsersitz',
    length: 8,
    axleBase: 3,
  },
  sax484: {
    model: 'Sachsen · Kokswagen Nr. 484 ohne Bremse',
    length: 7.3,
    axleBase: 3,
  },
  'sax484-cab': {
    model: 'Sachsen · Kokswagen Nr. 484 mit Bremsersitz',
    length: 8,
    axleBase: 3,
  },
  sax447: {
    model: 'Sachsen · O2 Nr. 447 ohne Bremse',
    length: 7.3,
    axleBase: 3,
  },
  'sax447-cab': {
    model: 'Sachsen · O2 Nr. 447 mit Bremsersitz',
    length: 8,
    axleBase: 3,
  },
  seg: {
    model: 'Baden · Kaiserstuhlbahn ohne Bremserhaus',
    length: 8.5,
    axleBase: 4.7,
  },
  'seg-cab': {
    model: 'Baden · Kaiserstuhlbahn mit Bremserhaus',
    length: 8.8,
    axleBase: 4.7,
  },
  bay309: { model: 'O · Bayern Blatt 309', length: 7.924, axleBase: 3.59 },
  'bay309-cab': {
    model: 'O · Bayern Blatt 309 mit Bremserhaus',
    length: 7.924,
    axleBase: 3.59,
  },
  bay258: {
    model: 'Gl Bay 82 · Regensburg 39 051',
    length: 11.224,
    axleBase: 5.5,
  },
  'bay258-cab': {
    model: 'Gl Bay 82 · Regensburg 39 001',
    length: 11.224,
    axleBase: 5.5,
  },
  bay301: { model: 'VO · Augsburg 48 701', length: 9.3, axleBase: 4.5 },
  'bay301-cab': { model: 'VO · Augsburg 48 713', length: 9.6, axleBase: 4.5 },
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
  'sax15-rm12': { model: 'Sachsen · Rm 47072', ...saxonDimensions },
  'sax15-rm18': { model: 'Sachsen · Rm 56298', ...saxonDimensions },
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
