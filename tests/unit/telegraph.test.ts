import { clearSpans } from '../../src/rendering/telegraph-approach';
import { transform } from '../../src/rendering/modular/assembly';
import { interlockingBuildingPlacement } from '../../src/rendering/interlocking-building-placement';
import {
  signalBoxLayout,
  signalBoxRoofLayout,
} from '../../src/rendering/signal-box-layout';
import { rackPins } from '../../src/rendering/telegraph-rack';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  TELEGRAPH,
  telegraphLines,
  telegraphParts,
} from '../../src/rendering/telegraph-line';
import { freeCrossing } from '../../src/rendering/line-clearance';
import {
  trackHits,
  nearestSample,
} from '../../src/rendering/terrain/track-index';

const network = createWorld().network;
const lines = telegraphLines(network);

describe('telegraph line', () => {
  it('runs on both sides of the station with evenly spaced poles', () => {
    expect(lines).toHaveLength(2);
    for (const line of lines)
      for (let i = 1; i < line.length; i++) {
        const gap = Math.hypot(
          line[i].x - line[i - 1].x,
          line[i].y - line[i - 1].y,
        );
        expect(gap).toBeGreaterThan(TELEGRAPH.spacing * 0.6);
        expect(gap).toBeLessThan(TELEGRAPH.spacing * 1.05);
      }
  });

  it('keeps the main line north and crosses clear of turnouts before the roof', () => {
    for (const line of lines) {
      const roof = line[0].rack!.origin;
      expect(trackHits(network, roof, line[0])).toHaveLength(0);
      let crossed = false;
      for (const [i, pole] of line.entries()) {
        if (i && trackHits(network, line[i - 1], pole).length) {
          expect(freeCrossing(network, line[i - 1], pole, !crossed)).toBe(true);
          crossed = true;
        }
        const { sample, gap } = nearestSample(network, pole);
        if (crossed) expect(pole.y).toBeLessThan(sample.y);
        expect(gap).toBeGreaterThan(8);
      }
      expect(crossed).toBe(true);
    }
  });

  it('strings eight wires between neighbouring poles', () => {
    const parts = telegraphParts(lines[0].slice(0, 2));
    const wires = parts[0].shapes.filter(
      (s) => s.kind === 'tube' && s.radius < 0.01,
    );
    expect(wires).toHaveLength(8 * 3);
    expect(
      parts[1].shapes.some((s) => s.kind === 'tube' && s.radius < 0.01),
    ).toBe(false);
  });

  it.each([
    [0, 'Fw'],
    [1, 'Fo'],
  ] as const)('terminates line %i above the ridge of %s', (index, id) => {
    const site = interlockingBuildingPlacement(
      network,
      network.interlockings.find((b) => b.id === id)!,
    );
    const line = lines[index];
    const parts = telegraphParts(line);
    const rack = parts.find((p) => p.id === 'signal-box:telegraph')!;
    const roof = signalBoxRoofLayout(signalBoxLayout('standard'));
    expect(rack.origin.z).toBeCloseTo(roof.eave + roof.rise);
    expect(rack.origin.y).toBeCloseTo(site.y);
    expect(Math.abs(rack.origin.x - site.x)).toBeLessThan(
      roof.halfLength - roof.hipRun,
    );
    expect(
      Math.hypot(line[0].x - rack.origin.x, line[0].y - rack.origin.y),
    ).toBeLessThan(TELEGRAPH.spacing * 1.05);
    const spans = parts
      .find((p) => p.id === 'telegraph:drop')!
      .shapes.filter((s) => s.kind === 'tube');
    expect(spans).toHaveLength(24);
    rackPins.forEach((pin, i) => {
      const target = transform(pin, rack.origin, rack.yaw ?? 0);
      const end = spans[3 * i + 2];
      expect(end.to.x).toBeCloseTo(target.x);
      expect(end.to.y).toBeCloseTo(target.y);
      expect(end.to.z).toBeCloseTo(target.z);
      expect(end.from.z).toBeGreaterThan(rack.origin.z);
    });
  });
});

it('reroutes a transverse line that would run directly above the switch', () => {
  const a = { x: 301, y: 338, angle: 0 },
    b = { x: 301, y: 370, angle: 0 };
  expect(freeCrossing(network, a, b)).toBe(false);
  const lines = clearSpans(network, [a, b], TELEGRAPH.spacing);
  expect(lines).toHaveLength(1);
  const [line] = lines;
  expect(line[0]).toEqual(a);
  expect(line.at(-1)).toEqual(b);
  for (let i = 1; i < line.length; i++)
    expect(freeCrossing(network, line[i - 1], line[i])).toBe(true);
});
