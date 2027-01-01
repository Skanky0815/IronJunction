import { sandCapacity } from './locomotive-sand';
import { regionalKeys, t3Regions } from '../shared/t3-regional';
import { regionalT3Row } from './locomotive-row-t3';
import { vib } from './locomotive-row-vib';
import { wt5 } from './locomotive-row-wt5';
import {
  dii,
  bavarianPacific,
  gt44,
  bay55,
  g34h,
  p35n,
} from './locomotive-rows-bavaria';
import { p8Numbers } from '../shared/p8-geometry';
import { t18Numbers } from '../shared/t18-geometry';
import {
  regions,
  g12Numbers,
  g12Short,
  hasG12Chassis,
} from '../shared/g12-family';
import { g12Length } from '../shared/g12-geometry';
import { VIC } from '../shared/vic-geometry';
import { ITV } from '../shared/itv-geometry';
import { DXI } from '../shared/dxi-geometry';
import { PTL, ptlModels, altonaNumber } from '../shared/ptl-geometry';
import type { RegisteredCab } from '../shared/cab-profile';
import { locomotiveName, type Railway } from '../shared/railways';
import { finishedLocomotive } from './finished-vehicles';
import type { Vehicle } from '../shared/types';
import type { TrainCategory } from './train-categories';
import { R33 } from '../shared/r33-geometry';
import type { LocomotiveRow } from './locomotive-rows';
import { schnellzugRows } from './locomotive-rows-s';
import { personenzugRows, passengerRows, saxonRows } from './locomotive-rows-p';
import {
  mecklenburgG3,
  mecklenburgG81,
  alsaceGoods,
  saxon1917,
  gueterzugRows,
} from './locomotive-rows-g';
import { tenderRows, unionRows } from './locomotive-rows-t';
import { serviceClasses } from './locomotive-service';

export type LocomotiveClass = {
  cab?: RegisteredCab;
  administration: Railway;
  suppliers: readonly Railway[];
  key: string;
  model: string;
  short: string;
  name: string;
  number: string;
  tender: boolean;
  categories: TrainCategory[];
  length: number;
  weight: number;
  power: number;
  tractiveEffort: number | null;
  maxSpeed: number;
  fuel: number;
  water: number;
  sand: number;
  axles: string;
  since: number;
  afterPeriod: boolean;
  built: number | null;
  use: string;
  info: string;
  assumed: string[];
  source: string;
};
function assumptions(row: LocomotiveRow, estimated: boolean) {
  return [
    ...row.assumed,
    'Sandvorrat (Spielwert)',
    ...(estimated ? ['Anfahrzugkraft'] : []),
  ];
}

function designation(row: LocomotiveRow, administration: Railway) {
  return {
    key: row.key,
    administration,
    suppliers: [administration],
    model: locomotiveName(administration, row.short),
    ...(row.cab && { cab: row.cab }),
    short: row.short,
  };
}

function fromRow(row: LocomotiveRow, administration: Railway): LocomotiveClass {
  const service = serviceClasses[administration]?.[row.short];
  const estimated = row.tractiveEffort === null && service?.tractiveEffort;
  return {
    ...designation(row, administration),
    name:
      row.key === 'ptl'
        ? 'Tenderlok „Glaskasten“'
        : `${row.tender ? 'Schlepptenderlok' : 'Tenderlok'} ${row.short}`,
    number: `${row.short} · ${row.serial}`,
    tender: row.tender,
    categories: service?.categories ?? [],
    length: row.length,
    weight: row.weight,
    power: row.power,
    tractiveEffort: row.tractiveEffort ?? service?.tractiveEffort ?? null,
    maxSpeed: row.maxSpeed,
    fuel: row.coal * 1000,
    water: row.water * 1000,
    sand: sandCapacity(row.key),
    axles: row.axles,
    since: row.since,
    afterPeriod: row.afterPeriod,
    built: row.built,
    use: row.use,
    info: service?.info ?? row.info,
    assumed: assumptions(row, !!estimated),
    source: row.source,
  };
}

