import { Graphics } from '../rendering/scene';
import { ModelLayer } from '../rendering/model-layer';
import type { Container } from '../rendering/scene';
import { circularArc, composite, line, sample } from '../simulation/geometry';
import { emptyNetwork } from '../simulation/world-network';
import { drawTrackwork } from '../rendering/tracks/trackwork';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';
import { point, transform } from '../rendering/modular/assembly';
import { paintAssemblyParts } from '../rendering/modular/drawing';
import type { MaterialPalette } from '../rendering/coal-materials';
import { placedPlainTrack } from '../rendering/tracks/track3d/track3d-plain';

export const track3dSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'track-3d';

export function track3dDefaults(): LabAsset[] {
  return [
    { id: 'NEU', kind: 'track:track3d-straight', x: 0, y: -2.6, angle: 0 },
    { id: 'NEU-BOGEN', kind: 'track:track3d-curve', x: 0, y: -8, angle: 0 },
    { id: 'ALT', kind: 'track:straight', x: 0, y: 2.6, angle: 0 },
    { id: 'T01', kind: 't3', x: -4, y: -2.6, angle: 0 },
    { id: 'G01', kind: 'g10', x: 5, y: -2.6, angle: 0 },
    { id: 'T02', kind: 't3', x: -4, y: 2.6, angle: 0 },
    { id: 'G02', kind: 'g10', x: 5, y: 2.6, angle: 0 },
  ];
}

export function drawTrack3d(
  car: Container,
  variant: string,
  angle: number,
  materials: MaterialPalette,
) {
  const geometry = composite(
    variant === 'track3d-straight'
      ? [line({ x: -10, y: 0 }, { x: 10, y: 0 })]
      : circularArc({ x: 0, y: 200 }, 200, -Math.PI / 2 - 0.05, 0.1),
  );
  const placed = placedPlainTrack(
    { geometry, low: 0, high: geometry.length },
    'ballast',
    variant,
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
  const g = new ModelLayer();
  paintAssemblyParts(g, placed, true, materials, true, false);
  car.addChild(g);
}

export function drawTrack(
  car: Container,
  variant: string,
  angle: number,
  view: LabView,
) {
  if (variant.startsWith('track3d'))
    return drawTrack3d(car, variant, angle, {
      ...view.coalMaterials,
      ...view.platformMaterials,
    });
  const g = new Graphics();
  drawTrackwork(labNetwork(variant), g);
  car.addChild(g);
}

function labNetwork(variant: string) {
  const n = emptyNetwork(),
    geometry = composite(
      variant === 'straight'
        ? [line({ x: -10, y: 0 }, { x: 10, y: 0 })]
        : circularArc({ x: 0, y: 200 }, 200, -Math.PI / 2 - 0.075, 0.15),
    );
  n.edges.lab = {
    id: 'lab',
    name: 'Grafikvorschau',
    from: 'a',
    to: 'b',
    geometry,
    speedLimit: 2,
  };
  n.nodes = {
    a: { id: 'a', point: sample(geometry, 0) },
    b: { id: 'b', point: sample(geometry, geometry.length) },
  };
  return n;
}
