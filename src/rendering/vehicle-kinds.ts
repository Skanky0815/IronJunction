import { topfSpec } from '../shared/topf';
import { isG10 } from '../shared/vehicle-parts';
import { isT161 } from '../shared/t161-geometry';
import { DII } from '../shared/dii-geometry';
import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { G34H } from '../shared/g34h-geometry';
import { P35N } from '../shared/p35n-geometry';
import { GT44 } from '../shared/gt44-geometry';
import { isP42 } from '../shared/p42-family';
import { isPtl } from '../shared/ptl-geometry';
import { isT18 } from '../shared/t18-geometry';
import { hasG12Chassis } from '../shared/g12-family';
import { VIB } from '../shared/vib-geometry';
import { WT5 } from '../shared/wt5-geometry';
import { VIC } from '../shared/vic-geometry';
import { ITV } from '../shared/itv-geometry';
import { gwl, bayPost, localKey } from '../shared/bay-local-spec';
import { isBeerWagon } from './beer-wagon-vehicle';
import { isShortWagon } from './short-wagon';
import { isNm } from './nm-vehicle';
import { isKessel } from './kessel-model';
import { isGmlVehicle } from './gml-vehicle';
import { isIic13Vehicle } from './iic13-vehicle';
import { isA8 } from './a8-model';
import { isOt } from './ot-model';
import { isFischwagen } from './fischwagen-vehicle';
import { isPfwVehicle } from './pfw-vehicle';
import { isSsmlVehicle } from './ssml-vehicle';
import { isFlatWagonVehicle } from './flat-wagon-vehicle';
import { isHrmzVehicle } from './hrmz-vehicle';
import { isPw4Vehicle } from './pw4-vehicle';
import { isOmmkVehicle } from './ommk-vehicle';
import type { Vehicle } from '../shared/types';
import { isExpressVehicle } from './express-coach-vehicle';
import { isCcVehicle } from './cc-vehicle';
import { isSmlVehicle } from './sml-vehicle';
import { isG10Vehicle } from './g10-vehicle-layout';
import { isOmkVehicle } from './omk-vehicle-layout';
import { isPwPostVehicle, isPostVehicle } from './pwpost-vehicle';
import { isPwVehicle } from './pw-vehicle';
import { isPw3Vehicle } from './pw3-vehicle';
import { isCompartmentCoach } from './compartment-coach-vehicle';
import { isT11Vehicle } from './t11-vehicle';
import { isT3Vehicle } from './t3-vehicle';
import { isP8Vehicle } from './p8-vehicle';
import { isS9Vehicle } from './s9-vehicle';
import { isG3Vehicle } from './g3-vehicle';
import { isG81Vehicle } from './g81-vehicle';

type Kind = Pick<Vehicle, 'model' | 'kind'>;

