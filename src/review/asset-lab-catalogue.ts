import { elCatalogue } from './el-freight';
import { regionalCatalogue } from './t3-regional';
import { p35nCatalogue } from './asset-lab-tender-catalogue';
import { gt44Catalogue } from './asset-lab-gt44';
import { altonaCatalogue } from './asset-lab-glaskasten';
import { localCatalogue } from './asset-lab-local';
import { ptlCatalogue } from './asset-lab-ptl';
import { s36Catalogue } from './asset-lab-s36';
import { t18Catalogue } from './asset-lab-t18-catalogue';
import { wt5Catalogue } from './asset-lab-t18';
import { beerCatalogue } from './asset-lab-beer-setup';
import { objectKeys } from '../levels/objects';
import { nmCatalogue } from './asset-lab-nm';
import { goodsCatalogue } from './asset-lab-goods';
import { townCatalogue, townDefinition } from './asset-lab-town';
import { gmlCatalogue } from './asset-lab-gml';
import { iic13Catalogue } from './asset-lab-iic13';
import { a8Catalogue } from './asset-lab-a8-setup';
import { otCatalogue } from './asset-lab-ot-setup';
import { fischwagenCatalogue } from './asset-lab-fischwagen-setup';
import { pfwCatalogue } from './asset-lab-pfw';
import { ssmlCatalogue } from './asset-lab-ssml';
import { flatWagonsCatalogue } from './asset-lab-flat-wagons';
import { crossingCatalogue } from './asset-lab-crossing';
import { bay339Catalogue, hrmzCatalogue } from './asset-lab-hrmz';
import { pw4Catalogue } from './asset-lab-pw4';
import { ommkCatalogue } from './asset-lab-ommk';
import { p8Catalogue } from './asset-lab-p8';
import { s9Catalogue } from './asset-lab-s9';
import { t161Catalogue } from './asset-lab-t161';
import { g3Catalogue } from './asset-lab-g3';
import { g10lCatalogue } from './asset-lab-g10l';
import { workerHouseCatalogue } from './asset-lab-worker-houses';
import { expressCatalogue } from './asset-lab-express';
import { pwPostCatalogue } from './asset-lab-pwpost';
import { ccCatalogue } from './asset-lab-cc';
import { pwCatalogue } from './asset-lab-pw';
import { personnelCatalogue } from './asset-lab-personnel';
import { smlCatalogue } from './asset-lab-sml';
import { g81Catalogue } from './asset-lab-g81';
import { berlinCatalogue, t11Catalogue } from './asset-lab-t11';
import { t3Catalogue } from './asset-lab-t3';
import { pw3Catalogue } from './asset-lab-pw3';
import { compartmentCoachCatalogue } from './asset-lab-compartment-coach';
import { omkCatalogue } from './asset-lab-omk';
import { g10Catalogue } from './asset-lab-g10';
import { STATION_VARIANTS } from '../rendering/station-model';
import { quarryCatalogue } from './asset-lab-quarry';
import { sawmillCatalogue } from './asset-lab-sawmill';
import { signalBoxCatalogue } from './asset-lab-signal-box';
import { structureCatalogue } from './asset-lab-structures';
import { depotCatalogue } from './asset-lab-depot';
import { junctionCatalogue } from './asset-lab-junctions';
import { blockPostCatalogue } from './asset-lab-block-post';
import { platformCatalogue } from './asset-lab-platform';
import { groundCatalogue } from './asset-lab-ground';
import { vehicleCatalogue } from './asset-lab-vehicle-catalogue';
import { objectCatalogue } from './asset-lab-object-catalogue';
import { createWorld } from '../simulation/world';
import { serviceLocomotive, serviceLines } from '../simulation/train-services';
import { BUNKER_OFFSET } from '../levels/westhafen/layout';
import type { Point, Vehicle } from '../shared/types';
import type { LabObjectType } from './asset-lab-object-type';
export type Definition = {
  label: string;
  prefix: string;
  category: 'vehicle' | 'crane' | 'scenery' | 'track' | 'nature';
  object?: {
    type: LabObjectType;
    variant: string;
  };
  bunkerOffset?: Point;
  vehicle?: () => Vehicle;
};
const base = createWorld().vehicles;
export const LAB_CATALOGUE: Record<string, Definition> = {
  ...goodsCatalogue(),
  ...townCatalogue(),
  ...crossingCatalogue(),
  ...expressCatalogue(),
  ...workerHouseCatalogue(),
  ...pwPostCatalogue(),
  ...ccCatalogue(),
  ...pwCatalogue(),
  ...personnelCatalogue(),
  ...smlCatalogue(),
  ...g81Catalogue('g71'),
  ...g81Catalogue('g72'),
  ...g81Catalogue('g73'),
  ...g81Catalogue('g82'),
  ...g81Catalogue('g83'),
  ...g81Catalogue('g9'),
  ...g81Catalogue(true),
  ...g81Catalogue(),
  ...p8Catalogue(),
  ...p8Catalogue('baden'),
  ...p8Catalogue('mecklenburg'),
  ...p8Catalogue('oldenburg'),
  ...s9Catalogue(),
  ...s36Catalogue(),
  ...p35nCatalogue('xviiih'),
  ...p35nCatalogue('bay55'),
  ...p35nCatalogue('g34h'),
  ...p35nCatalogue(),
  ...localCatalogue(),
  ...gt44Catalogue(),
  ...ptlCatalogue('itv'),
  ...ptlCatalogue('dii'),
  ...ptlCatalogue('r33'),
  ...ptlCatalogue(true),
  ...ptlCatalogue(),
  ...altonaCatalogue(),
  ...t18Catalogue(),
  ...t18Catalogue('elsass'),
  ...wt5Catalogue('vib'),
  ...wt5Catalogue(),
  ...t18Catalogue('baden'),
  ...t18Catalogue('wuerttemberg'),
  ...t161Catalogue(),
  ...g3Catalogue(),
  ...elCatalogue(g3Catalogue(), 'g3', 'mecklenburg'),
  ...elCatalogue(g3Catalogue(), 'g3'),
  ...elCatalogue(g81Catalogue(), 'g81'),
  ...elCatalogue(g81Catalogue(), 'g81', 'mecklenburg'),
  ...g10lCatalogue('p31'),
  ...g10lCatalogue('g1'),
  ...g10lCatalogue('g2'),
  ...g10lCatalogue('g41'),
  ...g10lCatalogue('g42'),
  ...g10lCatalogue('g43'),
  ...g10lCatalogue('g51'),
  ...g10lCatalogue('g54'),
  ...g10lCatalogue('p1'),
  ...g10lCatalogue('p2'),
  ...g10lCatalogue('p2m'),
  ...g10lCatalogue('p31m'),
  ...g10lCatalogue('p32'),
  ...g10lCatalogue('s1'),
  ...g10lCatalogue('s3'),
  ...g10lCatalogue('s3el'),
  ...g10lCatalogue('s4el'),
  ...g10lCatalogue('s4'),
  ...g10lCatalogue('s6'),
  ...g10lCatalogue('s102'),
  ...g10lCatalogue('s10'),
  ...g10lCatalogue('s101b'),
  ...g10lCatalogue('s101el'),
  ...g10lCatalogue('s101'),
  ...g10lCatalogue('p42'),
  ...g10lCatalogue('p42', undefined, undefined, 'p42m'),
  ...g10lCatalogue('p42', undefined, undefined, 'p42o'),
  ...g10lCatalogue('viiiv1'),
  ...g10lCatalogue('s2'),
  ...g10lCatalogue('s7'),
  ...g10lCatalogue('p7'),
  ...g10lCatalogue('p10'),
  ...g10lCatalogue('p6'),
  ...g10lCatalogue('xiih2'),
  ...g10lCatalogue('p41'),
  ...g10lCatalogue('p41o'),
  ...g10lCatalogue('s52o'),
  ...g10lCatalogue('s3o'),
  ...g10lCatalogue('s52'),
  ...g10lCatalogue('s5el'),
  ...g10lCatalogue('s51'),
  ...g10lCatalogue('g12', undefined, 'g121'),
  ...g10lCatalogue('g12', undefined, 'g121-sachsen'),
  ...g10lCatalogue('g12', undefined, 'g121-elsass'),
  ...g10lCatalogue('g12', 'elsass'),
  ...g10lCatalogue('g12'),
  ...g10lCatalogue('g12', 'baden'),
  ...g10lCatalogue('g12', 'wuerttemberg'),
  ...g10lCatalogue('g12', 'sachsen'),
  ...g10lCatalogue('g10-elsass'),
  ...g10lCatalogue(),
  ...t11Catalogue(),
  ...t11Catalogue('t12'),
  ...berlinCatalogue(),
  ...t11Catalogue('t93'),
  ...t11Catalogue('t13'),
  ...t11Catalogue('t131'),
  ...t11Catalogue('t131p'),
  ...t11Catalogue('t13o'),
  ...t11Catalogue('t13el'),
  ...t11Catalogue('t9w'),
  ...t3Catalogue(),
  ...regionalCatalogue(),
  ...pw3Catalogue(),
  ...compartmentCoachCatalogue(),
  ...omkCatalogue(),
  ...pw4Catalogue(),
  ...hrmzCatalogue(),
  ...bay339Catalogue(),
  ...flatWagonsCatalogue(),
  ...ssmlCatalogue(),
  ...gmlCatalogue(),
  ...iic13Catalogue(),
  ...pfwCatalogue(),
  ...nmCatalogue(),
  ...a8Catalogue(),
  ...otCatalogue(),
  ...beerCatalogue(),
  ...fischwagenCatalogue(),
  ...ommkCatalogue(),
  ...g10Catalogue(),
  ...quarryCatalogue(),
  ...sawmillCatalogue(),
  ...signalBoxCatalogue(),
  ...depotCatalogue(),
  ...structureCatalogue(),
  ...junctionCatalogue(),
  ...blockPostCatalogue(),
  ...vehicleCatalogue(base['lok-01']),
  ...objectCatalogue(),
  ...platformCatalogue(),
  ...Object.fromEntries(
    ['red', 'pink', 'mixed'].map((variant) => [
      `flowers:${variant}`,
      {
        label: `Blumenkasten · ${{ red: 'Rot', pink: 'Rosa', mixed: 'Gemischt' }[variant]}`,
        prefix: 'BL',
        category: 'scenery' as const,
        object: { type: 'flowers' as const, variant },
      },
    ]),
  ),
  ...Object.fromEntries(
    Object.keys(STATION_VARIANTS).map((variant) => [
      objectKeys.station(variant),
      {
        label: `Empfangsgebäude · ${{ porch: 'Modul · Holzvorbau', small: 'Klein', medium: 'Mittel', large: 'Groß', hall: 'Modul · Hauptbau zweigeschossig', tower: 'Modul · Hauptbau dreigeschossig', wing: 'Modul · Seitenflügel', annex: 'Modul · Anbau' }[variant as keyof typeof STATION_VARIANTS]}`,
        prefix: 'EG',
        category: 'scenery' as const,
        object: { type: 'station' as const, variant },
      },
    ]),
  ),
  ...groundCatalogue(),
  'board:matrix': {
    label: 'Tafeln · Entwurf · Abnahmematrix',
    prefix: 'P',
    category: 'track',
    object: { type: 'board', variant: 'matrix' },
  },
  'board:stop': {
    label: 'Tafeln · Entwurf · H-Halttafel',
    prefix: 'H',
    category: 'track',
    object: { type: 'board', variant: 'stop' },
  },
  'board:shuntLimit': {
    label: 'Tafeln · Entwurf · Rangierhalttafel',
    prefix: 'R',
    category: 'track',
    object: { type: 'board', variant: 'shuntLimit' },
  },
  'board:halt': {
    label: 'Tafeln · Entwurf · Haltscheibe Sh 2',
    prefix: 'SH',
    category: 'track',
    object: { type: 'board', variant: 'halt' },
  },
  platformCrane: {
    label: 'Wasserkran · Westhafen P3/P4',
    prefix: 'K',
    category: 'crane',
  },
  crane: { label: 'Wasserkran', prefix: 'K', category: 'crane' },
  coal: {
    label: 'Bekohlung · Kohlenbansen mit Handdrehkran',
    bunkerOffset: { x: 0, y: 0 },
    prefix: 'B',
    category: 'crane',
  },
  'coal-westhafen': {
    label: 'Bekohlung · Westhafen · versetzter Kohlenbansen',
    bunkerOffset: BUNKER_OFFSET,
    prefix: 'B',
    category: 'crane',
  },
  'coal-track': {
    label: 'Gleis · Nachfüllgleis Bekohlung · Prüfstück',
    prefix: 'A',
    category: 'track',
    object: { type: 'track', variant: 'straight' },
  },
  'coal-wagon': {
    label: 'O-Wagen · Kohle-Nachschub',
    prefix: 'O',
    category: 'vehicle',
    vehicle: () => ({ ...base['wagen-01'], cargo: 'Kohle', load: 10 }),
  },
  t3: {
    label: 'T3',
    prefix: 'T',
    category: 'vehicle',
    vehicle: () => base['lok-01'],
    object: { type: 't3', variant: 'model' },
  },
  t11: {
    object: { type: 't11', variant: 'model' },
    label: 'T11',
    prefix: 'T11-',
    category: 'vehicle',
    vehicle: () => serviceLocomotive(base, serviceLines.passenger),
  },
  g8: {
    object: { type: 'g81', variant: 'model' },
    label: 'G8.1',
    prefix: 'G81-',
    category: 'vehicle',
    vehicle: () => serviceLocomotive(base, serviceLines.freight),
  },
  g10: {
    object: { type: 'g10', variant: 'closed' },
    label: 'G-Wagen',
    prefix: 'G',
    category: 'vehicle',
    vehicle: () => base['wagen-04'],
  },
  open: {
    object: { type: 'omk', variant: 'platform' },
    label: 'O-Wagen',
    prefix: 'O',
    category: 'vehicle',
    vehicle: () => base['wagen-01'],
  },
  interlocking: {
    label: 'Stellwerk',
    prefix: 'S',
    category: 'scenery',
    object: { type: 'signalBox', variant: 'standard' },
  },
  [objectKeys.sawmill]: {
    label: 'Sägewerk',
    prefix: 'W',
    category: 'scenery',
    object: { type: 'sawmill', variant: 'complete' },
  },
  [objectKeys.quarry]: {
    label: 'Schotterwerk',
    prefix: 'Q',
    category: 'scenery',
    object: { type: 'quarry', variant: 'complete' },
  },
};
export type AssetKind = keyof typeof LAB_CATALOGUE;
export function definition(kind: AssetKind): Definition {
  const entry = LAB_CATALOGUE[kind] ?? townDefinition(kind);
  if (!entry) throw Error('Unbekanntes Lab-Objekt: ' + kind);
  return (LAB_CATALOGUE[kind] ??= entry);
}
export const isWaterCrane = (kind: AssetKind) =>
  kind === 'crane' || kind === 'platformCrane';
export const isRailVehicle = (kind: AssetKind) =>
  definition(kind).category === 'vehicle';
export const hasLabVehicle = (kind: AssetKind) =>
  isRailVehicle(kind) && !!definition(kind).vehicle;
export function labVehicle(kind: AssetKind) {
  const factory = definition(kind).vehicle;
  if (!factory) throw Error('Dieses Objekt ist kein Fahrzeug.');
  return factory();
}
