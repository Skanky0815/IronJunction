import type { LabAsset } from './asset-lab-state';
import type { PreviewSpec } from './asset-lab-preview-model';
import {
  P31,
  G1,
  G2,
  G41,
  G42,
  G43,
  G51,
  G54,
  P1,
  P2,
  P32,
} from '../shared/s1-geometry';
import { expressGeometry } from '../shared/s3-geometry';
import type { G3Variant } from '../rendering/g3-model';
export const VARIANTS: Record<G3Variant, string> = {
  model: 'Kartenansicht',
  side: 'Seitenansicht',
  front: 'Frontansicht',
  rear: 'Rückansicht',
  engine: 'Lok einzeln',
  tender: 'Tender 3 T 16,5',
  chassis: 'Fahrwerk',
};
export const expressTitles: Record<string, string> = {
  s102: 'S 10.2 · Münster 1201 · 2′C h3 + 2′2′ T 31,5',
  s10: 'S 10 · 1008 · 2′C h4 + 2′2′ T 31,5',
  s101b: 'E.L. S 10.1 · 1105 · von Borries · 2′2′ T 31,5 (Annahme)',
  s101el: 'E.L. S 10.1 · 1101 · de Glehn · 2′2′ T 31,5 (Annahme)',
  s101: 'S 10.1 · 1108 · 2′C h4v + 2′2′ T 31,5',
  s6: 'S 6 · Cöln 624 · 2′B h2 + 2′2′ T 21,5',
  p42m: 'Mecklenburg · VII 204',
  p42o: 'Oldenburg · P 4.2 175 · 2′2′ T 20',
  p42: 'P 4.2 · Hannover 1903 · 2′B n2v + 2′2′ T 16',
  p31m: 'M.F.F.E. P 3.1 · 101 · 1B n2 + 3 T 12',
  p2m: 'M.F.F.E. P 2 · 60 · Borsig · 1B n2 + 3 T 10,5 (Annahme)',
  g1: 'G 1 · Ostbahn · B n2 + 2 T 8',
  g2: 'G 2 · Scherenlok · B1 n2 + 3 T 10,5',
  g41: 'G 4.1 · 12 bar · C n2 + 3 T 12',
  g42: 'G 4.2 · Verbund · C n2v + 3 T 10,5',
  g43: 'G 4.3 · Union · C n2v + 3 T 10,5',
  g51: 'G 5.1 · Adamsachse · 1′C n2 + 3 T 12',
  g54: 'G 5.4 · Verbund · Krauss-Helmholtz · 1′C n2v + 3 T 12',
  p1: 'P 1 · Ruhr-Sieg-Typ · 1′B n2 + 3 T 10,5',
  p2: 'P 2 · 1501 · 1B n2 + 3 T 10,5',
  p32: 'P 3.2 · Hannover 1731 · 1B n2v + 3 T 10,5',
  p31: 'P 3.1 · 1601 · 1B n2 + 3 T 12',
  viiiv1: 'VIII V1 · 146 · 2′B n2v + sä 3 T15',
  s2: 'S 2 · 357 · 2′B n2 + pr 3 T 15',
  s7: 'S 7 · 703 · 2′B1′ n4v + pr 2′2′ T 21,5',
  p7: 'P 7 · 2303 · 2′C n4v + pr 2′2′ T 16',
  p10: 'P 10 · K.P.E.V. (fiktiv) · 2109 · 1′D1′ h3 + pr 2′2′ T 31,5',
  p6: 'P 6 · 2124 · 1′C h2 + pr 2′2′ T16',
  xiih2: 'XII H2 · 651 · 2′C h2 + sä 2′2′ T16',
  p41: 'P 4.1 · Cassel 1827 · 2′B n2 + 3 T 15',
  p41o: 'P 4.1 · Oldenburg 107 · 2′B n2 + 3 T 12',
  s52o: 'S 5.2 · Oldenburg 210 · 2′B n2v + 2′2′ T 20',
  s4el: 'E.L. S 4 · 401 · Heißdampf-Einzelstück · 2′B h2 + 3 T 15 (Annahme)',
  s3el: 'E.L. S 3 · 201 · 2′B n2v + 3 T 15 (Annahme)',
  s3o: 'S 3 · Oldenburg 151 · 2′B n2v + 2′2′ T 20',
  s52: 'S 5.2 · Halle 502 · 2′B n2v + 2′2′ T 16',
  s5el: 'E.L. S 5 · 501 · A 18 · de Glehn · 2′B n4v + 2′2′ T 18',
  s51: 'S 5.1 · Hannover 505 · von Borries · 2′B n4v',
  s4: 'S 4 · Erfurt 52 · Serienausführung · 2′B h2',
  s3: 'S 3 · Frankfurt 233 · 2′B n2v + 3 T 15 · Fotomaß ca. 16,3 m',
  s1: 'S 1 · Normalbauart · 14,892 m · 1B n2 + 3 T 12',
};
export function trackHalfLength(variant: G3Variant) {
  if (variant === 'front' || variant === 'rear') return 2;
  return variant === 'tender' ? 3.6 : variant === 'engine' ? 6.6 : 10;
}

