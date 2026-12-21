import {
  Layout,
  type Scenery,
  type Decoration,
  type VillageSite,
  type Farmland,
} from './scenery';
import { pavedLane } from './roads';

type TreeRow = {
  x: number;
  y: number;
  step: number;
  count: number;
  scale: number;
  wave?: number;
  stagger?: number;
  gap?: [number, number];
};
type Block =
  | { houses: VillageSite[]; ground?: number; paths?: boolean }
  | Extract<
      Decoration,
      { kind: 'pastures' | 'farms' | 'allotments' | 'model' | 'lamps' }
    >
  | { paving: [number, number, number, number][] }
  | { trees: TreeRow };
type Settlement = {
  farmland: Farmland;
  blocks: Block[];
  views?: Scenery['views'];
  woods?: Scenery['woods'];
};

function trees(l: Layout, row: TreeRow) {
  for (let i = 0; i < row.count; i++) {
    const x = row.x + i * row.step;
    if (row.gap && Math.abs(x - row.gap[0]) <= row.gap[1]) continue;
    const y =
      row.y +
      Math.sin(i) * (row.wave ?? 0) -
      (row.stagger ? i % row.stagger : 0);
    l.plant({ x, y }, i, 0, row.scale);
  }
}
export function frontage(
  xs: number[],
  y: number,
  kinds: readonly VillageSite[0][],
): VillageSite[] {
  if (xs.length !== kinds.length)
    throw Error('Fehlender Haustyp in der Häuserzeile.');
  return xs.map((x, i) => [kinds[i], x, y, 0]);
}
export function sideStreets(xs: number[], from: number, to: number, half = 2) {
  return xs.map((x) => [
    x - half,
    from,
    x + half,
    from,
    x + half,
    to,
    x - half,
    to,
  ]);
}
function settlementRoads(farmland: Farmland, blocks: Block[]) {
  return [
    ...farmland.roads.map(([coords]) => pavedLane(coords)),
    ...blocks.flatMap((block) =>
      'paving' in block
        ? block.paving.map(([x, y, w, h]) =>
            pavedLane([x, y, x + w, y, x + w, y + h, x, y + h]),
          )
        : [],
    ),
  ];
}

export function settlement({
  farmland,
  blocks,
  woods,
  views,
}: Settlement): Scenery {
  return {
    views,
    farmland,
    woods,
    roads: () => ({
      routes: settlementRoads(farmland, blocks),
    }),
    layout(network) {
      const l = new Layout(network);
      for (const block of blocks) {
        if ('kind' in block) l.items.push(block);
        else if ('trees' in block) trees(l, block.trees);
        else if ('paving' in block)
          for (const [x, y, w, h] of block.paving) l.pave({ x, y }, w, h);
        else
          for (const [kind, x, y, angle] of block.houses)
            l.house(kind, { x, y }, angle, block.ground, block.paths);
      }
      return l.items;
    },
  };
}
