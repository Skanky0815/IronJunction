import { river as RIVER } from '../../src/levels/falkenried/landscape';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  riverOuter as outer,
  riverProfile,
  riverSamples,
} from '../../src/rendering/terrain/river-layout';
import { nearestSample } from '../../src/rendering/terrain/track-index';
import { LANDSCAPE_ROADS } from '../../src/rendering/landscape-layout';

const riverOuter = outer(RIVER);
const samples = riverSamples(RIVER);

describe('river layout', () => {
  it('samples the centre line evenly with unit normals', () => {
    for (let i = 1; i < samples.length; i++) {
      const a = samples[i - 1],
        b = samples[i];
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(RIVER.step * 1.6);
      expect(b.along).toBeGreaterThan(a.along);
      expect(Math.hypot(b.nx, b.ny)).toBeCloseTo(1);
    }
  });

  it('runs the bank profile continuously from the bed to the ground', () => {
    const edge = RIVER.waterHalf;
    expect(riverProfile(0, RIVER)).toBe(RIVER.bed);
    expect(riverProfile(edge, RIVER)).toBeCloseTo(RIVER.water);
    expect(riverProfile(edge + RIVER.bank, RIVER)).toBeCloseTo(0);
    expect(riverProfile(-edge, RIVER)).toBeCloseTo(RIVER.water);
    for (let o = 0; o < riverOuter; o += 0.25)
      expect(
        Math.abs(riverProfile(o + 0.25, RIVER) - riverProfile(o, RIVER)),
      ).toBeLessThan(0.11);
  });

  it('keeps the banks clear of roads and tracks', () => {
    const network = createWorld().network;
    for (const s of samples) {
      expect(nearestSample(network, s).gap).toBeGreaterThan(riverOuter);
      for (const road of LANDSCAPE_ROADS)
        for (let i = 0; i < road.length - 2; i += 2) {
          const ax = road[i],
            ay = road[i + 1],
            dx = road[i + 2] - ax,
            dy = road[i + 3] - ay,
            t = Math.max(
              0,
              Math.min(
                1,
                ((s.x - ax) * dx + (s.y - ay) * dy) / (dx * dx + dy * dy),
              ),
            );
          expect(
            Math.hypot(s.x - ax - t * dx, s.y - ay - t * dy),
          ).toBeGreaterThan(riverOuter);
        }
    }
  });
});
