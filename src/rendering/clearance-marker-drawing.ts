import type { Network } from '../shared/types';
import { clearanceMarkers } from './clearance-marker-layout';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { clearanceMarkerParts } from './clearance-marker-model';
import { gpuLift } from './gpu/gpu-routing';
import { bedHeight } from './tracks/track3d/track3d-bed-height';

export function createClearanceMarker(yaw = 0) {
  const root = new Container({ label: 'marker:clearance' });
  const graphics = new ModelLayer();
  paintAssemblyParts(
    graphics,
    clearanceMarkerParts(yaw),
    true,
    {},
    true,
    false,
  );
  root.addChild(graphics);
  return root;
}

export function createClearanceMarkerArtwork(network: Network) {
  const root = new Container({ label: 'clearance-markers' });
  for (const p of clearanceMarkers(network)) {
    const marker = gpuLift(bedHeight(network, p), () =>
      createClearanceMarker(p.angle),
    );
    marker.label = `marker:clearance:${p.id}`;
    marker.position.set(p.x, p.y);
    root.addChild(marker);
  }
  return root;
}
