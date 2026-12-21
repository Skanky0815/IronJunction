import { stationPose } from '../../src/rendering/world-view-pose';
import type { WorldContext } from '../../src/rendering/world-view-types';
import { stationKeys } from '../../src/shared/district';
import { centerOn, toWorld } from '../../src/rendering/camera-transform';
import { groundSquash } from '../../src/rendering/modular/assembly';
import { networkMemo } from '../../src/rendering/tracks/track3d/track3d-network-memo';
import { expect, it } from 'vitest';
import { levelData, networkLevel } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { sample } from '../../src/simulation/geometry';
import { loadingZone } from '../../src/simulation/loading-zones';
import {
  stationFrame,
  cameraBounds,
  clampToElement,
  elementMinimumScale,
} from '../../src/rendering/camera-bounds';
import { stationPlatform } from '../../src/rendering/platform-station';
import { pickSelection } from '../../src/rendering/world-view-pick';
import { edgeBedKind } from '../../src/rendering/tracks/track-bed-model';
import {
  westhafenScenery,
  WESTHAFEN_NORTH,
} from '../../src/rendering/westhafen-sites';

it('behält Startansicht und Betriebsflächen in Falkenried', () => {
  const s = startStation('falkenried', false);
  expect(stationFrame(s.network, 1200, 800, 1, true).point).toEqual({
    x: 600,
    y: 345,
  });
  expect(pickSelection(s, { x: 1536.5, y: 155.5 }, 10)).toEqual({
    kind: 'industry',
    id: 'saw',
  });
  expect(pickSelection(s, { x: -730, y: 327 }, 10)).toEqual({
    kind: 'industry',
    id: 'westhafen',
  });
  expect(edgeBedKind('g1', s.network)).toBe('sand');
  expect(westhafenScenery(s.network)).toBe(false);
});
it('liest Zufahrt, Dorfplatz und Betriebsflächen aus Kleinwalde', () => {
  const s = startStation('kleinwalde', false);
  const n = s.network;
  const g = n.edges.line.geometry;
  expect(cameraBounds(n).approach).toBe(g);
  expect(stationFrame(n, 1200, 800, 1, true).point).toEqual(
    sample(g, g.length - 830),
  );
  expect(stationFrame(n, 1200, 800, 1, false).point).toEqual({ x: 270, y: -8 });
  expect(stationPlatform(n).filter((p) => p.kind === 'gravel')).toHaveLength(7);
  expect(pickSelection(s, { x: 328, y: 21 }, 10)).toEqual({
    kind: 'industry',
    id: 'kwRamp',
  });
  expect(pickSelection(s, { x: 1536.5, y: 155.5 }, 10)).toBeNull();
  expect(edgeBedKind('line', n)).toBe('ballast');
});
it('erkennt den Hafen unabhängig von der URL und ordnet K3 der Kohleverladung zu', () => {
  const s = startStation('westhafen', false);
  const n = s.network;
  expect(westhafenScenery(n)).toBe(true);
  expect(stationFrame(n, 1290, 800, 1, true)).toEqual({
    point: { x: 85, y: 25 },
    scale: 6,
  });
  expect(pickSelection(s, { x: -730, y: 327 }, 10)).toBeNull();
  const { low, high, side } = loadingZone(n, 'k3');
  const p = sample(n.edges.k3.geometry, (low + high) / 2);
  const target = {
    x: p.x - 4 * side * Math.sin(p.angle),
    y: p.y + 4 * side * Math.cos(p.angle),
  };
  expect(pickSelection(s, target, 10)).toEqual({ kind: 'industry', id: 'k2' });
}, 30000);
it('übernimmt geänderte Kameraziele und Flächen ohne Stationsabfrage', () => {
  const s = startStation('kleinwalde', false);
  const level = levelData('kleinwalde');
  const camera = level.camera;
  try {
    level.camera = {
      ...camera,
      start: { point: { x: 88, y: 12 } },
      areas: [{ id: 'kwRamp', x: 90, y: 70, w: 12, h: 9 }],
    };
    expect(networkLevel(s.network)).toBe(level);
    expect(stationFrame(s.network, 1200, 800, 1, true).point).toEqual({
      x: 88,
      y: 12,
    });
    expect(pickSelection(s, { x: 95, y: 73 }, 10)).toEqual({
      kind: 'industry',
      id: 'kwRamp',
    });
    expect(pickSelection(s, { x: 328, y: 21 }, 10)).toBeNull();
  } finally {
    level.camera = camera;
  }
});

it('trennt zwischengespeicherte Gleismodelle bei identischer Geometrie', () => {
  const n = startStation('kleinwalde', false).network;
  const identify = networkMemo((network) => network.stations?.[0]?.id);
  expect(identify(n)).toBe('kw');
  expect(identify({ ...n, stations: [levelData('falkenried').station] })).toBe(
    levelData('falkenried').station.id,
  );
});

it.each(stationKeys)(
  'setzt die Kamera in %s auf die örtliche Startposition zurück',
  (id) => {
    const { network } = startStation(id, false);
    const element = { clientWidth: 1290, clientHeight: 800 };
    const pose = stationPose({ network, element } as WorldContext);
    const camera = levelData(id).camera;
    const start = camera.start ?? camera.fit!;
    const expected =
      'point' in start
        ? start.point
        : sample(
            network.edges[start.edge].geometry,
            network.edges[start.edge].geometry.length - start.fromEnd,
          );
    expect(pose.x).toBeCloseTo(expected.x);
    expect(pose.y).toBeCloseTo(expected.y);
    expect(pose.rotation).toBeCloseTo(camera.rotation ?? Math.PI / 4);
    const bounds = cameraBounds(network);
    const squash = groundSquash(pose.elevation);
    const view = {
      rotation: pose.rotation,
      scale: Math.max(
        pose.scale,
        elementMinimumScale(network, element, squash),
      ),
      tx: 0,
      ty: 0,
      squash,
    };
    Object.assign(view, centerOn(view, pose, element));
    clampToElement(view, network, element);
    const center = toWorld(view, {
      x: element.clientWidth / 2,
      y: element.clientHeight / 2,
    });
    expect(center.x).toBeCloseTo(expected.x);
    expect(center.y).toBeCloseTo(expected.y);
    if (id === 'westhafen') {
      expect(bounds.minY).toBeLessThanOrEqual(WESTHAFEN_NORTH);
      expect(bounds.maxY).toBeGreaterThanOrEqual(
        network.quay!.start.y + network.quay!.length + 340,
      );
    }
  },
  30000,
);
it('ordnet auch geteilte Hafenflächen und den schmalen Ladestreifen am Speicher zu', () => {
  const s = startStation('westhafen', false);
  for (const [site, id] of [
    ['k1a', 'k1'],
    ['f1a', 'f1'],
    ['f2', 'f2'],
    ['l1', 'l1'],
    ['g4', 'g4'],
    ['k2', 'k2'],
  ] as const) {
    const { low, high, side } = loadingZone(s.network, site);
    const p = sample(s.network.edges[site].geometry, (low + high) / 2);
    const target = {
      x: p.x - 3 * side * Math.sin(p.angle),
      y: p.y + 3 * side * Math.cos(p.angle),
    };
    expect(pickSelection(s, target, 10), site).toEqual({
      kind: 'industry',
      id,
    });
  }
}, 30000);
