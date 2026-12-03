import { sample } from '../../src/simulation/geometry';
import { TRACK_BED_WIDTH } from '../../src/rendering/track-style';
import { describe, expect, it, vi } from 'vitest';
import { Container } from 'pixi.js';
import {
  groundSignalAssembly,
  groundSignalParts,
  groundSignalFace,
  groundSignalVariant,
  GROUND_SIGNAL_SPECS,
  groundSignalHead,
} from '../../src/rendering/ground-signal-model';
import {
  assemblyAnchor,
  project,
  transform,
  point,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  groundSignalAngle,
  groundSignalMotion,
  advanceGroundSignal,
  GROUND_SIGNAL_CLEAR,
  GROUND_SIGNAL_DURATION,
} from '../../src/rendering/ground-signal-motion';
import { drawGroundSignal } from '../../src/rendering/ground-signal-scene';
import type { SignalDrawing } from '../../src/rendering/ground-signal-scene';
import { createWorld } from '../../src/simulation/world';
import * as signalling from '../../src/simulation/signalling';
import {
  signalPoint,
  signalDisplayDistance,
  signalHeadPoint,
  groundSignalPlacement,
} from '../../src/rendering/signal-placement';

for (const variant of ['low', 'mast'] as const)
  describe(variant, () => {
    it('shares stable modular anchors, a finite housing and the declared metric height', () => {
      const assembly = groundSignalAssembly(variant);
      expect(new Set(assembly.parts.map((p) => p.id)).size).toBe(
        assembly.parts.length,
      );
      for (const yaw of [-Math.PI / 3, 0, Math.PI / 3]) {
        const parts = groundSignalParts(variant, yaw);
        expect(assemblyAnchor(parts, 'foot', 'ground')).toEqual({
          x: 0,
          y: 0,
          z: 0,
        });
        expect(assemblyAnchor(parts, 'housing', 'blade')!.z).toBe(
          GROUND_SIGNAL_SPECS[variant].center,
        );
        const points = assemblyFaces(parts).flatMap((f) => f.points);
        expect(
          points.every((p) => [p.x, p.y, p.z].every(Number.isFinite)),
        ).toBe(true);
        expect(Math.max(...points.map((p) => p.z))).toBeCloseTo(
          GROUND_SIGNAL_SPECS[variant].top,
        );
      }
    });
    it('projects the aperture and rotating blade in the same vertical plane as the housing', () => {
      const z = GROUND_SIGNAL_SPECS[variant].center;
      for (const yaw of [-Math.PI / 3, -Math.PI / 8, 0, Math.PI / 3])
        for (const mirrored of [false, true]) {
          const projected = (x: number, height: number) => {
            const p = project(transform(point(x, 0.147, height), point(), yaw));
            return [p.x, p.y];
          };
          for (const angle of [0, GROUND_SIGNAL_CLEAR, 0.3]) {
            const face = groundSignalFace(variant, angle, yaw, mirrored);
            expect(face[0].points.slice(0, 2)).toEqual(projected(0.3, z));
            expect(face[0].points[24]).toBeCloseTo(projected(0, z + 0.3)[0]);
            expect(face[0].points[25]).toBeCloseTo(projected(0, z + 0.3)[1]);
            const a = -0.263 * Math.cos(angle) + 0.046 * Math.sin(angle);
            const h = -0.263 * Math.sin(angle) - 0.046 * Math.cos(angle);
            const expected = projected(mirrored ? -a : a, z + h);
            expect(face[2].points[0]).toBeCloseTo(expected[0]);
            expect(face[2].points[1]).toBeCloseTo(expected[1]);
          }
        }
    });
  });
