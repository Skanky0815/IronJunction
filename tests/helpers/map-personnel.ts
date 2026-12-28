import { DisplayPool } from '../../src/rendering/display-pool';
import { gpuScope } from '../../src/rendering/gpu/gpu-routing';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import type { FrameDraw } from '../../src/rendering/world-view-overlays';
import { drawWorldPersonnel } from '../../src/rendering/world-view-personnel';
import { buildTestLevel } from '../../src/test-levels/levels';

export function mapPersonnel(levelId: string) {
  const s = buildTestLevel(levelId);
  const element = { dataset: {} as DOMStringMap };
  const frame = { s, props: {}, element } as unknown as FrameDraw;
  const pool = new DisplayPool();
  gpuScope(() => drawWorldPersonnel(frame, pool, renderVehiclePoses(s)));
  const figures = pool.layer.children.length;
  pool.layer.destroy({ children: true });
  const { shunters, crewedLocomotives } = element.dataset;
  return { shunters, crewedLocomotives, figures };
}
