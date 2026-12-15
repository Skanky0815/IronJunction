import type { Ride } from './shunter-ride';
import { rigParts } from './personnel-rig';
import { ridingRig } from './personnel-rig-poses';
import { locomotivePersonnel } from './personnel-engine-mounts';
import { point, assemblyAnchor, transform } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { placedG10Parts } from './g10-model';
import { placedOmkParts } from './omk-model';
import { placedSmlParts } from './sml-model';
import { tube } from './platform-primitives';
export type PersonnelWagon = 'g10' | 'omk' | 'sml';
export function wagonPersonnel(
  kind: PersonnelWagon,
  cab: boolean,
  platform = false,
) {
  const body =
    kind === 'g10'
      ? placedG10Parts(cab ? 'closed' : 'plain')
      : kind === 'omk'
        ? placedOmkParts(cab ? 'cab' : 'platform')
        : placedSmlParts(cab, 'empty');
  const stand = assemblyAnchor(
    body,
    kind,
    kind === 'sml'
      ? 'shunter:-1'
      : platform
        ? 'shunterFrontRight'
        : 'shunterRearRight',
  )!;
  if (platform)
    return mountedShunter(stand, 1, kind === 'g10' ? 'stair' : 'deck');
  return mountedShunter(stand, -1, kind === 'sml' ? 'free' : 'front');
}
export function g81Personnel(component: boolean, toward: 1 | -1 = 1) {
  return locomotivePersonnel({ model: 'Preußische G 8.1' }, component, toward);
}
export function mountedShunter(
  stand: Vec3,
  facing: 1 | -1,
  style: Ride = 'side',
) {
  const pose = ridingRig(stand.y * facing, style);
  const angle = (stand.y < 0 ? Math.PI / 2 : -Math.PI / 2) + (pose.yaw ?? 0);
  const rider = rigParts(pose);
  return [
    ...rider.map((p) => ({
      ...p,
      position: transform(p.position, stand, angle),
      angle: p.angle + angle,
    })),
    ...(style === 'side'
      ? [personnelGrabRail(stand, stand.y < 0 ? Math.PI : 0)]
      : []),
  ];
}
export function personnelGrabRail(stand: Vec3, angle: number): PlacedPart {
  const p = point(),
    x = -0.17,
    y = 0.1;
  return {
    id: 'personnel-study:wagon-grab-rail',
    origin: point(),
    position: stand,
    angle,
    shapes: [
      tube(point(x, y, p.z + 0.55), point(x, y, p.z + 1.5), 0.024, 0x363e36),
      ...[0.55, 1.5].map((z) =>
        tube(point(x, y - 0.1, p.z + z), point(x, y, p.z + z), 0.022, 0x363e36),
      ),
    ],
  };
}
