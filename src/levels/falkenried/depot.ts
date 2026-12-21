import { DWW_STAGGER } from '../../simulation/trackwork-primitives';
import type { Cubic, Network, Point, TrackGeometry } from '../../shared/types';
import { circularArc, composite, line } from '../../simulation/geometry';
import {
  HARP_DX,
  HARP_DY,
  HARP_OUTER_X,
  HARP_OUTER_Y,
  HARP_RADIUS,
  HARP_TANGENT,
  HARP_THETA,
  MAIN_Y,
  MIRROR_X,
  WEST_X,
  mirrorEast,
  reverseCurve,
  westwardLevel,
} from './harp';

export const EKW_SPACING = 5.5;
export const SHED_TWO_Y = 365;
export const SHED_Y = SHED_TWO_Y + 4.5;
export const COAL_Y = 383.5;
export { DWW_STAGGER };
const SOUTH_LEAD = 33;
const SMOKEBOX_LENGTH = 99;
const COAL_END_X = 60;
const SHED_END_X = 60;
const STANDBY_END_X = 73.3;
const SLOPE = Math.tan(HARP_THETA);

export const EKW_CROSSING_X =
  WEST_X + HARP_TANGENT + EKW_SPACING / Math.sin(HARP_THETA);

const diagonal = (y: number): Point => ({
  x: EKW_CROSSING_X - (y - MAIN_Y) / SLOPE,
  y,
});

export function depotPoints() {
  const outerLevel = HARP_OUTER_Y - HARP_DY,
    rise = diagonal(outerLevel + HARP_DY);
  return {
    ekwEast: { x: EKW_CROSSING_X + HARP_TANGENT, y: MAIN_Y },
    ekwSouth: {
      x: EKW_CROSSING_X - HARP_TANGENT * Math.cos(HARP_THETA),
      y: MAIN_Y + HARP_TANGENT * Math.sin(HARP_THETA),
    },
    rise,
    g2West: { x: rise.x + HARP_DX, y: outerLevel },
    depot: diagonal(SHED_TWO_Y - HARP_DY),
    depotRight: diagonal(
      SHED_TWO_Y - HARP_DY + DWW_STAGGER * Math.sin(HARP_THETA),
    ),
    shed: { x: SHED_END_X, y: SHED_Y },
    standbySwitch: { x: 178, y: SHED_TWO_Y },
    standby: { x: STANDBY_END_X, y: 357.5 },
    shedTwo: { x: SHED_END_X, y: SHED_TWO_Y },
    coal: { x: COAL_END_X, y: COAL_Y },
  };
}

type Spec = [string, string, string, string, TrackGeometry];

function edge(n: Network, [id, name, from, to, geometry]: Spec) {
  n.edges[id] = { id, name, from, to, speedLimit: 40 / 3.6, geometry };
}

function harpEdges(n: Network) {
  const p = depotPoints(),
    outer = { x: HARP_OUTER_X, y: HARP_OUTER_Y },
    level = { x: HARP_OUTER_X + HARP_DX, y: p.g2West.y },
    east = { x: MIRROR_X - level.x, y: level.y };
  edge(n, [
    'g2w',
    'Gleis 3 · Westkopf',
    'bw',
    'g2West',
    composite([...reverseCurve(outer.x, outer.y), line(level, p.g2West)]),
  ]);
  n.edges.g2.from = 'g2West';
  n.edges.g2.geometry = composite([
    line(p.g2West, east),
    ...mirrorEast(reverseCurve(outer.x, outer.y)),
  ]);
}

function slipArc(from: Point) {
  return composite(
    circularArc(
      { x: from.x, y: MAIN_Y + HARP_RADIUS },
      HARP_RADIUS,
      -Math.PI / 2,
      -HARP_THETA,
    ),
  );
}

function crossingEdges(n: Network) {
  const p = depotPoints();
  edge(n, [
    'ekwSlip',
    'EKW · Verbindungsbogen',
    'ekwEast',
    'ekwSouth',
    slipArc(p.ekwEast),
  ]);
  edge(n, [
    'ekwLead',
    'Übergabe I · EKW-Zufahrt',
    'ekwSouth',
    'g2West',
    composite([line(p.ekwSouth, p.rise), ...reverseCurve(p.rise.x, p.rise.y)]),
  ]);
  edge(n, [
    'bwLead',
    'Bw · Zufahrt über EKW',
    'ekwSouth',
    'depot',
    composite([line(p.ekwSouth, p.depot)]),
  ]);
}

type Heading = { at: Point; angle: number };

function harpTurn(from: Heading, sweep: number): [Cubic[], Heading] {
  return turn(from, sweep, HARP_RADIUS);
}

function turn(from: Heading, sweep: number, r: number): [Cubic[], Heading] {
  const side = sweep > 0 ? 1 : -1,
    centre = {
      x: from.at.x - side * r * Math.sin(from.angle),
      y: from.at.y + side * r * Math.cos(from.angle),
    },
    start = from.angle - (side * Math.PI) / 2,
    end = start + sweep;
  return [
    circularArc(centre, r, start, sweep),
    {
      at: { x: centre.x + r * Math.cos(end), y: centre.y + r * Math.sin(end) },
      angle: from.angle + sweep,
    },
  ];
}

