import type { Network } from '../../shared/types';
import { placeAssembly } from '../modular/assembly';
import { assemblyFaces } from '../modular/mesh';
import { packModel } from '../gpu/packed-model';
import type { PackOptions } from '../gpu/packed-model';
import { sleeperParts } from './map-sleeper-parts';
import { networkRailParts } from './track3d/track3d-network';

export type TrackJob = PackOptions & {
  network: Network;
  kind: 'sleepers' | 'rails';
  angle: number;
  elevation: number;
};
export function trackJob(job: TrackJob) {
  const started = performance.now();
  const parts =
    job.kind === 'sleepers'
      ? sleeperParts(job.network)
      : networkRailParts(job.network);
  const faces = assemblyFaces(
    placeAssembly({ id: 'map-' + job.kind, parts }, {}),
  );
  const layers = packModel(faces, job);
  return { layers, count: parts.length, ms: performance.now() - started };
}
