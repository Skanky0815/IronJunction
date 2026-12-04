import { addPlatformLoop } from './world-platform-loop';
import type { Cubic, Network } from '../shared/types';
import {
  circularArc,
  composite,
  geometry,
  line,
  parallelOffset,
} from './geometry';

type ControlPoints = [number, number, number, number];
type EdgeSpec = [string, string, string, string, ControlPoints?];

const NODE_POINTS: Record<string, [number, number]> = {
  west: [70, 350],
  a: [300, 350],
  bw: [380, 337.051],
  b: [450, 321.398],
  c: [930, 321.398],
  cw: [1000, 337.051],
  d: [1080, 350],
  e: [1250, 350],
  east: [1790, 350],
  f: [1360, 350],
  saw: [1640, 180],
  mineJunction: [1620, 540],
  mine: [1810, 540],
  mineSiding: [1810, 550],
  approach: [-1200, 350],
  eastBoundary: [2600, 350],
  depot: [-320, 470],
  shed: [-560, 470],
  coal: [-500, 484],
};

const STATION_EDGES: EdgeSpec[] = [
  ['west', 'Westliche Zufahrt', 'west', 'a'],
  ['ab', 'Westliche Gleisharfe · Einlauf', 'a', 'bw'],
  ['ab2', 'Westliche Gleisharfe · Fortsetzung', 'bw', 'b'],
  ['g1', 'Gleis 2 · Durchfahrt', 'a', 'd'],
  ['cd', 'Östliche Gleisharfe · Fortsetzung', 'c', 'cw'],
  ['cd2', 'Östliche Gleisharfe · Einlauf', 'cw', 'd'],
  ['g2', 'Gleis 3 · Übergabe I', 'bw', 'cw'],
  ['g3', 'Gleis 4 · Übergabe II', 'b', 'c'],
  ['g4', 'Gleis 5 · Übergabe III', 'b', 'c'],
];

const EASTERN_EDGES: EdgeSpec[] = [
  ['de', 'Östliche Zufahrt', 'd', 'e'],
  ['ef', 'Strecke · Nordweiche', 'e', 'f'],
  ['east', 'Strecke · Ost', 'f', 'east'],
  ['approachEast', 'Lindenau · Übergabestrecke', 'east', 'eastBoundary'],
  ['saw', 'Anschluss · Sägewerk', 'e', 'saw', [1340, 350, 1360, 180]],
  ['mineLead', 'Anschluss · Schotterwerk', 'f', 'mineJunction'],
  ['mine', 'Schotterwerk · Verladegleis', 'mineJunction', 'mine'],
  ['mineSiding', 'Schotterwerk · Abstellgleis', 'mineJunction', 'mineSiding'],
];

const SHUNTING_ONLY = [
  'depot',
  'shed',
  'coal',
  'saw',
  'mine',
  'mineLead',
  'mineSiding',
];
export const MAIN_TO_HARP = 8;
export const HARP_SPACING = 5;
const MAIN_Y = 350;
const WEST_X = 300;
const EAST_X = 1080;
const HARP_THETA = Math.atan(1 / 9);
const HARP_RADIUS = 190;
const HARP_DX = HARP_RADIUS * Math.sin(HARP_THETA);
const HARP_DY = HARP_RADIUS * (1 - Math.cos(HARP_THETA));
const HARP_SPLIT = HARP_SPACING / Math.tan(HARP_THETA);
const HARP_OUTER_X =
  WEST_X + HARP_DX + (MAIN_TO_HARP - 2 * HARP_DY) / Math.tan(HARP_THETA);
const HARP_INNER_X = HARP_OUTER_X + HARP_SPLIT;
const HARP_OUTER_Y = MAIN_Y - MAIN_TO_HARP + HARP_DY;
const HARP_INNER_Y = HARP_OUTER_Y - HARP_SPACING;
const MIRROR_X = WEST_X + EAST_X;

export function emptyNetwork(): Network {
  return {
    nodes: {},
    edges: {},
    switches: [],
    interlockings: [],
    turnouts: [],
    crossings: [],
    signals: [],
    stopMarkers: [],
    portals: [],
    lines: [],
  };
}

const TRACK_SPEEDS: Record<string, number> = {
  lead: 100,
  approachEast: 100,
  east: 100,
  west: 60,
  g1: 60,
  de: 60,
  ef: 60,
  saw: 25,
  mine: 25,
  mineLead: 25,
  mineSiding: 25,
};

function defaultControls(
  p: { x: number; y: number },
  q: { x: number; y: number },
): Cubic {
  return [
    p,
    { x: p.x + (q.x - p.x) / 3, y: p.y + (q.y - p.y) / 3 },
    { x: p.x + (2 * (q.x - p.x)) / 3, y: p.y + (2 * (q.y - p.y)) / 3 },
    q,
  ];
}

function addEdge(network: Network, [id, name, from, to, controls]: EdgeSpec) {
  const p = network.nodes[from].point,
    q = network.nodes[to].point;
  network.edges[id] = {
    id,
    name,
    from,
    to,
    speedLimit: (TRACK_SPEEDS[id] ?? 40) / 3.6,
    geometry: geometry(
      controls
        ? [
            p,
            { x: controls[0], y: controls[1] },
            { x: controls[2], y: controls[3] },
            q,
          ]
        : defaultControls(p, q),
    ),
  };
}

