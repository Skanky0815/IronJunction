import type { Matrix } from 'pixi.js';
import type { GameState, Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { liveProject } from './gpu/gpu-model';
import { renderVehiclePoses } from './render-vehicle-poses';
import { siteGrid, sitesNear } from './vegetation-visibility';
import { beginMask, copyMask, finishMask, maskSegment } from './clearing-mask';
import type { MaskRect } from './clearing-mask';

const STEP = 2;
const VEHICLE_HEIGHT = 4.2;
type Piece = { x: number; y: number; scale: number; bx: number; by: number };
type Screen = { width: number; height: number };
type Box = { left: number; right: number; top: number; bottom: number };
type TrackMask = {
  grid: ReturnType<typeof siteGrid<Piece>>;
  key?: string;
  cells?: Uint8Array;
};
const tracks = new WeakMap<Network, TrackMask>();

function trackPieces(network: Network) {
  const cached = tracks.get(network);
  if (cached) return cached;
  const pieces: Piece[] = [];
  for (const { geometry } of Object.values(network.edges)) {
    let a = sample(geometry, 0);
    for (let d = 0; d < geometry.length; d += STEP) {
      const b = sample(geometry, Math.min(geometry.length, d + STEP));
      pieces.push({ x: a.x, y: a.y, scale: 1, bx: b.x, by: b.y });
      a = b;
    }
  }
  const track: TrackMask = { grid: siteGrid(pieces) };
  tracks.set(network, track);
  return track;
}

const boxKey = (b: Box) => `${b.left}/${b.top}/${b.right}/${b.bottom}`;

const matrixKey = (m: Matrix) => [m.a, m.b, m.c, m.d, m.tx, m.ty].join('/');

function beginTrackMask(
  track: TrackMask,
  rect: MaskRect,
  world: Box,
  matrix: Matrix,
  screen: Screen,
) {
  const key = [
    matrixKey(matrix),
    boxKey(rect),
    boxKey(world),
    screen.width,
    screen.height,
  ].join('/');
  if (track.key === key) return beginMask(track.cells);
  beginMask();
  for (const p of sitesNear(track.grid, world))
    maskSegment(
      matrix.applyInverse(p),
      matrix.applyInverse({ x: p.bx, y: p.by }),
      rect,
      screen,
    );
  track.cells = copyMask(track.cells);
  track.key = key;
}

type At = (x: number, y: number, z?: number) => { x: number; y: number };

function maskVehicles(s: GameState, at: At, rect: MaskRect, screen: Screen) {
  for (const pose of renderVehiclePoses(s)) {
    if (pose.offstage) continue;
    const half = s.vehicles[pose.id].length / 2,
      dx = Math.cos(pose.angle) * half,
      dy = Math.sin(pose.angle) * half;
    for (const z of [0, VEHICLE_HEIGHT])
      maskSegment(
        at(pose.x - dx, pose.y - dy, z),
        at(pose.x + dx, pose.y + dy, z),
        rect,
        screen,
      );
    maskSegment(
      at(pose.x, pose.y),
      at(pose.x, pose.y, VEHICLE_HEIGHT),
      rect,
      screen,
    );
  }
}

export function fillClearingMask(
  s: GameState,
  rect: MaskRect,
  world: Box,
  toScreen: Matrix,
  screen: Screen,
  layout = s.network,
) {
  beginTrackMask(trackPieces(layout), rect, world, toScreen, screen);
  const at = (x: number, y: number, z = 0) =>
    toScreen.applyInverse(liveProject({ x, y, z }));
  maskVehicles(s, at, rect, screen);
  return finishMask();
}
