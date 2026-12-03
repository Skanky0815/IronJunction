import { expect, it } from 'vitest';
import { bufferStopSetback } from '../../src/rendering/buffer-stop-model';
import { createWorld } from '../../src/simulation/world';
import {
  composite,
  line,
  circularArc,
  sample,
} from '../../src/simulation/geometry';
import {
  createStopMarkerArtwork,
  stopMarkerPlacement,
} from '../../src/rendering/stop-markers';
import {
  BOARD_DISPLAY_YAW,
  boardDisplayYaw,
  boardFrontVisible,
} from '../../src/rendering/static-board-model';
import { layoutKey } from '../../src/rendering/world-view-mount';
import type { Network, StopMarker } from '../../src/shared/types';

const marker = (
  kind: StopMarker['kind'],
  direction: 1 | -1 = 1,
): StopMarker => ({
  id: 'test',
  name: 'Test',
  kind,
  board: true,
  position: { edgeId: 'lab', distance: 10, direction },
});
function fixture(curved = false): Network {
  const { network } = createWorld();
  const geometry = composite(
    curved
      ? circularArc({ x: 0, y: 100 }, 100, -Math.PI / 2, Math.PI / 4)
      : [line({ x: 0, y: 0 }, { x: 100, y: 0 })],
  );
  return {
    ...network,
    signals: [],
    edges: { lab: { ...network.edges.g1, geometry } },
  };
}

it('keeps the approved oblique view in both directions and the mast ground anchor beside curves', () => {
  for (const curved of [false, true]) {
    const network = fixture(curved),
      axis = sample(network.edges.lab.geometry, 10);
    for (const direction of [1, -1] as const) {
      const p = stopMarkerPlacement(network, marker('stop', direction));
      expect(Math.hypot(p.ground.x - axis.x, p.ground.y - axis.y)).toBeCloseTo(
        2.2,
      );
      expect(p.mirrored).toBe(direction === 1);
      const relative = p.yaw - axis.angle;
      expect(Math.cos(relative)).toBeCloseTo(Math.cos(BOARD_DISPLAY_YAW));
      expect(Math.abs(Math.cos(relative))).toBeGreaterThan(0.9);
      expect(Math.sin(relative)).toBeCloseTo(Math.sin(BOARD_DISPLAY_YAW));
    }
  }
});

it('keeps the existing five meter signal clearance and clamps it to the track', () => {
  const network = fixture(),
    m = marker('shuntLimit');
  network.signals = [
    { ...createWorld().network.signals[0], position: m.position },
  ];
  expect(stopMarkerPlacement(network, m).ground.x).toBeCloseTo(5);
  m.position.distance = 2;
  network.signals[0].position = { ...m.position };
  expect(stopMarkerPlacement(network, m).ground.x).toBeCloseTo(0);
});

it('sets buffer stops back from either track end and filters invisible boards', () => {
  const network = fixture();
  for (const direction of [1, -1] as const) {
    const m = marker('bufferStop', direction),
      p = stopMarkerPlacement(network, m);
    expect(p.kind).toBe('halt');
    expect(p.ground.x).toBeCloseTo(
      direction === 1 ? 100 - bufferStopSetback() : bufferStopSetback(),
    );
    expect(p.ground.y).toBeCloseTo(0);
  }
  network.stopMarkers = [
    marker('stop'),
    { ...marker('shuntLimit'), board: false },
  ];
  const root = createStopMarkerArtwork(network);
  expect(root.children.map((c) => c.label)).toEqual(['test']);
  root.destroy({ children: true, context: true });
});

it('rebuilds static artwork when marker positions or visibility change', () => {
  const network = fixture(),
    before = layoutKey(network);
  network.stopMarkers = [marker('stop')];
  expect(layoutKey(network)).not.toBe(before);
  const placed = layoutKey(network);
  network.stopMarkers[0].position.direction = -1;
  expect(layoutKey(network)).not.toBe(placed);
});

it('keeps the lettering facing the camera on all track angles without a collapsed edge view', () => {
  for (let degree = -360; degree <= 360; degree += 5) {
    const yaw = boardDisplayYaw((degree * Math.PI) / 180);
    expect(boardFrontVisible(yaw)).toBe(true);
    expect(Math.cos(yaw)).toBeGreaterThanOrEqual(0.5);
  }
});

it('mirrors the complete opposite-direction board around its fixed ground anchor', () => {
  const network = fixture();
  const a = createStopMarkerArtwork({
    ...network,
    stopMarkers: [marker('stop', 1)],
  });
  const b = createStopMarkerArtwork({
    ...network,
    stopMarkers: [marker('stop', -1)],
  });
  a.children[0].position.set(0, 0);
  b.children[0].position.set(0, 0);
  const first = a.children[0].children[0],
    second = b.children[0].children[0];
  const front = first.getBounds(),
    reverse = second.getBounds();
  expect(reverse.minX).toBeCloseTo(-front.maxX);
  expect(reverse.maxX).toBeCloseTo(-front.minX);
  expect(reverse.minY).toBeCloseTo(front.minY);
  expect(reverse.maxY).toBeCloseTo(front.maxY);
  a.destroy({ children: true, context: true });
  b.destroy({ children: true, context: true });
});