function addWesternEdges(network: Network) {
  addEdge(network, [
    'lead',
    'Westliche Strecke · Westhafen',
    'west',
    'approach',
  ]);
  addEdge(network, ['depot', 'Lokschuppen · Versorgung', 'west', 'depot']);
  network.edges.depot.geometry = composite([
    ...parallelOffset({ x: 70, y: 350 }, Math.PI, 300, -120),
    line({ x: -230, y: 470 }, { x: -320, y: 470 }),
  ]);
  network.edges.depot.speedLimit = 2;
  addEdge(network, ['shed', 'Bw · Lokschuppen und Bekohlung', 'depot', 'shed']);
  addEdge(network, ['coal', 'Bw · Kohle-Nachfüllgleis', 'depot', 'coal']);
  network.edges.coal.geometry = composite([
    ...parallelOffset({ x: -320, y: 470 }, Math.PI, 110, -14),
    line({ x: -430, y: 484 }, { x: -500, y: 484 }),
  ]);
  network.edges.shed.speedLimit = network.edges.coal.speedLimit = 2;
}

function reverseCurve(x: number, y: number) {
  return circularArc(
    { x: x + HARP_DX, y: y + HARP_RADIUS * Math.cos(HARP_THETA) },
    HARP_RADIUS,
    -Math.PI / 2 - HARP_THETA,
    HARP_THETA,
  );
}

function mirrorEast(segments: Cubic[]) {
  return segments
    .toReversed()
    .map(
      (c) =>
        c.toReversed().map((p) => ({ x: MIRROR_X - p.x, y: p.y })) as Cubic,
    );
}

function harpLeaf(x: number, y: number, run: number) {
  const bendX = x + run,
    bendY = y - run * Math.tan(HARP_THETA);
  const entry = [
    ...(run ? [line({ x, y }, { x: bendX, y: bendY })] : []),
    ...reverseCurve(bendX, bendY),
  ];
  return composite([
    ...entry,
    line(
      { x: bendX + HARP_DX, y: bendY - HARP_DY },
      { x: MIRROR_X - bendX - HARP_DX, y: bendY - HARP_DY },
    ),
    ...mirrorEast(entry),
  ]);
}

function placeHarpNodes(network: Network) {
  const { nodes } = network;
  nodes.bw.point = { x: HARP_OUTER_X, y: HARP_OUTER_Y };
  nodes.b.point = { x: HARP_INNER_X, y: HARP_INNER_Y };
  nodes.c.point = { x: MIRROR_X - HARP_INNER_X, y: HARP_INNER_Y };
  nodes.cw.point = { x: MIRROR_X - HARP_OUTER_X, y: HARP_OUTER_Y };
}

function harpEntrance() {
  const center = { x: WEST_X, y: MAIN_Y - HARP_RADIUS };
  return [
    ...circularArc(center, HARP_RADIUS, Math.PI / 2, -HARP_THETA),
    line(
      { x: WEST_X + HARP_DX, y: MAIN_Y - HARP_DY },
      { x: HARP_OUTER_X, y: HARP_OUTER_Y },
    ),
  ];
}

function shapeTrackHarp(network: Network) {
  placeHarpNodes(network);
  const entrance = harpEntrance();
  const outer = { x: HARP_OUTER_X, y: HARP_OUTER_Y },
    inner = { x: HARP_INNER_X, y: HARP_INNER_Y };
  const mirror = (p: { x: number; y: number }) => ({
    x: MIRROR_X - p.x,
    y: p.y,
  });
  network.edges.ab.geometry = composite(entrance);
  network.edges.ab2.geometry = composite([line(outer, inner)]);
  network.edges.cd.geometry = composite([line(mirror(inner), mirror(outer))]);
  network.edges.cd2.geometry = composite(mirrorEast(entrance));
  network.edges.g2.geometry = harpLeaf(outer.x, outer.y, 0);
  network.edges.g3.geometry = harpLeaf(inner.x, inner.y, 0);
  network.edges.g4.geometry = harpLeaf(inner.x, inner.y, HARP_SPLIT);
}

function shapeSidings(network: Network) {
  network.edges.saw.geometry = composite([
    ...parallelOffset({ x: 1250, y: 350 }, 0, 240, -170),
    line({ x: 1490, y: 180 }, { x: 1640, y: 180 }),
  ]);
  network.edges.mineLead.geometry = composite([
    ...parallelOffset({ x: 1360, y: 350 }, 0, 260, 190),
  ]);
  network.edges.mineSiding.geometry = composite([
    ...parallelOffset({ x: 1620, y: 540 }, 0, 110, 10),
    line({ x: 1730, y: 550 }, { x: 1810, y: 550 }),
  ]);
}

export function buildTracks(network: Network) {
  for (const [id, [x, y]] of Object.entries(NODE_POINTS))
    network.nodes[id] = { id, point: { x, y } };
  addWesternEdges(network);
  for (const spec of STATION_EDGES) addEdge(network, spec);
  shapeTrackHarp(network);
  addPlatformLoop(network);
  for (const spec of EASTERN_EDGES) addEdge(network, spec);
  shapeSidings(network);
  for (const id of SHUNTING_ONLY) network.edges[id].shuntOnly = true;
}
