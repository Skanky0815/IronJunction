import { ModelMesh } from './model-engine';

type Instructions = {
  instructions: unknown[];
  instructionSize: number;
};
type Nested = { instructionSet?: Instructions };

export type Runs = { order: ModelMesh[]; ends: Set<ModelMesh> };

export function scanRuns(set: Instructions, runs: Runs) {
  let last: ModelMesh | null = null;
  for (let i = 0; i < set.instructionSize; i++) {
    const instruction = set.instructions[i];
    if (instruction instanceof ModelMesh) {
      if (!instruction.isRenderable) continue;
      runs.order.push(instruction);
      last = instruction;
      continue;
    }
    if (last) runs.ends.add(last);
    last = null;
    const nested = (instruction as Nested).instructionSet;
    if (nested) scanRuns(nested, runs);
  }
  if (last) runs.ends.add(last);
  return runs;
}
