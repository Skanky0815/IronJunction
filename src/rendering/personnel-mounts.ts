import { personnelPose } from './personnel-poses';
import { locomotivePersonnel } from './personnel-engine-mounts';
import { point, assemblyAnchor } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { placedG10Parts } from './g10-model';
import { placedOmkParts } from './omk-model';
import { placedSmlParts } from './sml-model';
import { tube } from './platform-primitives';
export type PersonnelWagon = 'g10' | 'omk' | 'sml';
export function wagonPersonnel(kind: PersonnelWagon, cab: boolean) {
  const body =
    kind === 'g10'
      ? placedG10Parts(cab ? 'closed' : 'plain')
      : kind === 'omk'
        ? placedOmkParts(cab ? 'cab' : 'platform')
        : placedSmlParts(cab, 'empty');
  const stand = assemblyAnchor(
    body,
    kind,
    kind === 'sml' ? 'shunter:-1' : 'shunterRearRight',
  )!;
  return mountedShunter(stand, -1);
}
export function g81Personnel(component: boolean, toward: 1 | -1 = 1) {
  return locomotivePersonnel({ model: 'Preußische G 8.1' }, component, toward);
}
export function mountedShunter(stand: Vec3, end: 1 | -1) {
  const angle = stand.y < 0 ? Math.PI : 0;
  const lookBack = (stand.y < 0 ? -1 : 1) !== end;
  return [
    ...placedPersonnel(
      'shunter',
      stand,
      angle,
      personnelPose('shunter'),
      lookBack,
    ),
    personnelGrabRail(stand, angle),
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
