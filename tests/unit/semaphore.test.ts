import { expect, it, vi } from 'vitest';
import { Container } from 'pixi.js';
import {
  semaphoreStructure,
  turnSignalParts,
  SEMAPHORE_PIVOTS,
  SEMAPHORE_LAMP,
} from '../../src/rendering/semaphore-model';
import {
  semaphoreArmAngles,
  semaphoreMovingParts,
  SEMAPHORE_DURATION,
} from '../../src/rendering/semaphore-arms';
import {
  semaphoreMotion,
  advanceSemaphore,
} from '../../src/rendering/semaphore-motion';
import { semaphoreHead } from '../../src/rendering/semaphore-projection';
import { drawSemaphoreSignal } from '../../src/rendering/semaphore-scene';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import {
  mainSignalPlacement,
  signalHeadPoint,
} from '../../src/rendering/signal-placement';
import { createWorld } from '../../src/simulation/world';
import { groundSignalPlacement } from '../../src/rendering/signal-placement';
import * as signalling from '../../src/simulation/signalling';
import type { SignalDrawing } from '../../src/rendering/ground-signal-scene';
it('richtet die Signalfront wie Rangiersignale aus und hält waagerechte und angehobene Flügel auf der Gleisaußenseite', () => {
  const n = createWorld().network;
  for (const signal of n.signals.filter((s) => s.kind === 'semaphore')) {
    const p = mainSignalPlacement(n, signal);
    const ground = groundSignalPlacement(n, signal);
    expect(p.yaw).toBe(ground.yaw);
    if (Math.cos(p.ground.angle) * signal.position.direction > 0)
      expect(p.mirrored).toBe(true);
    for (const angle of [0, Math.PI / 4]) {
      const parts = turnSignalParts(
        semaphoreMovingParts([angle]),
        p.yaw,
        p.wingSide,
      );
      const pivot = assemblyAnchor(parts, 'arm-1', 'pivot')!;
      const tip = assemblyAnchor(parts, 'arm-1', 'tip')!;
      const dx = (tip.x - pivot.x) * (p.mirrored ? -1 : 1),
        dy = tip.y - pivot.y;
      const outside =
        signal.position.direction *
        (-Math.sin(p.ground.angle) * dx + Math.cos(p.ground.angle) * dy);
      expect(outside, signal.id).toBeGreaterThan(0);
    }
  }
});
it('zeigt Bkw1 auf der umgekehrt angelegten Weststrecke wie A mit dem Flügel nach Osten', () => {
  const n = createWorld().network;
  for (const id of ['A', 'Bkw1', 'V']) {
    const signal = n.signals.find((s) => s.id === id)!;
    const p = mainSignalPlacement(n, signal);
    const parts = turnSignalParts(semaphoreMovingParts([0]), p.yaw, p.wingSide);
    const pivot = assemblyAnchor(parts, 'arm-1', 'pivot')!;
    const tip = assemblyAnchor(parts, 'arm-1', 'tip')!;
    expect((tip.x - pivot.x) * (p.mirrored ? -1 : 1), id).toBeGreaterThan(0);
  }
});
it('keeps the approved metric mast height, tapered white cap and shared pivots for both forms and directions', () => {
  for (const arms of [1, 2] as const)
    for (const yaw of [-Math.PI / 3, 0, Math.PI / 3]) {
      const parts = turnSignalParts(semaphoreStructure(arms), yaw);
      expect(assemblyAnchor(parts, 'lattice-mast', 'upperPivot')!.z).toBe(
        SEMAPHORE_PIVOTS[0],
      );
      const points = assemblyFaces(parts).flatMap((f) => f.points);
      expect(points.every((p) => [p.x, p.y, p.z].every(Number.isFinite))).toBe(
        true,
      );
      expect(Math.max(...points.map((p) => p.z))).toBeCloseTo(8.92);
      expect(parts.find((p) => p.id === 'climbing-pole')!.shapes.length).toBe(
        34,
      );
      const cap = parts.find((p) => p.id === 'mast-cap')!;
      expect(
        cap.shapes.every((s) => s.color === 0xeee9db || s.color === 0xf0ebdf),
      ).toBe(true);
    }
});
it('uses the upward lower rest position, the single raised upper arm and two raised arms as distinct targets', () => {
  expect(semaphoreArmAngles(2, 'halt', null)).toEqual([0, Math.PI / 2]);
  expect(semaphoreArmAngles(2, 'proceed', null)).toEqual([
    Math.PI / 4,
    Math.PI / 2,
  ]);
  expect(semaphoreArmAngles(2, 'diverging', null)).toEqual([
    Math.PI / 4,
    Math.PI / 4,
  ]);
  expect(semaphoreArmAngles(1, 'halt', null)).toEqual([0]);
});
it('aligns the moving halt and clear lenses with the same fixed lantern aperture', () => {
  const center = (angle: number, index: number) => {
    const part = semaphoreMovingParts([angle]).find(
      (p) => p.id === 'spectacle-1',
    )!;
    const shape = part.shapes[index];
    if (shape.kind !== 'surface') throw Error('Expected lens surface');
    return shape.points.reduce(
      (sum, p) => ({
        x: sum.x + p.x / shape.points.length,
        z: sum.z + p.z / shape.points.length,
      }),
      { x: 0, z: 0 },
    );
  };
  for (const [angle, index] of [
    [0, 5],
    [Math.PI / 4, 8],
  ]) {
    const p = center(angle, index);
    expect(p.x).toBeCloseTo(SEMAPHORE_LAMP.x);
    expect(p.z).toBeCloseTo(SEMAPHORE_PIVOTS[0] + SEMAPHORE_LAMP.z);
  }
});
it('lets the lower arm follow after the upper starts, settles exactly and reverses without jumps', () => {
  const motion = semaphoreMotion(2, 'halt');
  advanceSemaphore(motion, 'diverging', 0.1);
  expect(motion.angles[0]).toBeGreaterThan(0);
  expect(motion.angles[1]).toBe(Math.PI / 2);
  advanceSemaphore(motion, 'diverging', 0.1);
  expect(motion.angles[1]).toBe(Math.PI / 2);
  advanceSemaphore(motion, 'diverging', 0.1);
  expect(motion.angles[1]).toBeLessThan(Math.PI / 2);
  const before = [...motion.angles];
  advanceSemaphore(motion, 'halt', 0);
  expect(motion.angles).toEqual(before);
  advanceSemaphore(motion, 'diverging', 0, true);
  expect(motion.angles).toEqual([Math.PI / 4, Math.PI / 4]);
  const settling = semaphoreMotion(2, 'halt');
  for (let i = 0; i < 16; i++) advanceSemaphore(settling, 'diverging', 0.1);
  expect(settling.elapsed).toBe(SEMAPHORE_DURATION);
  expect(settling.angles).toEqual([Math.PI / 4, Math.PI / 4]);
});
it('uses the exact projected main signal pivot for selection on all map directions', () => {
  const { network } = createWorld();
  for (const signal of network.signals.filter((s) => s.kind === 'semaphore')) {
    const p = mainSignalPlacement(network, signal),
      head = semaphoreHead(p.yaw, p.mirrored);
    expect(signalHeadPoint(network, signal)).toEqual({
      x: p.ground.x + head.x,
      y: p.ground.y + head.y,
    });
  }
});
it('sleeps at rest, snaps paused states and catches up after offscreen changes', () => {
  const s = createWorld(),
    signal = s.network.signals.find((v) => v.id === 'A')!,
    root = new Container(),
    drawing: SignalDrawing = new Map();
  const aspect = vi.spyOn(signalling, 'signalAspect').mockReturnValue('halt');
  expect(drawSemaphoreSignal(s, signal, root, drawing, 0, {})).toBe(true);
  const paint = vi.spyOn(drawing.get('A')!.semaphore!.drawable, 'paint');
  expect(drawSemaphoreSignal(s, signal, root, drawing, 0, {})).toBe(false);
  expect(paint).not.toHaveBeenCalled();
  aspect.mockReturnValue('diverging');
  s.paused = false;
  drawSemaphoreSignal(s, signal, root, drawing, 0.1, {});
  expect(drawing.get('A')!.semaphore!.motion.angles[1]).toBe(Math.PI / 2);
  s.paused = true;
  drawSemaphoreSignal(s, signal, root, drawing, 0, {});
  expect(drawing.get('A')!.semaphore!.motion.angles).toEqual([
    Math.PI / 4,
    Math.PI / 4,
  ]);
  aspect.mockReturnValue('halt');
  drawSemaphoreSignal(s, signal, root, drawing, 0, {
    view: { scale: 1, tx: -100000, ty: 0 },
    viewport: { clientWidth: 1000, clientHeight: 800 },
  });
  expect(drawing.get('A')!.graphic.visible).toBe(false);
  expect(drawSemaphoreSignal(s, signal, root, drawing, 0, {})).toBe(true);
  expect(drawing.get('A')!.semaphore!.motion.angles).toEqual([0, Math.PI / 2]);
  aspect.mockRestore();
  root.destroy({ children: true, context: true });
});

