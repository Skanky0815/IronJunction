import { lineBelt } from './line-scenery';
import { WEST_TRUSS, EAST_ARCH, BRIDGE_HALF, ROAD_PORTAL } from './landmarks';
import { WESTHAFEN_NORTH } from './shore';
import { sample } from '../../simulation/geometry';
import { heightAt } from '../../simulation/track-height';
import { X, Y, YARD_DEPTH } from './layout';
import type { Network, Point, TrackGeometry } from '../../shared/types';

export const MEADOW_NORTH = WESTHAFEN_NORTH - 50;
const left = -1220;
const join = -145;
const start = ROAD_PORTAL.x + 7;
const end = Math.ceil(X.eastMerge) + 360;
const smooth = (t: number) => {
  const a = Math.max(0, Math.min(1, t));
  return a * a * (3 - 2 * a);
};

function rampSection(g: TrackGeometry, x: number, reverse = false) {
  let lo = 0,
    hi = g.length;
  for (let i = 0; i < 18; i++) {
    const d = (lo + hi) / 2;
    if (sample(g, d).x < x !== reverse) lo = d;
    else hi = d;
  }
  const d = (lo + hi) / 2;
  return { y: sample(g, d).y, z: heightAt(g, d) };
}

function section(n: Network, x: number) {
  const tracks: Track[] = [
    { y: Y.p1, z: YARD_DEPTH },
    { y: Y.p2, z: YARD_DEPTH },
  ];
  if (x < join) {
    if (x >= n.nodes.j1.point.x && x <= n.nodes.gfw.point.x)
      tracks.push(rampSection(n.edges.gx.geometry, x, true));
    if (x >= n.nodes.wg.point.x && x <= n.nodes.gh.point.x)
      tracks.push(rampSection(n.edges.gw.geometry, x));
    return tracks;
  }
  const merge = n.nodes.branchMerge.point.x;
  const fork = n.nodes.branchToe.point.x;
  const branch = x < merge ? 'p5' : x < fork ? 'p5m' : 'p5e';
  tracks.push(rampSection(n.edges[branch].geometry, x));
  if (x >= fork && x <= X.eastMerge)
    tracks.push(rampSection(n.edges.p5link.geometry, x));
  if (x >= X.eastFork && x <= merge)
    tracks.push(rampSection(n.edges.gu.geometry, x));
  if (x >= X.eastFork && x <= X.eastMerge)
    tracks.push(rampSection(n.edges.ga.geometry, x));
  return tracks;
}

const hills = [
  [-1060, -78, 134, 64, 5.1],
  [-928, -57, 113, 47, 3.8],
  [-803, -98, 157, 69, 6.6],
  [-633, -61, 126, 49, 4.9],
  [-478, -91, 154, 73, 6.1],
  [-354, -58, 101, 46, 3.5],
  [-1010, 67, 156, 52, 5.3],
  [-858, 105, 135, 67, 6.7],
  [-709, 71, 107, 48, 3.8],
  [-562, 119, 155, 64, 5.6],
  [-463, 91, 97, 37, 2.7],
  [843, -68, 112, 62, 5.4],
  [941, -102, 90, 52, 3.8],
  [1080, -75, 158, 73, 6.6],
  [1228, -59, 116, 52, 4.2],
  [1384, -91, 184, 64, 7.5],
  [1540, -55, 124, 48, 4.8],
  [856, 115, 98, 57, 3.8],
  [984, 95, 115, 48, 5.1],
  [1124, 118, 164, 68, 6.4],
  [1255, 71, 120, 54, 4.3],
  [1400, 99, 148, 72, 5.6],
  [1544, 63, 118, 48, 4.6],
  [934, 27, 73, 17, 2.1],
  [1076, 22, 82, 13, 2.5],
];

function rolling(x: number, y: number) {
  let h = 0;
  for (const [a, b, w, d, rise] of hills) {
    if (Math.abs(x - a) > w || Math.abs(y - b) > d) continue;
    const t = 1 - ((x - a) / w) ** 2 - ((y - b) / d) ** 2;
    if (t > 0) h += t * t * rise;
  }
  return (
    h * (1 + 0.07 * Math.sin(x / 22 + y / 18) + 0.04 * Math.sin(y / 9 - x / 11))
  );
}

type Track = { y: number; z: number };
function bank(x: number, y: number, tracks: Track[]) {
  const bridge = x < join ? WEST_TRUSS : EAST_ARCH;
  const cut = smooth((BRIDGE_HALF - Math.abs(x - bridge.x)) / 15);
  const plateau =
    YARD_DEPTH * (1 - smooth((y + 5) / 13)) * (1 - cut * smooth((y + 25) / 20));
  let h = plateau + rolling(x, y),
    limit = 12;
  const width = 15 + 2.6 * Math.sin(x / 32) + 1.2 * Math.sin(x / 13 + y / 9);
  for (const track of tracks) {
    const d = Math.abs(y - track.y);
    const shoulder = smooth((d - 2) / 1.8);
    const slope = 1 - smooth((d - 4.8) / width);
    const fill = track.y === Y.p1 || track.y === Y.p2 ? 1 - cut : 1;
    h = Math.max(h, (track.z + 0.075 * shoulder) * slope * fill);
    limit = Math.min(
      limit,
      track.z + 0.07 * shoulder + 7 * smooth((d - 4) / 12),
    );
  }
  return 0.016 + Math.min(h, limit);
}

