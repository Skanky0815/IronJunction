import type { Graphics } from 'pixi.js';
import type { GameState, Point, TrackGeometry } from '../shared/types';
import { offsetSample, sample } from '../simulation/geometry';

type StopMarker = NonNullable<GameState['network']['stopMarkers']>[number];
const BOARD_SHIFT_AT_SIGNAL_METERS = 5;

export function drawStopMarkers(g: Graphics, s: GameState) {
  for (const marker of s.network.stopMarkers ?? []) {
    if (!marker.board) continue;
    const geometry = s.network.edges[marker.position.edgeId].geometry,
      distance = boardDistance(s, marker, geometry),
      axis = sample(geometry, distance);
    if (marker.kind === 'bufferStop') {
      drawBufferStop(g, geometry, marker.position.direction, axis.angle);
      continue;
    }
    const p = offsetSample(geometry, distance, 3.2 * marker.position.direction);
    g.moveTo(axis.x + (p.x - axis.x) * 0.55, axis.y + (p.y - axis.y) * 0.55)
      .lineTo(p.x, p.y)
      .stroke({ color: 0x3d433a, width: 0.18 });
    if (marker.kind === 'stop') drawStopBoard(g, p);
    else drawShuntingStopBoard(g, p);
  }
}

function boardDistance(
  s: GameState,
  marker: StopMarker,
  geometry: TrackGeometry,
) {
  const atSignal = s.network.signals.some(
    (sig) =>
      sig.kind !== 'distant' &&
      sig.position.edgeId === marker.position.edgeId &&
      Math.abs(sig.position.distance - marker.position.distance) < 3,
  );
  const shift = atSignal
    ? BOARD_SHIFT_AT_SIGNAL_METERS * marker.position.direction
    : 0;
  return Math.min(
    geometry.length,
    Math.max(0, marker.position.distance - shift),
  );
}

function drawBufferStop(
  g: Graphics,
  geometry: TrackGeometry,
  direction: number,
  axisAngle: number,
) {
  const end = direction === 1 ? geometry.length : 0,
    e = sample(geometry, end),
    angle = axisAngle + (direction === 1 ? 0 : Math.PI),
    nx = -Math.sin(angle),
    ny = Math.cos(angle);
  g.moveTo(e.x - nx * 1.9, e.y - ny * 1.9)
    .lineTo(e.x + nx * 1.9, e.y + ny * 1.9)
    .stroke({ color: 0x4a3326, width: 1.1 });
  g.moveTo(e.x - nx * 1.9, e.y - ny * 1.9)
    .lineTo(e.x + nx * 1.9, e.y + ny * 1.9)
    .stroke({ color: 0xb2905e, width: 0.35 });
  g.rect(e.x - 0.7, e.y - 0.7, 1.4, 1.4)
    .fill(0xf4f0dc)
    .rect(e.x - 0.5, e.y - 0.5, 1, 1)
    .fill(0xb23a2b);
}

function drawStopBoard(g: Graphics, p: Point) {
  g.rect(p.x - 0.8, p.y - 0.8, 1.6, 1.6)
    .fill(0xf7f4e6)
    .stroke({ color: 0x1f241f, width: 0.14 });
  g.moveTo(p.x - 0.4, p.y - 0.5)
    .lineTo(p.x - 0.4, p.y + 0.5)
    .moveTo(p.x + 0.4, p.y - 0.5)
    .lineTo(p.x + 0.4, p.y + 0.5)
    .moveTo(p.x - 0.4, p.y)
    .lineTo(p.x + 0.4, p.y)
    .stroke({ color: 0x1f241f, width: 0.16 });
}

function drawShuntingStopBoard(g: Graphics, p: Point) {
  g.rect(p.x - 0.8, p.y - 0.8, 1.6, 1.6)
    .fill(0xf7f4e6)
    .stroke({ color: 0x1f241f, width: 0.14 });
  g.moveTo(p.x - 0.62, p.y + 0.1)
    .arc(p.x, p.y + 0.1, 0.62, Math.PI, 0)
    .closePath()
    .fill(0x1f241f);
}
