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
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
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
    it('keeps halt horizontal and clear rising right even when the complete object is mirrored', () => {
      for (const yaw of [-Math.PI / 3, -Math.PI / 8, 0, Math.PI / 3])
        for (const mirrored of [false, true]) {
          const transform = (angle: number) => {
            const points = groundSignalFace(variant, angle, yaw, mirrored)[2]
              .points;
            const sign = mirrored ? -1 : 1;
            return {
              dx: (points[2] - points[0]) * sign,
              dy: points[3] - points[1],
            };
          };
          const halt = transform(0),
            clear = transform(GROUND_SIGNAL_CLEAR);
          expect(halt.dy).toBeCloseTo(0);
          expect(halt.dx).toBeGreaterThan(0);
          expect(clear.dx).toBeGreaterThan(0);
          expect(-clear.dy / clear.dx).toBeCloseTo(1);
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
