import { TRACK_BED_WIDTH } from './track-style';
import { Container, Graphics } from 'pixi.js';
import type { Network, StopMarker, TrackGeometry } from '../shared/types';
import { offsetSample, sample } from '../simulation/geometry';
import type { MaterialPalette } from './coal-materials';
import { createStaticBoard } from './static-board-drawing';
import { boardDisplayYaw } from './static-board-model';
import type { BoardKind } from './static-board-model';

const BOARD_SHIFT_AT_SIGNAL_METERS = 5;

export function stopMarkerPlacement(network: Network, marker: StopMarker) {
  const geometry = network.edges[marker.position.edgeId].geometry,
    direction = marker.position.direction,
    buffer = marker.kind === 'bufferStop',
    distance = buffer
      ? direction === 1
        ? geometry.length
        : 0
      : boardDistance(network, marker, geometry),
    axis = sample(geometry, distance),
    ground = buffer
      ? axis
      : offsetSample(geometry, distance, (TRACK_BED_WIDTH / 2) * direction);
  return {
    id: marker.id,
    kind: (buffer ? 'halt' : marker.kind) as BoardKind,
    ground: { x: ground.x, y: ground.y },
    yaw: boardDisplayYaw(axis.angle),
    mirrored: direction === 1,
    trackAngle: axis.angle,
    buffer,
  };
}

function boardDistance(
  network: Network,
  marker: StopMarker,
  geometry: TrackGeometry,
) {
  const atSignal = network.signals.some(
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

export function createStopMarkerArtwork(
  network: Network,
  materials: MaterialPalette = {},
) {
  const root = new Container({ eventMode: 'none', interactiveChildren: false });
  for (const marker of network.stopMarkers ?? []) {
    if (!marker.board) continue;
    root.addChild(
      createStopMarkerObject(stopMarkerPlacement(network, marker), materials),
    );
  }
  return root;
}

export function createStopMarkerObject(
  placement: ReturnType<typeof stopMarkerPlacement>,
  materials: MaterialPalette = {},
) {
  const object = new Container();
  const board = createStaticBoard(
    placement.kind,
    placement.yaw,
    materials,
    placement.mirrored,
  );
  board.scale.x = placement.mirrored ? -1 : 1;
  object.addChild(board);
  object.label = placement.id;
  object.position.set(placement.ground.x, placement.ground.y);
  if (placement.buffer) object.addChildAt(bufferBeam(placement.trackAngle), 0);
  return object;
}

function bufferBeam(angle: number) {
  const g = new Graphics(),
    nx = -Math.sin(angle),
    ny = Math.cos(angle);
  g.moveTo(-nx * 1.9, -ny * 1.9)
    .lineTo(nx * 1.9, ny * 1.9)
    .stroke({ color: 0x4a3326, width: 1.1 });
  g.moveTo(-nx * 1.9, -ny * 1.9)
    .lineTo(nx * 1.9, ny * 1.9)
    .stroke({ color: 0xb2905e, width: 0.35 });
  return g;
}