const prussianRows = [
  ...schnellzugRows,
  ...personenzugRows,
  ...gueterzugRows,
  ...tenderRows,
];
const vic: LocomotiveRow = {
  key: 'vic',
  short: 'VI c',
  serial: VIC.serial,
  tender: false,
  axles: "1'C1' h2t",
  since: 1914,
  afterPeriod: false,
  length: VIC.length,
  weight: 76.2,
  power: 580,
  maxSpeed: 90,
  tractiveEffort: null,
  coal: 4,
  water: 10,
  built: 135,
  use: 'Personenzüge und Nahgüterzüge',
  info: 'Badische Heißdampftenderlok der ersten Lieferung von 1914.',
  assumed: [],
  source: 'https://de.wikipedia.org/wiki/Badische_VI_c',
};
const itv: LocomotiveRow = {
  key: 'itv',
  short: 'I TV',
  serial: ITV.serial,
  tender: false,
  axles: "B'B' n4vt",
  since: 1910,
  afterPeriod: false,
  length: ITV.length,
  weight: 59,
  power: 400,
  maxSpeed: 50,
  tractiveEffort: null,
  coal: 2.2,
  water: 5,
  built: 19,
  use: 'Personen- und Güterzüge auf Nebenbahnen',
  info: 'Vierzylinder-Verbundlok der Bauart Meyer für die Windbergbahn.',
  assumed: [],
  source: 'https://de.wikipedia.org/wiki/Sächsische_I_TV',
};
const r33: LocomotiveRow = {
  key: 'r33',
  short: 'R 3/3',
  serial: '4701',
  tender: false,
  axles: 'C n2t',
  since: 1921,
  afterPeriod: true,
  length: R33.length,
  weight: 47.6,
  power: 315,
  maxSpeed: 45,
  tractiveEffort: null,
  coal: 1.5,
  water: 4.5,
  built: 90,
  use: 'Rangierdienst',
  info: 'Krauss lieferte die 4701 im April 1921 an die Gruppenverwaltung Bayern.',
  assumed: ['Vorräte'],
  source: 'https://www.dbmuseum.de/koblenz/fahrzeuge/89-8-4701',
};
const dxi: LocomotiveRow = {
  key: 'dxi',
  short: 'D XI',
  serial: '2021',
  tender: false,
  axles: "C1' n2t",
  since: 1898,
  afterPeriod: false,
  length: DXI.length,
  weight: 40.2,
  power: 235,
  maxSpeed: 45,
  tractiveEffort: null,
  coal: 1.5,
  water: 4.3,
  built: 131,
  use: 'Personenzüge auf Lokalbahnen',
  info: 'Maffei 1954, 1898 für Amberg–Schnaittenbach geliefert.',
  assumed: [],
  source:
    'https://www.bahnhof-lette.de/fileadmin/files/Monatsgeschichte_Mai_2021/Bay._Dok_skaliert.pdf#page=46',
};
const glaskasten: LocomotiveRow = {
  key: 'ptl',
  short: 'PtL 2/2',
  serial: '4529',
  tender: false,
  axles: 'B h2t',
  since: 1908,
  afterPeriod: false,
  length: PTL.length,
  weight: 22.7,
  power: 154,
  maxSpeed: 50,
  tractiveEffort: null,
  coal: 0.6,
  water: 2,
  built: 29,
  use: 'Leichte Personenzüge auf Lokalbahnen',
  info: 'Zweiachsige Tenderlok mit Blindwelle und rundum verglastem Führerhaus.',
  assumed: [],
  source: 'https://www.dampflokmuseum.de/das-museum/exponate/98-307',
};
function prussianGlaskasten(): LocomotiveClass {
  const base = fromRow(glaskasten, 'bayern');
  return {
    ...base,
    key: 'ptl-preussen',
    model: ptlModels.preussen,
    short: 'T 2',
    administration: 'preussen',
    suppliers: ['preussen'],
    number: altonaNumber,
    since: 1909,
    built: 3,
    info: 'Die preußische Ausführung des Glaskastens mit Blindwelle zieht leichte Personenzüge. Die kleinen Vorräte eignen sich für kurze Strecken.',
    assumed: [
      ...base.assumed,
      'Leistungs- und Vorratswerte nach der bayerischen PtL 2/2',
    ],
    source: 'https://de.wikipedia.org/wiki/Preu%C3%9Fische_T_2',
  };
}
function regionalG12(r: (typeof regions)[number]) {
  const base = gueterzugRows.find((row) => row.key === 'g12')!;
  const saxon = r === 'sachsen';
  return fromRow(
    {
      ...base,
      key: 'g12-' + r,
      short: g12Short(r),
      serial: g12Numbers[r].split(' · ')[1],
      since: r === 'baden' ? 1918 : 1919,
      built: null,
      length: g12Length(r),
      water: saxon ? 21 : 20,
      weight: base.weight + (saxon ? 1 : 0),
      assumed: [
        ...base.assumed,
        'Dienstmasse',
        ...(r === 'baden' ? [] : ['Länge über Puffer']),
      ],
    },
    r,
  );
}
export const locomotiveClasses: LocomotiveClass[] = [
  ...prussianRows.map((row) => fromRow(row, 'preussen')),
  fromRow(bay55, 'bayern'),
  fromRow(g34h, 'bayern'),
  fromRow(p35n, 'bayern'),
  fromRow(bavarianPacific, 'bayern'),
  fromRow(glaskasten, 'bayern'),
  prussianGlaskasten(),
  fromRow(
    {
      ...personenzugRows.find((row) => row.key === 'p8')!,
      key: 'p8-baden',
      serial: p8Numbers.baden.split(' · ')[1],
      since: 1922,
      afterPeriod: true,
      built: 40,
      source:
        'https://www.gartenbahn-boerrstadt.de/wp-content/uploads/2020/06/Preussische_P8.pdf#page=3',
    },
    'baden',
  ),
  fromRow(dii, 'bayern'),
  fromRow(r33, 'bayern'),
  fromRow(gt44, 'bayern'),
  fromRow(dxi, 'bayern'),
  ...saxonRows.map((row) => fromRow(row, 'sachsen')),
  fromRow(itv, 'sachsen'),
  fromRow(vib, 'baden'),
  fromRow(wt5, 'wuerttemberg'),
  fromRow(vic, 'baden'),
  {
    ...fromRow(saxon1917, 'sachsen'),
    short: 'XIII H',
    number: 'XIII H · ' + saxon1917.serial,
  },
  ...regions.map(regionalG12),
  fromRow(mecklenburgG3, 'mecklenburg'),
  fromRow(mecklenburgG81, 'mecklenburg'),
  ...alsaceGoods.map((row) => fromRow(row, 'elsass')),
  ...passengerRows.map(([row, id]) => fromRow(row, id)),
  ...unionRows.map(([row, id]) => fromRow(row, id)),
  fromRow(
    {
      ...tenderRows.find((r) => r.key === 't93')!,
      key: 't9w',
      short: 'T 9',
      serial: '1102',
      since: 1906,
      built: 10,
      weight: 59.61,
      maxSpeed: 60,
      assumed: ['Leistung', 'Vorräte'],
      source: 'https://de.wikipedia.org/wiki/Württembergische_T_9',
    },
    'wuerttemberg',
  ),
  fromRow(
    {
      ...tenderRows.find((row) => row.key === 't18')!,
      key: 't18-wuerttemberg',
      serial: t18Numbers.wuerttemberg.split(' · ')[1],
      since: 1919,
      built: 20,
      source:
        'https://www.dampflokomotivarchiv.de/index.php?action=portrait&id=115772&nav=1406157',
    },
    'wuerttemberg',
  ),
  ...regionalKeys.map((key) => {
    const c = fromRow(regionalT3Row(key), t3Regions[key].administration);
    c.number = t3Regions[key].number;
    c.categories = key === 't3or' ? ['Lz'] : ['Üb', 'Lz'];
    return c;
  }),
];
export function locomotiveClass(model: string) {
  return locomotiveClasses.find((c) => c.model === model) ?? null;
}

