import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import { poseAssembly } from './gpu/gpu-pose';
import { paintAssemblyFaces } from './modular/drawing';
import { assemblyFaces } from './modular/mesh';
import { point, transform } from './modular/assembly';
import { gpuActive } from './gpu/gpu-routing';
import { shovelParts, type shovelSite } from './bulk-shoveling';
import type { MaterialPalette } from './coal-materials';

const workers = new WeakMap<Container, { layer: ModelLayer; time: number }>();

export function animateShovel(
  worker: Container,
  site: NonNullable<ReturnType<typeof shovelSite>>,
  elapsed: number,
  yaw: number,
  materials: MaterialPalette,
) {
  let entry = workers.get(worker);
  if (!entry) {
    entry = { layer: worker.addChild(new ModelLayer()), time: -1 };
    workers.set(worker, entry);
  }
  const time = Math.floor(elapsed * 20) / 20;
  if (entry.time === time) return;
  entry.time = time;
  const parts = shovelParts(site, time);
  if (!gpuActive())
    for (const p of parts) {
      p.position = transform(p.position, point(), yaw);
      p.angle += yaw;
    }
  if (!poseAssembly(entry.layer, parts, materials))
    paintAssemblyFaces(entry.layer, assemblyFaces(parts), materials);
}
