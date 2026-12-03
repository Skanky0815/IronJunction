import { expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import {
  BUFFER_STOP,
  bufferStopParts,
  bufferStopSetback,
} from '../../src/rendering/buffer-stop-model';
import { stopMarkerPlacement } from '../../src/rendering/stop-markers';
import { createWorld } from '../../src/simulation/world';
import { sample } from '../../src/simulation/geometry';

it('keeps the contact plane fixed and both frame feet on the track gauge at every yaw', () => {
  for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2, 0.63]) {
    const parts = bufferStopParts(yaw);
    const contact = assemblyAnchor(parts, 'buffer-beam', 'contact')!;
    expect(contact).toEqual({ x: 0, y: 0, z: BUFFER_STOP.contactHeight });
    const left = assemblyAnchor(parts, 'rail-frame-left', 'rail')!;
    const right = assemblyAnchor(parts, 'rail-frame-right', 'rail')!;
    expect(Math.hypot(left.x - right.x, left.y - right.y)).toBeCloseTo(
      BUFFER_STOP.gauge,
    );
    expect(left.x * -Math.sin(yaw) + left.y * Math.cos(yaw)).toBeCloseTo(
      BUFFER_STOP.rearFoot,
    );
  }
});

it('removes only the sign module for the bare variant', () => {
  const all = bufferStopParts(0);
  const bare = bufferStopParts(0, false);
  expect(all.filter((p) => !p.id.startsWith('buffer-board-'))).toEqual(bare);
  expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
  expect(all.find((p) => p.id === 'buffer-board-post')?.position.z).toBe(0.65);
});

it('faces into the usable track at each existing buffer stop and preserves the stopping clearance', () => {
  const { network } = createWorld();
  for (const marker of network.stopMarkers.filter(
    (m) => m.kind === 'bufferStop',
  )) {
    const placement = stopMarkerPlacement(network, marker);
    const edge = network.edges[marker.position.edgeId];
    const yaw =
      placement.trackAngle + (marker.position.direction * Math.PI) / 2;
    const foot = assemblyAnchor(
      bufferStopParts(yaw),
      'rail-frame-left',
      'rail',
    )!;
    const axis = sample(
      edge.geometry,
      marker.position.direction === 1
        ? edge.geometry.length - bufferStopSetback()
        : bufferStopSetback(),
    );
    const along = foot.x * Math.cos(axis.angle) + foot.y * Math.sin(axis.angle);
    expect(along * marker.position.direction).toBeCloseTo(
      -BUFFER_STOP.rearFoot,
    );
    const distance = Math.hypot(
      axis.x - placement.ground.x,
      axis.y - placement.ground.y,
    );
    expect(distance).toBeCloseTo(0);
    const margin =
      marker.position.direction === 1
        ? edge.geometry.length - marker.position.distance
        : marker.position.distance;
    expect(margin - bufferStopSetback()).toBeGreaterThan(
      BUFFER_STOP.approachFoot,
    );
    expect(bufferStopSetback() + BUFFER_STOP.rearFoot).toBeCloseTo(
      BUFFER_STOP.endRailClearance,
    );
  }
});