export function expressRadius(key: string | undefined, fallback: number) {
  if (key === 'p31') return P31.radius;
  if (key === 'g1') return G1.radius;
  if (key === 'g2') return G2.radius;
  if (key === 'g41') return G41.radius;
  if (key === 'g42') return G42.radius;
  if (key === 'g43') return G43.radius;
  if (key === 'g51') return G51.radius;
  if (key === 'g54') return G54.radius;
  if (key === 'p1') return P1.radius;
  if (key === 'p2') return P2.radius;
  if (key === 'p32') return P32.radius;
  return key && Object.hasOwn(expressGeometry, key)
    ? expressGeometry[key as keyof typeof expressGeometry].radius
    : fallback;
}

export const expressStates = (): PreviewSpec['states'] => [
  { value: 'halt', label: 'Stillstand' },
  { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
  { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
  { value: 'half', label: 'Sanddeckel öffnen' },
  { value: 'straight', label: 'Sanddeckel schließen' },
  { value: 'doorOpen', label: 'Wasserdeckel öffnen' },
  { value: 'doorClosed', label: 'Wasserdeckel schließen' },
];

export function describeExpress(name: string) {
  if (name === 's10-vergleich') {
    document.querySelector('.toolbar > span')!.textContent =
      'S 10 und S 10.1 · Seitenvergleich';
    document.querySelector('footer')!.textContent =
      'A02 · S 10 oben     B02 · S 10.1 unten';
    return;
  }

  document.querySelector('.toolbar > span')!.textContent = expressTitles[name];
  document.querySelector('footer')!.textContent =
    'A01/B01 · Karte   A02/B02 · Seiten   E01 · Lok   T01 · Tender   F01/R01 · Front und Heck   P01 · Fahrwerk   S01 · Stellwerk';
  return;
}

export function defaultViews(prefix: string) {
  const asset = (
    id: string,
    variant: G3Variant,
    x: number,
    y: number,
    angle = 0,
  ): LabAsset => ({
    id,
    kind: prefix + '-model:' + variant,
    x,
    y,
    angle,
  });
  return [
    asset('A01', 'model', -12, -11, Math.PI / 9),
    asset('A02', 'side', 12, -11),
    asset('B01', 'model', -12, 0, (Math.PI * 10) / 9),
    asset('B02', 'side', 12, 0, Math.PI),
    asset('E01', 'engine', -15, 11),
    asset('T01', 'tender', -2, 11, Math.PI / 6),
    asset('F01', 'front', 7, 11, Math.PI / 2),
    asset('R01', 'rear', 12, 11, -Math.PI / 2),
    asset('P01', 'chassis', 0, 17),
    { id: 'S01', kind: 'interlocking', x: 19, y: 11, angle: 0 },
  ];
}
