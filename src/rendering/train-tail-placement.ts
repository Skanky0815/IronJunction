import { isPw4Vehicle } from './pw4-vehicle';
import { gangwayTrackPose } from './express-coach-track';
import { isBeerWagon, beerTrackPose } from './beer-wagon-vehicle';
import { isShortWagon, shortTrackPose } from './short-wagon';
import { isNm, nmTrackPose } from './nm-vehicle';
import { isKessel, kesselTrackPose } from './kessel-model';
import { isGmlVehicle, gmlTrackPose } from './gml-vehicle';
import { isIic13Vehicle, iic13TrackPose } from './iic13-vehicle';
import { isA8, a8TrackPose } from './a8-model';
import { isOt, otTrackPose } from './ot-model';
import { isFischwagen, fischwagenTrackPose } from './fischwagen-vehicle';
import { isPfwVehicle, pfwTrackPose } from './pfw-vehicle';
import { isSsmlVehicle, ssmlTrackPose } from './ssml-vehicle';
import { isFlatWagonVehicle } from './flat-wagon-vehicle';
import { flatWagonTrackPose } from './flat-wagon-track-pose';
import { isHrmzVehicle } from './hrmz-vehicle';
import { hrmzEndPose } from './hrmz-track-pair';
import { isExpressVehicle } from './express-coach-vehicle';
import { isCcVehicle } from './cc-vehicle';
import { ccTrackPose } from './cc-track-pose';
import type { GameState } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { vehicleTailAnchors } from './vehicle-tail-anchors';
import { tailSignalPart } from './tail-signal-model';
import type { Part } from './modular/assembly';
import { point } from './modular/assembly';

export function trainTailPlacements(s: GameState) {
  return s.consists.flatMap((c) => {
    if (
      c.offstage ||
      c.movementMode !== 'train' ||
      !c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive')
    )
      return [];
    const v = s.vehicles[c.vehicleIds.at(-1)!];
    if (v.kind === 'locomotive') return [];
    const end = -v.facing as 1 | -1;
    const poses = vehiclePartPoses(s, v.id).sort((a, b) => a.center - b.center);
    const base = end < 0 ? poses[0] : poses.at(-1)!;
    const pose = tailPose(s, v, base);
    if (!pose) return [];
    return [
      {
        consistId: c.id,
        vehicleId: v.id,
        partId: pose.partId,
        end,
        pose,
        parts: mountedTailParts(v, end, true, pose.center),
      },
    ];
  });
}

export function mountedTailParts(
  v: GameState['vehicles'][string],
  end: 1 | -1,
  upper = true,
  center = 0,
): Part[] {
  const anchors = vehicleTailAnchors(v, end);
  return [
    ...anchors.upper.flatMap((p, i) =>
      upper
        ? [
            {
              ...tailSignalPart('upper', point(p.x - center, p.y, p.z)),
              id: `tail-signal:upper:${i}`,
              yaw: end < 0 ? Math.PI : 0,
            },
          ]
        : [],
    ),
    {
      ...tailSignalPart(
        'disc',
        point(anchors.disc.x - center, anchors.disc.y, anchors.disc.z),
      ),
      yaw: end < 0 ? Math.PI : 0,
    },
  ];
}

function tailPose(
  s: GameState,
  v: GameState['vehicles'][string],
  base: ReturnType<typeof vehiclePartPoses>[number] | undefined,
) {
  if (!base) return base;
  if (isShortWagon(v)) return { ...base, ...shortTrackPose(s, v) };
  if (isKessel(v)) return { ...base, ...kesselTrackPose(s, v) };
  if (isNm(v)) return { ...base, ...nmTrackPose(s, v) };
  if (isGmlVehicle(v)) return { ...base, ...gmlTrackPose(s, v) };
  if (isIic13Vehicle(v)) return { ...base, ...iic13TrackPose(s, v) };
  if (isA8(v)) return { ...base, ...a8TrackPose(s, v) };
  if (isOt(v)) return { ...base, ...otTrackPose(s, v) };
  if (isBeerWagon(v)) return { ...base, ...beerTrackPose(s, v) };
  if (isFischwagen(v)) return { ...base, ...fischwagenTrackPose(s, v) };
  if (isPfwVehicle(v)) return { ...base, ...pfwTrackPose(s, v) };
  if (isSsmlVehicle(v)) return { ...base, ...ssmlTrackPose(s, v) };
  if (isFlatWagonVehicle(v)) return { ...base, ...flatWagonTrackPose(s, v) };
  if (isHrmzVehicle(v))
    return { ...base, ...hrmzEndPose(s, v, -v.facing as 1 | -1) };
  if (isExpressVehicle(v) || isPw4Vehicle(v))
    return { ...base, ...gangwayTrackPose(s, v) };
  return isCcVehicle(v) ? { ...base, ...ccTrackPose(s, v) } : base;
}
