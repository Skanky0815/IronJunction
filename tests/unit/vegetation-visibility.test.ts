import { describe, expect, it } from 'vitest';
import { siteBuffer } from '../../src/rendering/gpu/gpu-vegetation';
import {
  countSites,
  siteGrid,
} from '../../src/rendering/vegetation-visibility';
import { seededRandom } from '../../src/rendering/world-view-setup';

const random = seededRandom(7);
const sites = Array.from({ length: 4000 }, () => ({
  x: random() * 3000 - 400,
  y: random() * 900 - 300,
  scale: 0.4 + random() * 1.2,
}));

function bruteForce(box: {
  left: number;
  top: number;
  right: number;
  bottom: number;
}) {
  return sites.filter((s) => {
    const reach = 12 * s.scale;
    return (
      s.x - reach <= box.right &&
      s.x + reach >= box.left &&
      s.y - reach <= box.bottom &&
      s.y + reach >= box.top
    );
  }).length;
}

describe('visible vegetation count', () => {
  const grid = siteGrid(sites);

  it('matches a test of every site for any viewport', () => {
    for (let i = 0; i < 60; i++) {
      const left = random() * 3400 - 600,
        top = random() * 1300 - 500,
        box = {
          left,
          top,
          right: left + 5 + random() * 900,
          bottom: top + 5 + random() * 600,
        };
      expect(countSites(grid, box)).toBe(bruteForce(box));
    }
  });

  it('counts every site once when the viewport covers the map', () => {
    const all = { left: -1e4, top: -1e4, right: 1e4, bottom: 1e4 };
    expect(countSites(grid, all)).toBe(sites.length);
    expect(countSites(grid, { ...all, right: -9e3 })).toBe(0);
  });
});

describe('tree instances', () => {
  it('stores twelve bytes per tree instead of a quad', () => {
    const data = siteBuffer(sites.slice(0, 3));
    expect(data.byteLength).toBe(3 * 12);
    expect([...data.slice(3, 6)]).toEqual(
      [sites[1].x, sites[1].y, sites[1].scale].map(Math.fround),
    );
  });
});