export const VEHICLE_KINDS = [
  ['dii', (v: Kind) => v.kind === 'locomotive' && v.model === DII.model],
  ['gt44', (v: Kind) => v.kind === 'locomotive' && v.model === GT44.model],
  ['itv', (v: Kind) => v.kind === 'locomotive' && v.model === ITV.model],
  [
    'r33',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Bayerische R 3/3',
  ],
  [
    'dxi',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Bayerische D XI',
  ],
  ['ptl', (v: Kind) => v.kind === 'locomotive' && isPtl(v.model)],
  ['vib', (v: Kind) => v.kind === 'locomotive' && v.model === VIB.model],
  ['wt5', (v: Kind) => v.kind === 'locomotive' && v.model === WT5.model],
  ['vic', (v: Kind) => v.kind === 'locomotive' && v.model === VIC.model],
  ['t18', (v: Kind) => v.kind === 'locomotive' && isT18(v.model)],
  ['t161', (v: Kind) => v.kind === 'locomotive' && isT161(v.model)],
  ['t11', isT11Vehicle],
  ['t3', isT3Vehicle],
  ['g81', isG81Vehicle],
  ['p8', isP8Vehicle],
  [
    's36',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Bayerische S 3/6',
  ],
  ['xviiih', (v: Kind) => v.kind === 'locomotive' && v.model === XVIIIH.model],
  ['bay55', (v: Kind) => v.kind === 'locomotive' && v.model === BAY55.model],
  ['g34h', (v: Kind) => v.kind === 'locomotive' && v.model === G34H.model],
  ['p35n', (v: Kind) => v.kind === 'locomotive' && v.model === P35N.model],
  ['s9', isS9Vehicle],
  ['g1', (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische G 1'],
  ['g2', (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische G 2'],
  [
    'g41',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische G 4.1',
  ],
  [
    'g42',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische G 4.2',
  ],
  [
    'g43',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische G 4.3',
  ],
  [
    'g51',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische G 5.1',
  ],
  [
    'g54',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische G 5.4',
  ],
  ['p1', (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische P 1'],
  [
    'p2',
    (v: Kind) =>
      v.kind === 'locomotive' &&
      (v.model === 'Preußische P 2' || v.model === 'Mecklenburgische P 2'),
  ],
  [
    'p32',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische P 3.2',
  ],
  [
    'p31',
    (v: Kind) =>
      v.kind === 'locomotive' &&
      (v.model === 'Preußische P 3.1' || v.model === 'Mecklenburgische P 3.1'),
  ],
  ['s1', (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische S 1'],
  [
    's3',
    (v: Kind) =>
      v.kind === 'locomotive' &&
      (v.model === 'Preußische S 3' ||
        v.model === 'Elsaß-Lothringische S 3' ||
        v.model === 'Elsaß-Lothringische S 4'),
  ],
  ['s4', (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische S 4'],
  [
    's51',
    (v: Kind) =>
      v.kind === 'locomotive' &&
      (v.model === 'Preußische S 5.1' || v.model === 'Elsaß-Lothringische S 5'),
  ],
  ['p42', (v: Kind) => v.kind === 'locomotive' && isP42(v.model)],
  [
    'viiiv1',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Sächsische VIII V1',
  ],
  [
    's2',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische S 2',
  ],
  [
    's7',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische S 7',
  ],
  [
    'p7',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische P 7',
  ],
  [
    'p10',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische P 10',
  ],
  [
    'p6',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische P 6',
  ],
  [
    'xiih2',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Sächsische XII H2',
  ],
  [
    'p41',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische P 4.1',
  ],
  [
    'p41o',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Oldenburgische P 4.1',
  ],
  [
    's52o',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Oldenburgische S 5.2',
  ],
  [
    's3o',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Oldenburgische S 3',
  ],
  [
    's52',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische S 5.2',
  ],
  ['s6', (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische S 6'],
  [
    's10',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische S 10',
  ],
  [
    's102',
    (v: Kind) => v.kind === 'locomotive' && v.model === 'Preußische S 10.2',
  ],
  [
    's101',
    (v: Kind) =>
      v.kind === 'locomotive' &&
      (v.model === 'Preußische S 10.1' ||
        v.model === 'Elsaß-Lothringische S 10.1' ||
        v.model === 'Elsaß-Lothringische S 10.1 von Borries'),
  ],
  ['g3', isG3Vehicle],
  ['g10l', (v: Kind) => v.kind === 'locomotive' && isG10(v.model)],
  ['g12', (v: Kind) => v.kind === 'locomotive' && hasG12Chassis(v.model)],
  ['express', isExpressVehicle],
  ['gwl', (v: Kind) => v.kind !== 'locomotive' && v.model === gwl.name],
  ['pwpostl', (v: Kind) => v.kind !== 'locomotive' && v.model === bayPost.name],
  ['local', (v: Kind) => v.kind !== 'locomotive' && !!localKey(v.model)],
  ['cc', isCcVehicle],
  ['hrmz', isHrmzVehicle],
  ['sml', isSmlVehicle],
  ['flat-wagon', isFlatWagonVehicle],
  ['ssml', isSsmlVehicle],
  ['nm', isNm],
  ['gml', isGmlVehicle],
  ['iic13', isIic13Vehicle],
  ['shortWagon', isShortWagon],
  ['topf', (v: Kind) => v.kind === 'wagon' && !!topfSpec(v.model)],
  ['kessel', isKessel],
  ['pfw', isPfwVehicle],
  ['v', isA8],
  ['ot', isOt],
  ['bierwagen', isBeerWagon],
  ['fischwagen', isFischwagen],
  ['g10', isG10Vehicle],
  ['omk', isOmkVehicle],
  ['ommk', isOmmkVehicle],
  ['post', isPostVehicle],
  ['pwpost', isPwPostVehicle],
  ['pw', isPwVehicle],
  ['pw3', isPw3Vehicle],
  ['pw4', isPw4Vehicle],
  ['compartment-coach', isCompartmentCoach],
] as const satisfies readonly (readonly [string, (v: Kind) => boolean])[];

export type VehicleKind = (typeof VEHICLE_KINDS)[number][0];

const kinds = new Map<string, VehicleKind | null>();

export function vehicleKind(v: Kind): VehicleKind | null {
  const key = v.kind + '/' + v.model;
  const known = kinds.get(key);
  if (known !== undefined) return known;
  const kind = VEHICLE_KINDS.find(([, matches]) => matches(v))?.[0] ?? null;
  if (kinds.size >= 512) kinds.clear();
  kinds.set(key, kind);
  return kind;
}
