import { ModelMesh } from './model-engine';
import type { Container } from '../scene';
export type Runs = { order: ModelMesh[]; ends: Set<ModelMesh> };

export function scanRuns(commands: readonly Container[], runs: Runs) {
  let last: ModelMesh | null = null;
  runs.order.length = 0;
  runs.ends.clear();
  for (const node of commands) {
    if (!node.isRenderable) continue;
    if (node instanceof ModelMesh) {
      runs.order.push(node);
      last = node;
    } else if (last) {
      runs.ends.add(last);
      last = null;
    }
  }
  if (last) runs.ends.add(last);
  return runs;
}