function levelTrack(start: Heading, end: Point, sweep: number, radius: number) {
  const rest = radius * (1 - Math.cos(sweep));
  const run = (end.y - start.at.y - rest) / Math.sin(sweep);
  const at = { x: start.at.x - run * Math.cos(sweep), y: end.y - rest };
  const [level, c] = turn({ at, angle: start.angle }, sweep, radius);
  return [line(start.at, at), ...level, line(c.at, end)];
}

function southernTracks(n: Network, from: Point) {
  const [diverge, a] = harpTurn(
    { at: from, angle: Math.PI - HARP_THETA },
    -HARP_THETA,
  );
  const at = {
    x: a.at.x + SOUTH_LEAD * Math.cos(a.angle),
    y: a.at.y + SOUTH_LEAD * Math.sin(a.angle),
  };
  const start = { at, angle: a.angle };
  const lead = composite([...diverge, line(a.at, at)]);
  n.nodes.southSwitch = { id: 'southSwitch', point: at };
  edge(n, ['coalLead', 'Bw · Zufahrt Süd', 'depotRight', 'southSwitch', lead]);
  southernBranches(n, start);
}

function southernBranches(n: Network, start: Heading) {
  const [branch, b] = harpTurn(start, HARP_THETA);
  const end = {
    x: start.at.x + SMOKEBOX_LENGTH * Math.cos(start.angle),
    y: start.at.y + SMOKEBOX_LENGTH * Math.sin(start.angle),
  };
  n.nodes.smokebox = { id: 'smokebox', point: end };
  const coal = levelTrack(b, n.nodes.coal.point, HARP_THETA, HARP_RADIUS);
  edge(n, [
    'coal',
    'Bw · Kohle-Nachfüllgleis',
    'southSwitch',
    'coal',
    composite([...branch, ...coal]),
  ]);
  edge(n, [
    'smokebox',
    'Bw · Gleis 4 · Schlackengrube und Rauchkammerplatz Süd',
    'southSwitch',
    'smokebox',
    composite([line(start.at, end)]),
  ]);
  n.edges.coalLead.speedLimit = n.edges.smokebox.speedLimit = 2;
}

function shedTwoTrack(from: Point) {
  const turnAt = diagonal(SHED_Y - HARP_DY),
    level = { x: turnAt.x - HARP_DX, y: SHED_Y };
  return composite([
    line(from, turnAt),
    ...westwardLevel(turnAt.x, turnAt.y),
    line(level, { x: SHED_END_X, y: SHED_Y }),
  ]);
}

function shedEdges(n: Network) {
  const p = depotPoints(),
    shedLevel = { x: p.depot.x - HARP_DX, y: SHED_TWO_Y };
  edge(n, [
    'shedLead',
    'Bw · Zufahrt Gleis 2',
    'depot',
    'standbySwitch',
    composite([
      ...westwardLevel(p.depot.x, p.depot.y),
      line(shedLevel, p.standbySwitch),
    ]),
  ]);
  edge(n, [
    'shed',
    'Bw · Lokschuppen Gleis 1 und Bekohlung',
    'depotRight',
    'shed',
    shedTwoTrack(p.depotRight),
  ]);
}

function standbyEdges(n: Network) {
  const { standbySwitch: start, standby, shedTwo } = depotPoints();
  const [out, a] = harpTurn({ at: start, angle: Math.PI }, HARP_THETA);
  const b = {
    x: a.at.x - (a.at.y - standby.y - HARP_DY) / SLOPE,
    y: standby.y + HARP_DY,
  };
  const [back, c] = harpTurn({ at: b, angle: a.angle }, -HARP_THETA);
  edge(n, [
    'standby',
    'Bw · Abstellgleis',
    'standbySwitch',
    'standby',
    composite([...out, line(a.at, b), ...back, line(c.at, standby)]),
  ]);
  edge(n, [
    'shedTwo',
    'Bw · Lokschuppen Gleis 2',
    'standbySwitch',
    'shedTwo',
    composite([line(start, shedTwo)]),
  ]);
}

function yardEdges(n: Network) {
  const p = depotPoints();
  shedEdges(n);
  standbyEdges(n);
  edge(n, [
    'dwwMid',
    'Bw · Dreiwegweiche',
    'depot',
    'depotRight',
    composite([line(p.depot, p.depotRight)]),
  ]);
  southernTracks(n, p.depotRight);
  for (const id of ['coal', 'shed', 'shedLead', 'standby', 'shedTwo', 'dwwMid'])
    n.edges[id].speedLimit = 2;
  n.edges.bwLead.speedLimit = 15 / 3.6;
}

function mainEdges(n: Network) {
  const p = depotPoints();
  n.edges.g1w.to = 'ekwEast';
  n.edges.g1w.geometry = composite([line(n.nodes.a.point, p.ekwEast)]);
  edge(n, [
    'g1x',
    'Westkopf · EKW-Durchfahrt',
    'ekwEast',
    'platformWest',
    composite([line(p.ekwEast, n.nodes.platformWest.point)]),
  ]);
  n.edges.g1x.speedLimit = n.edges.g1w.speedLimit;
}

export function addDepotTracks(n: Network) {
  const p = depotPoints();
  for (const id of [
    'ekwEast',
    'ekwSouth',
    'g2West',
    'depot',
    'depotRight',
    'standbySwitch',
    'standby',
    'shed',
    'shedTwo',
    'coal',
  ] as const)
    n.nodes[id] = { id, point: p[id] };
  harpEdges(n);
  mainEdges(n);
  crossingEdges(n);
  yardEdges(n);
}
