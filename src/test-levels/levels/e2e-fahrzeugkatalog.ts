import { levels as bayCoveredLevels } from './bay-covered';
import { levels as bayTankLevels } from './bay-tanks';
import { BAY55 } from '../../shared/bay55-geometry';
import { DII } from '../../shared/dii-geometry';
import { G34H } from '../../shared/g34h-geometry';
import { P35N } from '../../shared/p35n-geometry';
import { VIB } from '../../shared/vib-geometry';
import { WT5 } from '../../shared/wt5-geometry';
import { level as s3o } from './s3o';
import { level as s52o } from './s52o';
import { level as p41o } from './p41o';
import { XVIIIH } from '../../shared/xviiih-geometry';
import { level as s3 } from './s3';
import { level as s4 } from './s4';
import { level as s51 } from './s51';
import { level as tens } from './s10';
import { level as s102 } from './s102';
import { level as s6 } from './s6';
import { level as s2 } from './s2';
import { level as s7 } from './s7';
import { level as p6 } from './p6';
import { level as g1 } from './g1';
import { level as g2 } from './g2';
import { level as g41 } from './g41';
import { level as g42 } from './g42';
import { level as g43 } from './g43';
import { level as g54 } from './g54';
import { level as g51 } from './g51';
import { level as p10 } from './p10';
import { level as p7 } from './p7';
import { level as p1 } from './p1';
import { level as p2 } from './p2';
import { level as p31 } from './p31';
import { level as p32 } from './p32';
import { level as p41 } from './p41';
import { level as p42 } from './p42-vergleich';
import { level as viiiv1 } from './viiiv1';
import { level as xiih2 } from './xiih2';
import { level as s52 } from './s52';
import { level as t13 } from './t13-vergleich';
import { level as t131 } from './t131p';
import { combinedLevel, type LevelSection } from '../kit-combine';
import { buildWagonLevel, CURVE_CONSIST } from '../kit-wagon-layout';
import { WAGON_TYPES } from '../kit-wagon-types';
import { gt44Level } from './gt44';
import { a8Level } from './v';
import { workLevel } from './arbeitswagen';
import { otLevel } from './ot';
import { fischwagenLevel } from './fischwagen';
import { levels as nmLevels, nmLevel } from './e2e-nm';
import { beerLevel } from './bierwagen';
import { levels as topfLevels } from './topf';
import { levels as g10lLevels } from './g10l';
import { levels as s1Levels } from './s1';
import { level as g81Curve } from './g81-kurve';
import { level as t161 } from './t161-kurve';
import { level as t18 } from './t18-kurve';
import { level as s36 } from './s36-schnellzug';
import { level as bayExpress } from './bay-schnellzug';
import { level as coachCurve } from './personenzug-bogen';
import { level as pw4Curve } from './pw4-kurve';
import { postLevel } from './post';
import { parkedItv } from './itv';
import { level as vic } from './vic';
import { level as ptl, parkedBavarian } from './e2e-ptl';
import { level as ccShunter } from './rangierer-abteilwagen';
import { level as tenderShunter } from './e2e-rangierer-schlepptender';
import { level as couplings } from './e2e-kupplungen';
import type { TestLevel } from '../kit';

const ROW_WIDTH = 520;

function wagonCurves(keys: string[]): LevelSection[] {
  return keys.map((key) => ({
    key,
    build: () => buildWagonLevel(WAGON_TYPES.find((t) => t.key === key)!),
    consists: [CURVE_CONSIST],
  }));
}

function listed(levels: TestLevel[], ids: string[]): LevelSection[] {
  return ids.map((id) => ({
    key: id,
    build: levels.find((l) => l.id === id)!.build,
  }));
}

const goods = (): LevelSection[] => [
  { key: 'v', build: a8Level },
  { key: 'x', build: workLevel },
  { key: 'ot', build: otLevel },
  { key: 'nm', build: nmLevel },
  { key: 'fisch', build: fischwagenLevel },
  { key: 'bier', build: beerLevel },
  ...listed(bayCoveredLevels(), ['baymilch']),
  ...listed(bayTankLevels(), ['bayp']),
  ...listed(topfLevels(), ['topf']),
  ...listed(nmLevels(), ['esslingen']),
  ...wagonCurves(['g', 'gml']),
];

