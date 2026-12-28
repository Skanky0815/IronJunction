import { p42Entries } from '../../shared/p42-family';
import { t13Entries } from '../../shared/t13-layout';
import { incline, type Inclination } from '../vehicle-grade';
import { earlyEngineAnchors } from '../g12-model';
import { cityLayouts } from '../t11-layout';
import { t9Entries } from '../../shared/t11-geometry';
import { p8Entries } from '../../shared/p8-geometry';
import { earlyEntries, g12Entries } from '../../shared/g12-family';
import { earlyEngineCenter, g12 } from '../../shared/g12-geometry';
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
import { S1, P31, P2, P32 } from '../../shared/s1-geometry';
import {
  S3,
  S4,
  S51,
  VIIIV1,
  XIIH2,
  P41,
  S52,
  P42,
  S6,
  S10,
  S101,
} from '../../shared/s3-geometry';
import { G10L } from '../../shared/g10l-geometry';
import { T161 } from '../../shared/t161-geometry';
import { G81_ENGINE_CENTER } from '../../shared/g81-geometry';
import { P8_ART_CENTER, P8_ENGINE_CENTER } from '../../shared/p8-geometry';
import { G3_ENGINE_CENTER } from '../../shared/g3-geometry';
import { S9_ENGINE_CENTER } from '../../shared/s9-geometry';
import { T3_CHIMNEY_OUTLET, T3_GEOMETRY } from '../../shared/t3-geometry';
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

const POINTS: Record<string, SteamPoints> = {
  [VIC.model]: {
    part: 'body',
    shift: 0,
    chimney: VIC.chimney,
    cylinder: VIC.cylinder,
    valve: VIC.valve,
    radius: VIC.radius,
  },
  [GT44.model]: {
    part: 'body',
    shift: 0,
    chimney: GT44.chimney,
    valve: at(-1.92, 0, 4.36),
    cylinder: GT44.cylinder,
    radius: GT44.radius,
  },
  [ITV.model]: {
    part: 'body',
    shift: 0,
    chimney: ITV.chimney,
    valve: ITV.valve,
    cylinder: ITV.cylinder,
    radius: ITV.radius,
  },
  'Bayerische R 3/3': {
    part: 'body',
    shift: 0,
    chimney: R33.chimney,
    cylinder: R33.cylinder,
    valve: R33.valve,
    radius: R33.radius,
  },
  'Bayerische D XI': {
    part: 'body',
    shift: 0,
    chimney: DXI.chimney,
    cylinder: DXI.cylinder,
    valve: DXI.valve,
    radius: DXI.radius,
  },
  ...ptlEntries({
    part: 'body',
    shift: 0,
    chimney: PTL.chimney,
    cylinder: PTL.cylinder,
    valve: PTL.valve,
    radius: PTL.radius,
  }),
  'Preußische T 3': {
    part: 'body',
    shift: T3_GEOMETRY.center,
    chimney: T3_CHIMNEY_OUTLET,
    cylinder: at(2.45, 1.09, 0.42),
    valve: at(-1.15, 0, 3.22),
    radius: T3_GEOMETRY.radius,
  },
  ...t18Entries<SteamPoints>({
    part: 'body',
    shift: 0,
    chimney: T18.chimney,
    cylinder: T18.cylinder,
    valve: T18.valve,
    radius: T18.radius,
  }),
  'Preußische T 16.1': {
    part: 'body',
    shift: 0,
    chimney: T161.chimney,
    cylinder: T161.cylinder,
    valve: T161.valve,
    radius: T161.radius,
  },
  'Preußische T 9.2': {
    part: 'body',
    shift: 0,
    chimney: at(cityLayouts.t92.chimney, 0, cityLayouts.t92.height),
    cylinder: at(2.45, 1.12, 0.675),
    valve: at(-1.35, 0, 3.4),
    radius: cityLayouts.t92.radius,
  },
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
  'Preußische T 12': {
    part: 'body',
    shift: 0,
    chimney: at(4.12, 0, 4.26),
    cylinder: at(2.25, 1.12, 0.9),
    valve: at(-1.9, 0, 3.94),
    radius: 0.75,
  },
  'Preußische T 11': {
    part: 'body',
    shift: 0,
    chimney: at(4, 0, 4.26),
    cylinder: at(2.4, 1.12, 0.9),
    valve: at(-1.18, 0, 3.7),
    radius: 0.75,
  },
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
  'Preußische G 10': {
    part: 'engine',
    shift: -G10L.engineCenter,
    chimney: G10L.chimney,
    cylinder: G10L.cylinder,
    valve: G10L.valve,
    radius: G10L.radius,
  },
  ...p8Entries({
    part: 'engine',
    shift: -P8_ART_CENTER - P8_ENGINE_CENTER,
    chimney: at(7.43, 0, 4.16),
    cylinder: at(6.55, 1.24, 0.85),
    valve: at(0.45, 0, 4.0),
    radius: 0.875,
  }),
  'Bayerische S 3/6': {
    part: 'engine',
    shift: -S36.engineCenter,
    chimney: S36.chimney,
    cylinder: S36.cylinder,
    valve: S36.valve,
    radius: S36.radius,
  },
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
  'Preußische S 10.1': expressSteam(S101),
  'Preußische S 4': {
    part: 'engine',
    shift: S4.shift - S4.engineCenter,
    chimney: S4.chimney,
    cylinder: S3.cylinder,
    valve: S3.valve,
    radius: S3.radius,
  },
  ...p42Entries({
    part: 'engine',
    shift: P42.shift - P42.engineCenter,
    chimney: P42.chimney,
    cylinder: P42.cylinder,
    valve: P42.valve,
    radius: P42.radius,
  }),
  'Sächsische VIII V1': expressSteam(VIIIV1),
  'Sächsische XII H2': expressSteam(XIIH2),
  'Preußische P 4.1': expressSteam(P41),
  'Preußische S 5.2': {
    part: 'engine',
    shift: S52.shift - S52.engineCenter,
    chimney: S52.chimney,
    cylinder: S3.cylinder,
    valve: S3.valve,
    radius: S3.radius,
  },
  'Preußische S 5.1': {
    part: 'engine',
    shift: S51.shift - S51.engineCenter,
    chimney: S51.chimney,
    cylinder: S3.cylinder,
    valve: S3.valve,
    radius: S3.radius,
  },
  'Preußische S 3': {
    part: 'engine',
    shift: -S3.engineCenter,
    chimney: S3.chimney,
    cylinder: S3.cylinder,
    valve: S3.valve,
    radius: S3.radius,
  },
  'Preußische P 3.1': singlePoints(P31),
  'Preußische P 2': singlePoints(P2),
  'Preußische P 3.2': singlePoints(P32),
  'Preußische S 1': {
    part: 'engine',
    shift: -S1.engineCenter,
    chimney: S1.chimney,
    cylinder: S1.cylinder,
    valve: S1.valve,
    radius: S1.radius,
  },
  'Preußische G 3': {
    part: 'engine',
    shift: -G3_ENGINE_CENTER,
    chimney: at(5.93, 0, 4.23),
    cylinder: at(6.3, 1.14, 0.665),
    valve: at(0.53, 0, 2.97),
    radius: 0.665,
  },
};

export function steamPoints(v: Pick<Vehicle, 'model' | 'length'>) {
  return (
    POINTS[v.model] ?? {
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

function singlePoints(g: typeof P31 | typeof P2 | typeof P32) {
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
