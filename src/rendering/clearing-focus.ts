import type { Matrix } from 'pixi.js';
import type { GameState, Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { liveProject } from './gpu/gpu-model';
import { renderVehiclePoses } from './render-vehicle-poses';
import { siteGrid, sitesNear } from './vegetation-visibility';
import { beginMask, finishMask, maskSegment } from './clearing-mask';
import type { MaskRect } from './clearing-mask';

const STEP = 2;
const VEHICLE_HEIGHT = 4.2;
type Piece = { x: number; y: number; scale: number; bx: number; by: number };
type Screen = { width: number; height: number };
type Box = { left: number; right: number; top: number; bottom: number };
const grids = new WeakMap<Network, ReturnType<typeof siteGrid<Piece>>>();

function trackPieces(network: Network) {
  let grid = grids.get(network);
  if (grid) return grid;
  const pieces: Piece[] = [];
  for (const edge of Object.values(network.edges)) {
    const length = edge.geometry.length;
    for (let d = 0; d < length; d += STEP) {
      const a = sample(edge.geometry, d),
        b = sample(edge.geometry, Math.min(length, d + STEP));
      pieces.push({ x: a.x, y: a.y, scale: 1, bx: b.x, by: b.y });
    }
  }
  grid = siteGrid(pieces);
  grids.set(network, grid);
  return grid;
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
) {
  beginMask();
  const at = (x: number, y: number, z = 0) =>
    toScreen.applyInverse(liveProject({ x, y, z }));
  for (const p of sitesNear(trackPieces(s.network), world))
    maskSegment(at(p.x, p.y), at(p.bx, p.by), rect, screen);
  maskVehicles(s, at, rect, screen);
  return finishMask();
}