function approachBlend(x: number, y: number, ramp: Track) {
  const broad = smooth((x - X.branchDescent) / 75);
  const shoulder = 1 - smooth((Math.max(y - ramp.y, Y.p1 - y) - 5) / 12);
  return Math.max(
    broad,
    shoulder * smooth((x - start) / (X.branchDescent - start)),
  );
}

function landscape(n: Network, previous: (p: Point) => number) {
  const west = Array.from({ length: join - left + 1 }, (_, i) =>
    section(n, left + i),
  );
  const sections = Array.from({ length: end - start + 1 }, (_, i) =>
    section(n, start + i),
  );
  const westEnd = n.nodes.p1w.point.x,
    eastEnd = n.nodes.p1e.point.x;
  return (p: Point) => {
    const { x, y } = p;
    if (x < join) {
      const t = smooth((join - x) / 85);
      const h = bank(x, y, west[Math.max(0, Math.round(x) - left)]);
      const taper =
        smooth((y - MEADOW_NORTH) / 50) * smooth((x - westEnd + 90) / 80);
      return (1 - t) * previous(p) + t * (0.012 + (h - 0.012) * taper);
    }
    if (x <= start) return previous(p);
    const tracks = sections[Math.min(end, Math.round(x)) - start];
    const t = approachBlend(x, y, tracks[2]);
    const old = t === 1 ? 0 : previous(p);
    const h = bank(x, y, tracks);
    const taper =
      smooth((y - MEADOW_NORTH) / 50) * smooth((eastEnd + 90 - x) / 80);
    return old * (1 - t) + (0.012 + (h - 0.012) * taper) * t;
  };
}

function grove(x: number, y: number, count: number) {
  return Array.from({ length: count }, (_, i) => ({
    x: x + Math.cos(i * 2.39 + x) * Math.sqrt(i) * 7,
    y: y + Math.sin(i * 2.39 + x) * Math.sqrt(i) * 4.5,
  }));
}
function westTrees() {
  return [
    ...grove(-1050, -50, 10),
    ...grove(-914, -80, 15),
    ...grove(-777, -52, 10),
    ...grove(-681, -85, 8),
    ...grove(-558, -42, 6),
    ...grove(-438, -80, 13),
    ...grove(-323, -40, 6),
    ...grove(-1032, 67, 11),
    ...grove(-895, 97, 12),
    ...grove(-759, 52, 8),
    ...grove(-626, 71, 12),
    ...grove(-492, 103, 10),
    ...grove(-393, 90, 7),
  ];
}
function eastTrees() {
  return [
    ...grove(803, -42, 10),
    ...grove(888, -86, 14),
    ...grove(988, -46, 8),
    ...grove(1121, -67, 16),
    ...grove(1250, -46, 8),
    ...grove(1381, -89, 13),
    ...grove(1506, -45, 10),
    ...grove(838, 98, 10),
    ...grove(935, 79, 9),
    ...grove(1049, 116, 15),
    ...grove(1144, 65, 8),
    ...grove(1276, 81, 13),
    ...grove(1365, 57, 9),
    ...grove(1510, 95, 11),
    ...grove(1460, 29, 5),
    ...grove(1545, 49, 8),
    ...grove(867, 33, 4),
    ...grove(1050, 34, 3),
  ];
}

function sidingClearance(n: Network) {
  const a = n.nodes.bwO1.point,
    b = n.nodes.bwEnd.point;
  const slope = (b.y - a.y) / (b.x - a.x);
  return (x: number, y: number) =>
    Math.max(
      b.x - x - 8,
      x - a.x - 55,
      Math.abs(y - a.y - (x - a.x) * slope) - 12,
    );
}
function depotClearance(n: Network) {
  const sidings = sidingClearance(n);
  const end = n.nodes.bwe.point,
    start = n.nodes.bws.point,
    fork = n.nodes.bwg.point;
  const approach = Array.from(
    { length: Math.ceil(fork.x - start.x) + 1 },
    (_, i) => rampSection(n.edges.bwz.geometry, start.x + i, true).y,
  );
  return ({ x, y }: Point) => {
    const dx = x - end.x;
    const yard = Math.max(
      -71 - dx,
      x - start.x - 10,
      Math.max(end.y - y - 35, y - end.y - 35 - 24 * smooth(-dx / 30)) +
        Math.max(0, Math.min(9, dx * 0.05)),
    );
    const i = Math.max(
      0,
      Math.min(approach.length - 1, Math.round(x - start.x)),
    );
    const lead =
      Math.max(start.x - x, x - fork.x, Math.abs(y - approach[i])) - 6;
    return Math.min(yard, lead, sidings(x, y));
  };
}

export function rampBanks(n: Network, previous: (p: Point) => number) {
  const height = landscape(n, previous),
    clearance = depotClearance(n);
  return {
    height: (p: Point) =>
      0.008 + (height(p) - 0.008) * smooth(clearance(p) / 14),
    trees: [...westTrees(), ...eastTrees()].filter(
      (p) =>
        clearance(p) > 4 &&
        (p.x < start ||
          section(n, p.x).every((track) => Math.abs(p.y - track.y) > 8)),
    ),
    belt: lineBelt(n),
    left,
    west: Math.floor(n.nodes.p1w.point.x) - 90,
    east: Math.ceil(n.nodes.p1e.point.x) + 90,
    right: end,
  };
}
