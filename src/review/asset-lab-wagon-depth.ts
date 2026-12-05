import { point, project, transform } from '../rendering/modular/assembly';
import type { Vec3 } from '../rendering/modular/assembly';
import {
  wagonDepthY,
  WAGON_ART_DEPTH,
  LEGACY_SLIM_DEPTH,
} from '../rendering/wagon-depth-layout';
import { g10SideProject } from '../rendering/g10-side-view';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const wagonDepthSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'wagen-tiefe';
export const labWagonDepth = (kind: string) =>
  wagonDepthSetup() && kind.endsWith(':slim')
    ? LEGACY_SLIM_DEPTH
    : WAGON_ART_DEPTH;
export function depthCatalogue(entries: Record<string, Definition>) {
  return {
    ...entries,
    ...Object.fromEntries(
      Object.entries(entries).map(([id, entry]) => [
        `${id}:slim`,
        { ...entry, label: `${entry.label} · Aufbautiefe 85 %` },
      ]),
    ),
  };
}
export function wagonDepthDefaults(): LabAsset[] {
  const current = [
    'omk-model:cab',
    'g10-model:closed',
    'omk-model:platformGravel',
    'g10-model:plain',
  ].flatMap((kind, row) =>
    [false, true].map((slim) => ({
      id: `${slim ? 'B' : 'A'}0${row + 1}`,
      kind: `${kind}${slim ? ':slim' : ''}`,
      x: slim ? 0 : -14,
      y: -12 + row * 8,
      angle: 0,
    })),
  );
  return [
    ...current,
    { id: 'C01', kind: 'openLegacy', x: 14, y: -12, angle: 0 },
    { id: 'C02', kind: 'g10Legacy', x: 14, y: -4, angle: 0 },
  ];
}

export function projectWagonAnchor(
  p: Vec3,
  offset: number,
  asset: LabAsset,
  side: boolean,
  angle: number,
) {
  const local = point(
    p.x - offset,
    wagonDepthY(p.y, labWagonDepth(asset.kind)),
    p.z,
  );
  return (side ? g10SideProject : project)(transform(local, point(), angle));
}
