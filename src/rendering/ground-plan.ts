export type GroundRect = { x: number; y: number; w: number; h: number };
export type GroundKind = 'building' | 'coal' | 'water';
export const GROUND_NEIGHBORS = [
  [0, -1, 1],
  [1, 0, 2],
  [0, 1, 4],
  [-1, 0, 8],
  [-1, -1, 16],
  [1, -1, 32],
  [1, 1, 64],
  [-1, 1, 128],
] as const;
export const GROUND_PIECES = [
  ['A1', 'Außenecke NW', 64],
  ['A2', 'Rand oben', 4],
  ['A3', 'Außenecke NO', 128],
  ['B1', 'Rand links', 2],
  ['B2', 'Mitte', 0],
  ['B3', 'Rand rechts', 8],
  ['C1', 'Außenecke SW', 32],
  ['C2', 'Rand unten', 1],
  ['C3', 'Außenecke SO', 16],
  ['D1', 'Innenecke NW', 6],
  ['D2', 'Innenecke NO', 12],
  ['D3', 'Innenecke SW', 3],
  ['D4', 'Innenecke SO', 9],
] as const;
export type GroundCell = { x: number; y: number; mask: number };
const key = (x: number, y: number) => `${x},${y}`;
function occupiedCells(rects: GroundRect[]) {
  const cells = new Map<string, { x: number; y: number }>();
  for (const r of rects) {
    if (![r.x, r.y, r.w, r.h].every(Number.isFinite) || r.w <= 0 || r.h <= 0)
      continue;
    for (let y = Math.floor(r.y); y < Math.ceil(r.y + r.h); y++)
      for (let x = Math.floor(r.x); x < Math.ceil(r.x + r.w); x++)
        cells.set(key(x, y), { x, y });
  }
  return cells;
}
export function groundPlan(rects: GroundRect[]): GroundCell[] {
  const occupied = occupiedCells(rects),
    candidates = new Map(occupied);
  for (const { x, y } of occupied.values())
    for (const [dx, dy] of GROUND_NEIGHBORS)
      candidates.set(key(x + dx, y + dy), { x: x + dx, y: y + dy });
  return [...candidates.values()].map(({ x, y }) => ({
    x,
    y,
    mask: occupied.has(key(x, y))
      ? 0
      : GROUND_NEIGHBORS.reduce(
          (mask, [dx, dy, bit]) =>
            occupied.has(key(x + dx, y + dy)) ? mask | bit : mask,
          0,
        ),
  }));
}
