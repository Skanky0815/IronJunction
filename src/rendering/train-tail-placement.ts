import { renderVehiclePoses } from './render-vehicle-poses';
import { isFlatWagonVehicle } from './flat-wagon-vehicle';
import { flatWagonTrackPose } from './flat-wagon-track-pose';
import { isHrmzVehicle } from './hrmz-vehicle';
import { hrmzEndPose } from './hrmz-track-pair';
import type { GameState } from '../shared/types';
import { vehicleTailAnchors } from './vehicle-tail-anchors';
import { tailSignalPart } from './tail-signal-model';
import type { Part } from './modular/assembly';
import { point } from './modular/assembly';

export function trainTailPlacements(s: GameState) {
  const poses = renderVehiclePoses(s);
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
    const body = poses.find((p) => p.id === v.id);
    if (!body) return [];
    const pose = tailPose(s, v, body);
    return [
      {
        consistId: c.id,
        vehicleId: v.id,
        partId: 'body' as const,
        end,
        pose,
        parts: mountedTailParts(v, end),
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
  base: ReturnType<typeof renderVehiclePoses>[number],
) {
  if (isFlatWagonVehicle(v)) return { ...base, ...flatWagonTrackPose(s, v) };
  if (isHrmzVehicle(v))
    return { ...base, ...hrmzEndPose(s, v, -v.facing as 1 | -1) };
  return base;
}