export function locomotiveShort(vehicle: Pick<Vehicle, 'model'>) {
  return locomotiveClass(vehicle.model)?.short ?? vehicle.model;
}

export function locomotiveAllowed(
  vehicle: Pick<Vehicle, 'kind' | 'model'> | undefined,
  category: TrainCategory,
) {
  const c =
    vehicle?.kind === 'locomotive' ? locomotiveClass(vehicle.model) : null;
  return !!c && finishedLocomotive(c) && c.categories.includes(category);
}

export function supplyCapacity(vehicle: Pick<Vehicle, 'model'>) {
  const c = locomotiveClass(vehicle.model);
  return { fuel: c?.fuel ?? 0, water: c?.water ?? 0, sand: c?.sand ?? 0 };
}
export function replenish(vehicle: Vehicle) {
  const c = locomotiveClass(vehicle.model);
  if (!c) return;
  const { fuel, water, sand } = c;
  Object.assign(vehicle, { fuel, water, sand });
  if (vehicle.slagKg) vehicle.slagKg = 0;
  if (vehicle.smokeboxKg) vehicle.smokeboxKg = 0;
}
export function classesFor(category: TrainCategory) {
  return locomotiveClasses.filter(
    (c) => finishedLocomotive(c) && c.categories.includes(category),
  );
}
export type LocomotiveGroup = 'S' | 'G' | 'P' | 'T';

export function locomotiveGroup(c: LocomotiveClass): LocomotiveGroup {
  if (!c.tender) return 'T';
  if (c.key === 'xviiih' || c.key === 'viiiv1') return 'S';
  if (hasG12Chassis(c.model)) return 'G';
  if (c.key === 'xiih2' || c.key === 'p42m') return 'P';
  return c.short.charAt(0) as LocomotiveGroup;
}
