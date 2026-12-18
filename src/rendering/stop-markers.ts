import { heightAt } from '../simulation/track-height';
import { gpuLift } from './gpu/gpu-routing';
import { BED_TOP, RAIL_LEVEL } from './track-style';
import { TRACK_BED_WIDTH } from './track-style';
import { Container } from './scene';
import { createBufferStop } from './buffer-stop-drawing';
import { bufferStopSetback } from './buffer-stop-model';
import type { Network, StopMarker, TrackGeometry } from '../shared/types';
import { offsetSample, sample } from '../simulation/geometry';
import type { MaterialPalette } from './coal-materials';
import { createStaticBoard } from './static-board-drawing';
import { signalWorldYaw, signalTravelAngle } from './signal-placement';
import type { BoardKind } from './static-board-model';

const BOARD_SHIFT_AT_SIGNAL_METERS = 5;

export function stopMarkerPlacement(network: Network, marker: StopMarker) {
  const geometry = network.edges[marker.position.edgeId].geometry,
    direction = marker.position.direction,
    buffer = marker.kind === 'bufferStop',
    distance = buffer
      ? bufferDistance(geometry.length, direction)
      : boardDistance(network, marker, geometry),
    axis = sample(geometry, distance),
    ground = buffer
      ? axis
      : offsetSample(geometry, distance, (TRACK_BED_WIDTH / 2) * direction);
  return {
    height: heightAt(geometry, distance),
    id: marker.id,
    kind: (buffer ? 'halt' : marker.kind) as BoardKind,
    ground: { x: ground.x, y: ground.y },
    yaw: signalWorldYaw(signalTravelAngle(axis.angle, direction)),
    mirrored: false,
    facing: direction === 1,
    trackAngle: axis.angle,
    buffer,
  };
}

function bufferDistance(length: number, direction: 1 | -1) {
  const setback = Math.min(length, bufferStopSetback());
  return direction === 1 ? length - setback : setback;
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
  const root = new Container();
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
  if (placement.buffer) {
    const yaw =
      placement.trackAngle + ((placement.facing ? 1 : -1) * Math.PI) / 2;
    const buffer = gpuLift(RAIL_LEVEL + placement.height, () =>
      createBufferStop(yaw, materials),
    );
    buffer.label = placement.id;
    buffer.position.set(placement.ground.x, placement.ground.y);
    return buffer;
  }
  const object = new Container();
  const board = gpuLift(BED_TOP + placement.height, () =>
    createStaticBoard(
      placement.kind,
      placement.yaw,
      materials,
      placement.mirrored,
    ),
  );
  object.addChild(board);
  object.label = placement.id;
  object.position.set(placement.ground.x, placement.ground.y);
  return object;
}