it('has no opaque red backing behind the white end disc at halt or clear', () => {
  for (const angle of [0, Math.PI / 4]) {
    const arm = semaphoreMovingParts([angle]).find((p) => p.id === 'arm-1')!;
    const center = {
      x: 1.78 * Math.cos(angle),
      z: SEMAPHORE_PIVOTS[0] + 1.78 * Math.sin(angle),
    };
    const faces = arm.shapes.filter((s) => s.kind === 'surface');
    expect(
      faces
        .filter((s) => s.color === 0x9d4435)
        .some((s) => inside(s.points, center)),
    ).toBe(false);
    for (const x of [-0.16, 0, 0.16])
      for (const z of [-0.1, 0, 0.1]) {
        const p = {
          x: center.x + x * Math.cos(angle) - z * Math.sin(angle),
          z: center.z + x * Math.sin(angle) + z * Math.cos(angle),
        };
        expect(
          faces
            .filter((s) => s.color === 0x9d4435)
            .some((s) => inside(s.points, p)),
        ).toBe(false);
      }

    expect(
      faces
        .filter((s) => s.color === 0xe6e0d0)
        .some((s) => inside(s.points, center)),
    ).toBe(true);
  }
});
function inside(
  points: { x: number; z: number }[],
  p: { x: number; z: number },
) {
  let result = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i],
      b = points[j];
    if (
      a.z > p.z !== b.z > p.z &&
      p.x < ((b.x - a.x) * (p.z - a.z)) / (b.z - a.z) + a.x
    )
      result = !result;
  }
  return result;
}