const freight = (): LevelSection[] => [
  ...wagonCurves(['iic13', 'a6-a7', 'kessel', 'pfw', 'omk']),
  ...wagonCurves(['ommk', 'smlru', 'flachwagen', 'ssml', 'hrmz']),
];

const coaches = (): LevelSection[] => [
  { key: 'personenzug', build: coachCurve.build },
  { key: 'pw4', build: pw4Curve.build },
  { key: 'bay', build: bayExpress.build },
  { key: 'post', build: postLevel },
  { key: 'ptl', build: ptl.build },
  { key: 'cc', build: ccShunter.build },
  { key: 'kupplungen', build: couplings.build },
  ...wagonCurves(['d-zug', 'regional-drei', 'sax-schnellzug', 'pwpost']),
];

const locomotives = (): LevelSection[] => [
  ...listed(g10lLevels(), [
    'g12-kurve',
    'g12-kurve-rueckwaerts',
    'g10l-kurve',
    'g10l-kurve-rueckwaerts',
  ]),
  { key: 'g1', build: g1.build },
  { key: 'g2', build: g2.build },
  { key: 'g41', build: g41.build },
  { key: 'g42', build: g42.build },
  { key: 'g43', build: g43.build },
  { key: 'g54', build: g54.build },
  { key: 'g51', build: g51.build },
  { key: 'g81', build: g81Curve.build },
  { key: 'bay55', build: () => parkedBavarian(BAY55.model, 'bay55-5801') },
  { key: 'g34h', build: () => parkedBavarian(G34H.model, 'g34h-7055') },
];

const tankLocos = (): LevelSection[] => [
  { key: 'itv', build: () => parkedItv(1) },
  { key: 'itv-rueckwaerts', build: () => parkedItv(-1) },
  { key: 't161', build: t161.build },
  { key: 't18', build: t18.build },
  { key: 'vic', build: vic.build },
  { key: 'gt44', build: gt44Level.build },
  { key: 'dii', build: () => parkedBavarian(DII.model, DII.id) },
  { key: 'vib', build: () => parkedBavarian(VIB.model, 'vib-279') },
  { key: 'wt5', build: () => parkedBavarian(WT5.model, 'wt5-1205') },
];

const expressLocos = (): LevelSection[] => [
  ...listed(s1Levels(), ['s1-kurve', 's1-kurve-rueckwaerts']),
  { key: 'xviiih', build: () => parkedBavarian(XVIIIH.model, 'xviiih-201') },
  { key: 's36', build: s36.build },
  { key: 'p35n', build: () => parkedBavarian(P35N.model, 'p35n-3801') },
  { key: 'schlepptender', build: tenderShunter.build },
];

const catalogLevel = (
  id: string,
  kind: string,
  sections: () => LevelSection[],
): TestLevel => ({
  id: `e2e-fahrzeuge-${id}`,
  title: { name: 'Fahrzeugkatalog', kind },
  build: () => combinedLevel(sections(), ROW_WIDTH),
});

export const levels = (): TestLevel[] => [
  catalogLevel('gueterwagen-a', 'Sonder- und gedeckte Güterwagen', goods),
  catalogLevel('gueterwagen-b', 'Offene, Flach- und Kesselwagen', freight),
  catalogLevel('reisezug', 'Reisezugwagen im Bogen', coaches),
  catalogLevel('personenzugloks', 'Personenzugloks', () =>
    [p1, p2, p31, p32, p41, p41o, p42, p6, p7, p10, xiih2, viiiv1].map(
      ({ id, build }) => ({
        key: id,
        build,
      }),
    ),
  ),
  catalogLevel('s-und-t13', 'S 3 bis S 10.2 und T 13', () =>
    [s2, s3, s3o, s4, s51, s52, s52o, s6, s7, tens, s102, t13, t131].map(
      ({ id, build }) => ({
        key: id,
        build,
      }),
    ),
  ),
  catalogLevel('loks', 'Güterzugloks im Bogen', locomotives),
  catalogLevel('loks-tender', 'Tenderloks im Bogen', tankLocos),
  catalogLevel(
    'loks-schnellzug',
    'Schnellzugloks und Schlepptender',
    expressLocos,
  ),
];
