import { S5EL } from '../../shared/s5el-geometry';
import { borries } from '../../shared/s101-borries';
import { elSteamModel } from '../elsass-freight';
import { shortGoodsSteam } from './short-goods-steam';
import { DII } from '../../shared/dii-geometry';
import { XVIIIH } from '../../shared/xviiih-geometry';
import { BAY55 } from '../../shared/bay55-geometry';
import { G34H } from '../../shared/g34h-geometry';
import { P35N } from '../../shared/p35n-geometry';
import { p42Entries } from '../../shared/p42-family';
import { t13Entries } from '../../shared/t13-layout';
import { incline, type Inclination } from '../vehicle-grade';
import { earlyEngineAnchors } from '../g12-model';
import { citySteamPoints } from './city-steam';
import { t12Entries, t9Entries } from '../../shared/t11-geometry';
import { p8Entries } from '../../shared/p8-geometry';
import { earlyEntries, g12Entries } from '../../shared/g12-family';
import { earlyEngineCenter, g12 } from '../../shared/g12-geometry';
import { VIB } from '../../shared/vib-geometry';
import { WT5 } from '../../shared/wt5-geometry';
import { VIC } from '../../shared/vic-geometry';
import { bogieTrackPose } from '../cc-track-pose';
import { GT44 } from '../../shared/gt44-geometry';
import { malletPose } from '../gt44-track';
import { ITV } from '../../shared/itv-geometry';
import { R33 } from '../../shared/r33-geometry';
import { DXI } from '../../shared/dxi-geometry';
import { ptlEntries, PTL } from '../../shared/ptl-geometry';
import { S36 } from '../../shared/s36-geometry';
import { t18Entries, T18 } from '../../shared/t18-geometry';
import {
  S1,
  P31,
  G1,
  G2,
  G41,
  G42,
  G51,
  G54,
  P1,
  P2,
  P2M,
  P32,
} from '../../shared/s1-geometry';
import {
  S3,
  S4,
  S51,
  VIIIV1,
  S2,
  S7,
  P7,
  P10,
  P6,
  XIIH2,
  P41,
  P41O,
  S52O,
  S3O,
  S52,
  P42,
  S6,
  S10,
  S102,
  S101,
} from '../../shared/s3-geometry';
import { G10L } from '../../shared/g10l-geometry';
import { T161, t161Entries } from '../../shared/t161-geometry';
import { G81_ENGINE_CENTER } from '../../shared/g81-geometry';
import { P8_ART_CENTER, P8_ENGINE_CENTER } from '../../shared/p8-geometry';
import { G3_ENGINE_CENTER } from '../../shared/g3-geometry';
import { S9_ENGINE_CENTER } from '../../shared/s9-geometry';
import { t3Steam } from './t3-steam';
import type { GameState, Vehicle } from '../../shared/types';
import type { VehiclePartId } from '../../shared/vehicle-parts';
import { renderPartPoses } from '../vehicle-grade';
import { RAIL_LEVEL } from '../track-style';
import type { Vec3 } from './steam-puffs';
export type SteamPoints = {
  part: VehiclePartId;
  shift: number;
  chimney: Vec3;
  cylinder: Vec3;
  valve: Vec3;
  radius: number;
};
const at = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
const g10Steam: SteamPoints = {
  part: 'engine',
  shift: -G10L.engineCenter,
  chimney: G10L.chimney,
  cylinder: G10L.cylinder,
  valve: G10L.valve,
  radius: G10L.radius,
};
const POINTS: Record<string, SteamPoints> = {
  [VIB.model]: tankSteam(VIB),
  [WT5.model]: tankSteam(WT5),
  [VIC.model]: tankSteam(VIC),
  [GT44.model]: {
    part: 'body',
    shift: 0,
    chimney: GT44.chimney,
    valve: at(-1.92, 0, 4.36),
    cylinder: GT44.cylinder,
    radius: GT44.radius,
  },
  [ITV.model]: tankSteam(ITV),
  [DII.model]: tankSteam(DII),
  'Bayerische R 3/3': tankSteam(R33),
  'Bayerische D XI': tankSteam(DXI),
  ...ptlEntries({
    part: 'body',
    shift: 0,
    chimney: PTL.chimney,
    cylinder: PTL.cylinder,
    valve: PTL.valve,
    radius: PTL.radius,
  }),
  ...t3Steam,
  ...t18Entries<SteamPoints>({
    part: 'body',
    shift: 0,
    chimney: T18.chimney,
    cylinder: T18.cylinder,
    valve: T18.valve,
    radius: T18.radius,
  }),
  ...t161Entries<SteamPoints>({
    part: 'body',
    shift: 0,
    chimney: T161.chimney,
    cylinder: T161.cylinder,
    valve: T161.valve,
    radius: T161.radius,
  }),
  ...citySteamPoints,
  ...t13Entries<SteamPoints>({
    part: 'body',
    shift: 0,
    chimney: at(3.88, 0, 4.2),
    cylinder: at(4.14, 1.14, 0.74),
    valve: at(-1.57, 0, 3.76),
    radius: 0.625,
  }),
  ...t9Entries<SteamPoints>({
    part: 'body',
    shift: 0,
    chimney: at(3.4, 0, 4.2),
    cylinder: at(2.4, 1.12, 0.9),
    valve: at(-1.61, 0, 3.5),
    radius: 0.675,
  }),
  ...t12Entries<SteamPoints>({
    part: 'body',
    shift: 0,
    chimney: at(4.12, 0, 4.26),
    cylinder: at(2.25, 1.12, 0.9),
    valve: at(-1.9, 0, 3.94),
    radius: 0.75,
  }),
  'Preußische T 11': {
    part: 'body',
    shift: 0,
    chimney: at(4, 0, 4.26),
    cylinder: at(2.4, 1.12, 0.9),
    valve: at(-1.18, 0, 3.7),
    radius: 0.75,
  },
  ...shortGoodsSteam,
  'Preußische G 8.1': {
    part: 'engine',
    shift: -G81_ENGINE_CENTER,
    chimney: at(7.34, 0, 4.055),
    cylinder: at(7.25, 1.2, 0.75),
    valve: at(0.2, 0, 3.94),
    radius: 0.675,
  },
  ...earlyEntries<SteamPoints>((key) => {
    const a = earlyEngineAnchors(key);
    return {
      part: 'engine',
      shift: -earlyEngineCenter,
      chimney: a['smoke:chimney'],
      cylinder: a['steam:cylinder:right'],
      valve: a['fitting:valve'],
      radius: g12.radius,
    };
  }),
  ...g12Entries<SteamPoints>(() => ({
    part: 'engine',
    shift: -g12.engineCenter,
    chimney: at(g12.chimney, 0, 4.55),
    cylinder: g12.cylinder,
    valve: g12.valve,
    radius: g12.radius,
  })),
  'Preußische G 10': g10Steam,
  'Elsaß-Lothringische G 10': g10Steam,
  ...p8Entries({
    part: 'engine',
    shift: -P8_ART_CENTER - P8_ENGINE_CENTER,
    chimney: at(7.43, 0, 4.16),
    cylinder: at(6.55, 1.24, 0.85),
    valve: at(0.45, 0, 4.0),
    radius: 0.875,
  }),
  [XVIIIH.model]: singlePoints(XVIIIH),
  [BAY55.model]: singlePoints(BAY55),
  [G34H.model]: singlePoints(G34H),
  [P35N.model]: singlePoints(P35N),
  'Bayerische S 3/6': singlePoints(S36),
  'Preußische S 9': {
    part: 'engine',
    shift: -S9_ENGINE_CENTER,
    chimney: at(8.1, 0, 4.46),
    cylinder: at(8.3, 1.15, 0.9),
    valve: at(0.55, 0, 3.8),
    radius: 0.99,
  },
  'Preußische S 6': expressSteam(S6),
  'Preußische S 10': expressSteam(S10),
  'Preußische S 10.2': expressSteam(S102),
  'Preußische S 10.1': expressSteam(S101),
  'Elsaß-Lothringische S 10.1': expressSteam(S101),
  'Elsaß-Lothringische S 10.1 von Borries': expressSteam(borries),
  'Preußische S 4': {
    part: 'engine',
    shift: S4.shift - S4.engineCenter,
    chimney: S4.chimney,
    cylinder: S3.cylinder,
    valve: S3.valve,
    radius: S3.radius,
  },
  ...p42Entries(expressSteam(P42)),
  'Sächsische VIII V1': expressSteam(VIIIV1),
  'Preußische S 2': expressSteam(S2),
  'Preußische S 7': expressSteam(S7),
  'Preußische P 7': expressSteam(P7),
  'Preußische P 10': expressSteam(P10),
  'Preußische P 6': expressSteam(P6),
  'Sächsische XII H2': expressSteam(XIIH2),
  'Preußische P 4.1': expressSteam(P41),
  'Oldenburgische P 4.1': expressSteam(P41O),
  'Oldenburgische S 5.2': expressSteam(S52O),
  'Oldenburgische S 3': {
    part: 'engine',
    shift: S3O.shift - S3O.engineCenter,
    chimney: S3O.chimney,
    cylinder: S3.cylinder,
    valve: S3.valve,
    radius: S3.radius,
  },
  'Preußische S 5.2': {
    part: 'engine',
    shift: S52.shift - S52.engineCenter,
    chimney: S52.chimney,
    cylinder: S3.cylinder,
    valve: S3.valve,
    radius: S3.radius,
  },
  'Elsaß-Lothringische S 5': expressSteam(S5EL),
  'Preußische S 5.1': {
    part: 'engine',
    shift: S51.shift - S51.engineCenter,
    chimney: S51.chimney,
    cylinder: S3.cylinder,
    valve: S3.valve,
    radius: S3.radius,
  },
  'Elsaß-Lothringische S 3': singlePoints(S3),
  'Elsaß-Lothringische S 4': singlePoints(S3),
  'Preußische S 3': singlePoints(S3),
  'Preußische P 3.1': singlePoints(P31),
  'Mecklenburgische P 3.1': singlePoints(P31),
  'Preußische G 1': singlePoints(G1),
  'Preußische G 2': singlePoints(G2),
  'Preußische G 4.1': singlePoints(G41),
  'Preußische G 4.2': singlePoints(G42),
  'Preußische G 5.1': singlePoints(G51),
  'Preußische G 5.4': singlePoints(G54),
  'Preußische P 1': singlePoints(P1),
  'Preußische P 2': singlePoints(P2),
  'Mecklenburgische P 2': singlePoints(P2M),
  'Preußische P 3.2': singlePoints(P32),
  'Preußische S 1': {
    part: 'engine',
    shift: -S1.engineCenter,
    chimney: S1.chimney,
    cylinder: S1.cylinder,
    valve: S1.valve,
    radius: S1.radius,
  },
  'Preußische G 3': g3Steam(0.665),
  'Mecklenburgische G 3': g3Steam(0.675),
};
function g3Steam(radius: number): SteamPoints {
  return {
    part: 'engine',
    shift: -G3_ENGINE_CENTER,
    chimney: at(5.93, 0, 4.23),
    cylinder: at(6.3, 1.14, radius),
    valve: at(0.53, 0, 2.97),
    radius,
  };
}
export function steamPoints(v: Pick<Vehicle, 'model' | 'length'>) {
  return (
    POINTS[elSteamModel(v.model)] ?? {
      part: 'body',
      shift: 0,
      chimney: at(v.length * 0.3, 0, 4),
      cylinder: at(v.length * 0.3, 1.1, 0.8),
      valve: at(-v.length * 0.1, 0, 3.6),
      radius: 0.7,
    }
  );
}
type Pose = Inclination & { x: number; y: number; angle: number };
function placed(pose: Pose, shift: number, p: Vec3, side = 1): Vec3 {
  const c = Math.cos(pose.angle),
    s = Math.sin(pose.angle),
    { x, z } = incline(pose, p.x + shift, p.z),
    y = p.y * side;
  return {
    x: pose.x + x * c - y * s,
    y: pose.y + x * s + y * c,
    z: z + RAIL_LEVEL,
  };
}
function meyerSteam(s: GameState, v: Vehicle) {
  const pose = bogieTrackPose(s, v, ITV.pivot);
  return {
    axis: { x: Math.cos(pose.angle), y: Math.sin(pose.angle) },
    chimney: placed(pose, 0, ITV.chimney),
    valve: placed(pose, 0, ITV.valve),
    radius: ITV.radius,
    cylinders: [
      ...[-1, 1].map((side) =>
        placed(pose.front, -ITV.pivot, ITV.cylinder, side),
      ),
      ...[-1, 1].map((side) =>
        placed(
          pose.rear,
          ITV.pivot,
          { ...ITV.rearCylinder, x: -ITV.rearCylinder.x },
          side,
        ),
      ),
    ],
  };
}
export function steamPose(s: GameState, v: Vehicle) {
  const points = steamPoints(v),
    poses = renderPartPoses(s, v.id),
    pose = poses.find((p) => p.partId === points.part) ?? poses[0];
  if (!pose || pose.offstage) return null;
  if (v.model === ITV.model) return meyerSteam(s, v);
  const mallet = v.model === GT44.model ? malletPose(s, v) : null;
  const body = mallet ?? pose;
  const front = mallet
    ? { ...mallet, angle: mallet.angle + mallet.joint }
    : pose;
  return {
    axis: { x: Math.cos(body.angle), y: Math.sin(body.angle) },
    chimney: placed(body, points.shift, points.chimney),
    cylinders: [
      ...[-1, 1].map((side) =>
        placed(front, points.shift, points.cylinder, side),
      ),
      ...(mallet
        ? [-1, 1].map((side) => placed(body, 0, GT44.rearCylinder, side))
        : []),
    ],
    valve: placed(body, points.shift, points.valve),
    radius: points.radius,
  };
}
function singlePoints(
  g: Pick<
    typeof P31,
    'engineCenter' | 'chimney' | 'valve' | 'cylinder' | 'radius'
  >,
) {
  const { chimney, cylinder, valve, radius } = g;
  return {
    part: 'engine' as const,
    shift: -g.engineCenter,
    chimney,
    cylinder,
    valve,
    radius,
  };
}
function expressSteam(
  g: Pick<
    typeof S3,
    'shift' | 'engineCenter' | 'chimney' | 'valve' | 'cylinder' | 'radius'
  >,
): SteamPoints {
  return {
    part: 'engine',
    shift: g.shift - g.engineCenter,
    chimney: g.chimney,
    valve: g.valve,
    cylinder: g.cylinder,
    radius: g.radius,
  };
}
function tankSteam(g: Omit<SteamPoints, 'part' | 'shift'>): SteamPoints {
  const { chimney, cylinder, valve, radius } = g;
  return { part: 'body', shift: 0, chimney, cylinder, valve, radius };
}
