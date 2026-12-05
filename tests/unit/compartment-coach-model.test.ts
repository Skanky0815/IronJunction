import { describe, expect, it } from 'vitest';
import { placedCoachParts } from '../../src/rendering/compartment-coach-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { coachVehicleBounds } from '../../src/rendering/compartment-coach-vehicle';
import type { CoachLivery } from '../../src/rendering/compartment-coach-spec';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import {
  wagonDepthY,
  WAGON_ART_DEPTH,
} from '../../src/rendering/wagon-depth-layout';

describe('Abteilwagenbaukasten', () => {
  it.each(['ab3', 'b3', 'bc3', 'c3', 'd3'] as CoachLivery[])(
    'keeps buffers, wheels and attachment points aligned for %s in both directions',
    (variant) => {
      const length = wagonClasses.find((c) => c.key === variant)!.length;
      for (const angle of [0, Math.PI / 7, Math.PI, Math.PI * 1.23]) {
        const parts = placedCoachParts(variant, angle, length);
        expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
        const a = assemblyAnchor(parts, 'coach', 'buffer:-1:1')!;
        const b = assemblyAnchor(parts, 'coach', 'buffer:1:1')!;
        expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(length, 8);
        expect(a.z).toBe(1.04);
        for (const axle of [0, 1, 2]) {
          const wheel = parts.find((p) => p.id === `coach:wheel:${axle}:1`)!;
          expect(wheel.shapes).toEqual(
            placedCoachParts(variant, 0).find((p) => p.id === wheel.id)!.shapes,
          );
        }
        const right = assemblyAnchor(parts, 'coach', 'shunterFrontRight')!;
        expect(
          -right.x * Math.sin(angle) + right.y * Math.cos(angle),
        ).toBeCloseTo(wagonDepthY(1.55, WAGON_ART_DEPTH));
        const rear = assemblyAnchor(parts, 'coach', 'shunterRearRight')!;
        expect(
          -rear.x * Math.sin(angle) + rear.y * Math.cos(angle),
        ).toBeCloseTo(-wagonDepthY(1.55, WAGON_ART_DEPTH));
        const bounds = coachVehicleBounds(angle, length);
        expect(a.x).toBeGreaterThanOrEqual(bounds.left);
        expect(b.x).toBeLessThanOrEqual(bounds.right);
      }
    },
  );

  it('keeps black continuous boards and distinct milk glass', () => {
    const parts = placedCoachParts('c3');
    for (const part of parts.filter((p) => p.id.includes('running-board'))) {
      expect(
        part.shapes.every((s) => s.color === 0x252a27 && !s.material),
      ).toBe(true);
    }
    expect(
      parts
        .flatMap((p) => p.shapes)
        .some((s) => s.material === 'coachFrostedGlass'),
    ).toBe(true);
  });
});

it('keeps one opaque toilet pane per side and smaller glazing inside moving doors', () => {
  const parts = placedCoachParts('c3');
  const panes = parts
    .flatMap((p) => p.shapes)
    .filter(
      (s) =>
        s.kind === 'box' &&
        s.material === 'coachFrostedGlass' &&
        s.size.z === 0.94,
    );
  expect(panes).toHaveLength(2);
  for (const pane of panes) {
    if (pane.kind !== 'box') throw Error('Scheibe fehlt');
    expect(pane.size.x).toBeCloseTo(0.82);
    expect(pane.alpha).toBe(1);
  }
  const doors = parts.filter((p) => p.id.startsWith('coach:door:'));
  expect(doors).toHaveLength(10);
  for (const door of doors) {
    const pane = door.shapes.find((s) => s.kind === 'box' && s.alpha === 0.18);
    expect(pane?.kind).toBe('box');
    if (pane?.kind !== 'box') throw Error('Türscheibe fehlt');
    expect(pane.size.x).toBeCloseTo(0.62);
    expect(pane.size.z).toBeCloseTo(0.82);
    expect(door.drive).toBeTruthy();
  }
});
it('fills both end walls up to the existing barrel roof', () => {
  const parts = placedCoachParts('c3');
  for (const end of ['rear', 'front']) {
    const shapes = parts.find((p) => p.id === `coach:body-end:${end}`)!.shapes;
    const caps = shapes.flatMap((s) => (s.kind === 'surface' ? s.points : []));
    expect(caps.length).toBeGreaterThan(0);
    expect(Math.max(...caps.map((p) => p.z))).toBeCloseTo(3.64);
    expect(Math.min(...caps.map((p) => p.z))).toBeCloseTo(3.36);
  }
});
