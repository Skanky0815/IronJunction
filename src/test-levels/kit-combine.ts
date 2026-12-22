import { emptyNetwork, levelState } from './kit';
import { trimmedTrack } from './kit-trim';
import type {
  Consist,
  GameState,
  Network,
  Point,
  TrackEdge,
  Vehicle,
} from '../shared/types';

export type LevelSection = {
  key: string;
  build: () => GameState;
  consists?: string[];
};

type Box = { minX: number; minY: number; maxX: number; maxY: number };
type Part = {
  key: string;
  state: GameState;
  edges: TrackEdge[];
  consists: Consist[];
  box: Box;
};

const GAP = 24;

function bounds(edges: TrackEdge[]): Box {
  const points = edges.flatMap((e) => e.geometry.segments.flat());
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

function part(section: LevelSection): Part {
  const state = section.build();
  const chosen = state.consists.filter(
    (c) => !section.consists || section.consists.includes(c.id),
  );
  if (chosen.some((c) => c.target || c.offstage))
    throw Error(`Abschnitt ${section.key} enthält fahrende Verbände.`);
  const { edges, consists } = trimmedTrack(state, chosen);
  return { key: section.key, state, edges, consists, box: bounds(edges) };
}

function layout(parts: Part[], rowWidth: number) {
  const offsets: Point[] = [];
  let x = 0,
    y = 0,
    row = 0;
  for (const { box } of parts) {
    const width = box.maxX - box.minX,
      height = box.maxY - box.minY;
    if (x > 0 && x + width > rowWidth) {
      x = 0;
      y += row + GAP;
      row = 0;
    }
    offsets.push({ x: x - box.minX, y: y - box.minY });
    x += width + GAP;
    row = Math.max(row, height);
  }
  return offsets;
}

const shift = (p: Point, by: Point) => ({ x: p.x + by.x, y: p.y + by.y });

function addTrack(network: Network, { key, edges }: Part, by: Point) {
  const name = (id: string) => `${key}-${id}`;
  for (const edge of edges) {
    const segments = edge.geometry.segments.map(
      (c) => c.map((p) => shift(p, by)) as typeof c,
    );
    const ends = { from: segments[0][0], to: segments.at(-1)![3] };
    for (const end of ['from', 'to'] as const)
      network.nodes[name(edge[end])] = {
        id: name(edge[end]),
        point: ends[end],
      };
    network.edges[name(edge.id)] = {
      ...edge,
      id: name(edge.id),
      from: name(edge.from),
      to: name(edge.to),
      geometry: { ...edge.geometry, segments },
    };
  }
}

function unique(taken: Set<string>, key: string, id: string) {
  const next = taken.has(id) ? `${key}-${id}` : id;
  taken.add(next);
  return next;
}

function addVehicles(
  { key, state, consists }: Part,
  taken: { vehicles: Set<string>; consists: Set<string> },
) {
  const vehicles: Vehicle[] = [];
  const placed = consists.map((c) => {
    const vehicleIds = c.vehicleIds.map((id) => {
      const vehicle = { ...state.vehicles[id] };
      vehicle.id = unique(taken.vehicles, key, id);
      vehicles.push(vehicle);
      return vehicle.id;
    });
    const path = c.path.map((l) => ({ ...l, edgeId: `${key}-${l.edgeId}` }));
    const id = unique(taken.consists, key, c.id);
    return { ...c, id, vehicleIds, path };
  });
  return { vehicles, consists: placed };
}

export function combinedLevel(sections: LevelSection[], rowWidth: number) {
  const parts = sections.map(part);
  const offsets = layout(parts, rowWidth);
  const network = emptyNetwork();
  const taken = { vehicles: new Set<string>(), consists: new Set<string>() };
  const vehicles: Vehicle[] = [],
    consists: Consist[] = [];
  parts.forEach((p, i) => {
    addTrack(network, p, offsets[i]);
    const added = addVehicles(p, taken);
    vehicles.push(...added.vehicles);
    consists.push(...added.consists);
  });
  const s = levelState(network, vehicles, consists);
  const orders = new Set(s.orders.map((o) => o.id));
  for (const v of vehicles) if (!orders.has(v.orderId ?? '')) v.orderId = null;
  s.paused = true;
  return s;
}
