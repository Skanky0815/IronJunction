import { expect, it } from 'vitest';
import { testLevels } from '../../src/test-levels/levels';
import lab from '../../asset-lab.html?raw';
import camera from '../../src/rendering/world-view-level.ts?raw';

const ids = testLevels().map((level) => level.id);

it('links only registered test levels from the asset lab', () => {
  const links = [...lab.matchAll(/testebene=([^&"]+)/g)].map((m) =>
    decodeURIComponent(m[1]),
  );
  expect(links.length).toBeGreaterThan(0);
  expect(links.filter((id) => !ids.includes(id))).toEqual([]);
});

it('sets up the camera only for registered test levels', () => {
  const names = [
    ...camera.matchAll(/level(?: === |\.startsWith\()'([^']+)'/g),
  ].map((m) => m[1]);
  expect(names.length).toBeGreaterThan(0);
  expect(
    names.filter((name) => !ids.some((id) => id.startsWith(name))),
  ).toEqual([]);
});
