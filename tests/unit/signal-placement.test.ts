import { expect, it, vi } from 'vitest';
import { Container } from 'pixi.js';
import { createWorld } from '../../src/simulation/world';
import { composite } from '../../src/simulation/geometry';
import {
  OPPOSED_SIGNAL_GAP,
  SIGNAL_MAX_YAW,
  signalDisplayDistance,
  signalDisplayYaw,
  signalHeadPoint,
  signalPoint,
  signalPose,
} from '../../src/rendering/signal-placement';
import { drawSignals } from '../../src/rendering/signals';
import type { SignalDrawing } from '../../src/rendering/ground-signal-scene';
import * as signalling from '../../src/simulation/signalling';
import type { Cubic, Network } from '../../src/shared/types';

function reversedEdge(network: Network, edgeId: string): Network {
  const edge = network.edges[edgeId],
    geometry = composite(
      edge.geometry.segments.toReversed().map((s) => s.toReversed() as Cubic),
    );
  return {
    ...network,
    edges: {
      ...network.edges,
      [edgeId]: { ...edge, from: edge.to, to: edge.from, geometry },
    },
    signals: network.signals.map((s) =>
      s.position.edgeId === edgeId
        ? {
            ...s,
            position: {
              edgeId,
              distance: geometry.length - s.position.distance,
              direction: s.position.direction === 1 ? -1 : 1,
            },
          }
        : s,
    ),
  };
}

it('keeps the displayed placement when the same edge is stored in reverse', () => {
  const network = createWorld().network;
  for (const edgeId of new Set(network.signals.map((s) => s.position.edgeId))) {
    const reversed = reversedEdge(network, edgeId);
    for (const signal of network.signals.filter(
      (s) => s.position.edgeId === edgeId,
    )) {
      const a = signalPose(network, signal),
        b = signalPose(
          reversed,
          reversed.signals.find((s) => s.id === signal.id)!,
        );
      expect(b.ground.x, signal.id).toBeCloseTo(a.ground.x, 1);
      expect(b.ground.y, signal.id).toBeCloseTo(a.ground.y, 1);
      expect(b.yaw, signal.id).toBeCloseTo(a.yaw, 2);
    }
  }
});

it('turns every signal front towards the approaching train on straight, oblique and curved track', () => {
  for (let degrees = -180; degrees < 180; degrees += 5) {
    const travel = (degrees * Math.PI) / 180,
      yaw = signalDisplayYaw(travel);
    expect(Math.abs(yaw)).toBeLessThanOrEqual(SIGNAL_MAX_YAW);
    if (Math.abs(Math.cos(travel)) > 0.01)
      expect(-Math.sin(yaw) * Math.cos(travel)).toBeLessThanOrEqual(0);
  }
  expect(signalDisplayYaw(0)).toBeCloseTo(Math.PI / 8);
  expect(signalDisplayYaw(Math.PI)).toBeCloseTo(-Math.PI / 8);
  expect(signalDisplayYaw(-Math.PI / 2)).toBe(0);
  const { network } = createWorld();
  for (const signal of network.signals) {
    const pose = signalPose(network, signal);
    expect(pose.yaw, signal.id).toBe(signalDisplayYaw(pose.travel));
  }
  const yaw = (id: string) =>
    signalPose(
      network,
      network.signals.find((s) => s.id === id)!,
    ).yaw;
  expect(yaw('Bkw1')).toBeCloseTo(yaw('A'), 1);
  expect(yaw('Bkw2')).toBeCloseTo(yaw('N'), 1);
  expect(yaw('V')).toBeCloseTo(yaw('A'), 1);
});

it('separates opposed block signals graphically in their travel direction while keeping operational positions', () => {
  const { network } = createWorld();
  const before = JSON.stringify(network.signals);
  for (const [a, b] of [
    ['Bkw1', 'Bkw2'],
    ['Bk1', 'Bk2'],
  ]) {
    for (const id of [a, b]) {
      const signal = network.signals.find((s) => s.id === id)!;
      const shift =
        (signalDisplayDistance(network, signal) - signal.position.distance) *
        signal.position.direction;
      expect(shift, id).toBeCloseTo(OPPOSED_SIGNAL_GAP / 2);
      expect(signalPoint(network, signal)).toBe(
        signalPose(network, signal).ground,
      );
    }
    const [p, q] = [a, b].map((id) =>
      signalHeadPoint(
        network,
        network.signals.find((s) => s.id === id)!,
      ),
    );
    expect(Math.abs(p.x - q.x)).toBeGreaterThan(OPPOSED_SIGNAL_GAP / 2);
  }
  expect(JSON.stringify(network.signals)).toBe(before);
});

it('draws nearer signals over farther ones without mirroring any model', () => {
  const s = createWorld(),
    root = new Container({ sortableChildren: true }),
    drawing: SignalDrawing = new Map();
  const aspect = vi.spyOn(signalling, 'signalAspect').mockReturnValue('halt');
  drawSignals(s, root, null, drawing, 0, {});
  for (const signal of s.network.signals) {
    const graphic = drawing.get(signal.id)!.graphic;
    expect(graphic.zIndex).toBe(signalPose(s.network, signal).ground.y);
    expect(graphic.children[0].scale.x, signal.id).toBe(1);
  }
  const depth = (id: string) => drawing.get(id)!.graphic.zIndex;
  expect(depth('Bkw1')).toBeGreaterThan(depth('Bkw2'));
  expect(depth('Bk2')).toBeGreaterThan(depth('Bk1'));
  root.destroy({ children: true });
  aspect.mockRestore();
});