it('settles exactly, wobbles only slightly, and carries a reversal continuously from the current blade angle', () => {
  for (const target of [0, GROUND_SIGNAL_CLEAR]) {
    const from = target ? 0 : GROUND_SIGNAL_CLEAR;
    const tail = Array.from({ length: 61 }, (_, i) =>
      groundSignalAngle(from, target, 0.7 + i / 100),
    );
    expect(tail.some((a) => a > target)).toBe(true);
    expect(tail.some((a) => a < target)).toBe(true);
    expect(Math.max(...tail.map((a) => Math.abs(a - target)))).toBeLessThan(
      0.018,
    );
    expect(groundSignalAngle(from, target, GROUND_SIGNAL_DURATION)).toBe(
      target,
    );
  }
  const motion = groundSignalMotion(false);
  advanceGroundSignal(motion, true, 0.1);
  const before = motion.angle;
  advanceGroundSignal(motion, false, 0);
  expect(motion.angle).toBe(before);
  expect(advanceGroundSignal(motion, true, 0, true).angle).toBe(
    GROUND_SIGNAL_CLEAR,
  );
});
it('mounts both variants, snaps on pause, sleeps at rest and catches up after offscreen changes', () => {
  const state = createWorld(),
    signal = state.network.signals.find((s) => s.id === 'SpI')!;
  const aspect = vi.spyOn(signalling, 'signalAspect').mockReturnValue('halt');
  const root = new Container(),
    drawing: SignalDrawing = new Map();
  const options = {
    view: { scale: 1, tx: -700, ty: -200 },
    viewport: { clientWidth: 1000, clientHeight: 800 },
  };
  expect(drawGroundSignal(state, signal, root, drawing, 0.02, options)).toBe(
    true,
  );
  expect(drawGroundSignal(state, signal, root, drawing, 0.02, options)).toBe(
    false,
  );
  state.paused = false;
  aspect.mockReturnValue('proceed');
  expect(drawGroundSignal(state, signal, root, drawing, 0.1, options)).toBe(
    true,
  );
  expect(drawing.get('SpI')!.ground!.motion.angle).toBeLessThan(
    GROUND_SIGNAL_CLEAR,
  );
  state.paused = true;
  drawGroundSignal(state, signal, root, drawing, 0, options);
  expect(drawing.get('SpI')!.ground!.motion.angle).toBe(GROUND_SIGNAL_CLEAR);
  aspect.mockReturnValue('halt');
  const nearTop = {
    ...options,
    view: {
      scale: 1,
      tx: -700,
      ty: -groundSignalPlacement(state.network, signal).ground.y - 0.1,
    },
  };
  drawGroundSignal(state, signal, root, drawing, 0, nearTop);
  expect(drawing.get('SpI')!.graphic.visible).toBe(true);
  const hidden = { ...options, view: { scale: 1, tx: -100000, ty: 0 } };
  drawGroundSignal(state, signal, root, drawing, 0.1, hidden);
  expect(drawing.get('SpI')!.graphic.visible).toBe(false);
  expect(drawGroundSignal(state, signal, root, drawing, 0, options)).toBe(true);
  expect(drawing.get('SpI')!.ground!.motion.angle).toBe(0);
  expect(groundSignalVariant({ id: 'SpS' })).toBe('low');
  expect(groundSignalVariant({ id: 'SpI' })).toBe('low');
  expect(groundSignalVariant({ id: 'Sp2w' })).toBe('mast');
  root.destroy({ children: true, context: true });
  aspect.mockRestore();
});
it('uses the exact projected lamp anchor for picking in either direction and on curves', () => {
  const state = createWorld();
  for (const signal of state.network.signals.filter(
    (s) => s.kind === 'ground',
  )) {
    const p = groundSignalPlacement(state.network, signal);
    const head = groundSignalHead(p.variant, p.yaw, p.mirrored);
    const pick = signalHeadPoint(state.network, signal);
    expect(pick).toEqual({ x: p.ground.x + head.x, y: p.ground.y + head.y });
  }
});

it('places ground signal feet at the ballast edge on either side while keeping the distant offset', () => {
  const { network } = createWorld();
  for (const signal of network.signals)
    for (const direction of [-1, 1] as const) {
      const placed = { ...signal, position: { ...signal.position, direction } };
      const geometry = network.edges[signal.position.edgeId].geometry;
      const axis = sample(geometry, signalDisplayDistance(network, placed));
      const p = signalPoint(network, placed);
      const dx = p.x - axis.x,
        dy = p.y - axis.y;
      const offset = signal.kind === 'distant' ? 4 : TRACK_BED_WIDTH / 2;
      expect(Math.hypot(dx, dy)).toBeCloseTo(offset);
      expect(
        dx * -Math.sin(axis.angle) + dy * Math.cos(axis.angle),
      ).toBeCloseTo(offset * direction);
      expect(groundSignalPlacement(network, placed).ground).toEqual(p);
    }
});

it('mirrors dwarf signals at southern turnout branches while retaining the northern branch and mast orientations', () => {
  const { network } = createWorld();
  for (const id of ['SpD', 'SpM', 'SpS', 'SpI']) {
    const signal = network.signals.find((s) => s.id === id)!;
    const placement = groundSignalPlacement(network, signal);
    expect(placement.mirrored).toBe(id !== 'SpS');
    const opposite = {
      ...signal,
      position: { ...signal.position, direction: 1 as const },
    };
    expect(groundSignalPlacement(network, opposite).mirrored).toBe(
      signal.position.direction === 1
        ? placement.mirrored
        : !placement.mirrored,
    );
  }
});

it('shows linked shunting signals one metre before their main signal without changing operational positions', () => {
  const { network } = createWorld();
  const before = JSON.stringify(network.signals);
  const pairs = [
    ['SpW', 'A'],
    ['SpO', 'F'],
    ['SpDw', 'B'],
    ['Sp1o', 'P1'],
    ['Sp1w', 'Q1'],
  ];
  for (const [id, mainId] of pairs) {
    const shunt = network.signals.find((s) => s.id === id)!,
      main = network.signals.find((s) => s.id === mainId)!;
    expect(
      (main.position.distance - signalDisplayDistance(network, shunt)) *
        shunt.position.direction,
    ).toBe(1);
    expect(signalDisplayDistance(network, main)).toBe(main.position.distance);
    const reverse = {
      ...shunt,
      position: {
        ...shunt.position,
        direction: -shunt.position.direction as 1 | -1,
      },
    };
    expect(signalDisplayDistance(network, reverse)).toBe(
      shunt.position.distance,
    );
  }
  expect(JSON.stringify(network.signals)).toBe(before);
  const independent = network.signals.find((s) => s.id === 'SpI')!;
  expect(signalDisplayDistance(network, independent)).toBe(
    independent.position.distance,
  );
});
