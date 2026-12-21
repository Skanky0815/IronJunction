import type { Interlocking, Switch } from '../shared/types';

export type BoxSpec = [
  id: string,
  name: string,
  x: number,
  y: number,
  switchIds: string[],
];
export type SwitchSpec = [
  id: string,
  nodeId: string,
  stem: string,
  branches: [string, string],
  active?: string,
];

export function interlockings(rows: BoxSpec[]): Interlocking[] {
  return rows.map(([id, name, x, y, switchIds]) => ({
    id,
    name,
    point: { x, y },
    switchIds: [...switchIds],
  }));
}

export function switches(rows: SwitchSpec[], boxes: Interlocking[]): Switch[] {
  const posted = new Set(boxes.flatMap((box) => box.switchIds));
  return rows.map(([id, nodeId, stem, branches, active = branches[0]]) => ({
    id,
    ...(posted.has(id) ? {} : { hand: true }),
    nodeId,
    stem,
    branches: [...branches],
    active,
  }));
}
