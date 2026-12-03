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
  mine: [1770, 540],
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
  ['g1', 'Gleis 1 · Durchfahrt', 'a', 'd'],
  ['cd', 'Östliche Gleisharfe · Fortsetzung', 'c', 'cw'],
  ['cd2', 'Östliche Gleisharfe · Einlauf', 'cw', 'd'],
  ['g2', 'Gleis 2 · Übergabe I', 'bw', 'cw'],
  ['g3', 'Gleis 3 · Übergabe II', 'b', 'c'],
  ['g4', 'Gleis 4 · Übergabe III', 'b', 'c'],
];

const EASTERN_EDGES: EdgeSpec[] = [
  ['de', 'Östliche Zufahrt', 'd', 'e'],
  ['ef', 'Strecke · Nordweiche', 'e', 'f'],
  ['east', 'Strecke · Ost', 'f', 'east'],
  ['approachEast', 'Lindenau · Übergabestrecke', 'east', 'eastBoundary'],
  ['saw', 'Anschluss · Sägewerk', 'e', 'saw', [1340, 350, 1360, 180]],
  ['mine', 'Anschluss · Schotterwerk', 'f', 'mine', [1490, 350, 1490, 540]],
];

const HARP_THETA = 0.22;
const HARP_RADIUS = 200;
const HARP_DX = HARP_RADIUS * Math.sin(HARP_THETA);
const HARP_DY = HARP_RADIUS * (1 - Math.cos(HARP_THETA));
const HARP_OUTER_Y = 350 - HARP_DY - (80 - HARP_DX) * Math.tan(HARP_THETA);
const HARP_INNER_Y = HARP_OUTER_Y - 70 * Math.tan(HARP_THETA);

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
      (c) => c.toReversed().map((p) => ({ x: 1380 - p.x, y: p.y })) as Cubic,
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
      { x: 1380 - bendX - HARP_DX, y: bendY - HARP_DY },
    ),
    ...mirrorEast(entry),
  ]);
}

function shapeTrackHarp(network: Network) {
  network.nodes.bw.point.y = network.nodes.cw.point.y = HARP_OUTER_Y;
  network.nodes.b.point.y = network.nodes.c.point.y = HARP_INNER_Y;
  const entrance = [
    ...circularArc({ x: 300, y: 150 }, HARP_RADIUS, Math.PI / 2, -HARP_THETA),
    line({ x: 300 + HARP_DX, y: 350 - HARP_DY }, { x: 380, y: HARP_OUTER_Y }),
  ];
  network.edges.ab.geometry = composite(entrance);
  network.edges.ab2.geometry = composite([
    line({ x: 380, y: HARP_OUTER_Y }, { x: 450, y: HARP_INNER_Y }),
  ]);
  network.edges.cd.geometry = composite([
    line({ x: 930, y: HARP_INNER_Y }, { x: 1000, y: HARP_OUTER_Y }),
  ]);
  network.edges.cd2.geometry = composite(mirrorEast(entrance));
  network.edges.g2.geometry = harpLeaf(380, HARP_OUTER_Y, 0);
  network.edges.g3.geometry = harpLeaf(450, HARP_INNER_Y, 0);
  network.edges.g4.geometry = harpLeaf(450, HARP_INNER_Y, 75);
}

function shapeSidings(network: Network) {
  network.edges.saw.geometry = composite([
    ...parallelOffset({ x: 1250, y: 350 }, 0, 240, -170),
    line({ x: 1490, y: 180 }, { x: 1640, y: 180 }),
  ]);
  network.edges.mine.geometry = composite([
    ...parallelOffset({ x: 1360, y: 350 }, 0, 260, 190),
    line({ x: 1620, y: 540 }, { x: 1770, y: 540 }),
  ]);
}

export function buildTracks(network: Network) {
  for (const [id, [x, y]] of Object.entries(NODE_POINTS))
    network.nodes[id] = { id, point: { x, y } };
  addWesternEdges(network);
  for (const spec of STATION_EDGES) addEdge(network, spec);
  shapeTrackHarp(network);
  for (const spec of EASTERN_EDGES) addEdge(network, spec);
  shapeSidings(network);
}
