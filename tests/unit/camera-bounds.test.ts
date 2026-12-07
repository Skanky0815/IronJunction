import { createGame } from '../../src/simulation/fixed-timetable';
import { consistLength } from '../../src/simulation/track';
import { expect, it } from 'vitest';
import type { Network, Point } from '../../src/shared/types';
import {
  MAX_SCALE,
  OVERVIEW_WIDTH,
  cameraBounds,
  clampView,
  minimumScale,
} from '../../src/rendering/camera-bounds';
import { composite, line, sample } from '../../src/simulation/geometry';
import { portalIssues } from '../../src/simulation/portals';
import { MAX_VISITING_TRAIN_LENGTH } from '../../src/simulation/traffic';
import { createWorld } from '../../src/simulation/world';

const { network } = createWorld();
const bounds = cameraBounds(network);
const scheduled = createGame();
const LONGEST_SCHEDULED_TRAIN = Math.max(
  ...scheduled.consists.map((c) => consistLength(scheduled, c)),
);

function visible(view: { scale: number; tx: number; ty: number }) {
  return {
    left: -view.tx / view.scale,
    right: (1200 - view.tx) / view.scale,
    top: -view.ty / view.scale,
    bottom: (800 - view.ty) / view.scale,
  };
}

function zonePoints(net: Network) {
  return net.portals.flatMap((portal) => {
    const geometry = net.edges[portal.position.edgeId].geometry;
    const points: Point[] = [];
    for (let d = 0; d <= portal.zone; d += 5)
      points.push(
        sample(
          geometry,
          portal.position.distance - portal.position.direction * d,
        ),
      );
    return points;
  });
}

function outside(box: ReturnType<typeof cameraBounds>, p: Point) {
  return (
    (box.lockX && (p.x < box.minX || p.x > box.maxX)) ||
    (box.lockY && (p.y < box.minY || p.y > box.maxY))
  );
}

it('hält die Portalzone mit dem längsten zugelassenen Zug außerhalb jeder Kameraposition', () => {
  for (const portal of network.portals) {
    expect(MAX_VISITING_TRAIN_LENGTH).toBeLessThanOrEqual(portal.zone);
    expect(LONGEST_SCHEDULED_TRAIN).toBeLessThanOrEqual(portal.zone);
  }
  for (const p of zonePoints(network)) expect(outside(bounds, p)).toBe(true);
  expect(bounds.minX).toBeLessThan(network.nodes.depot.point.x);
});

it('begrenzt Herauszoomen und Verschieben auf den Kamerabereich', () => {
  const far = { scale: 0.05, tx: 5000, ty: -9000, rotation: 0 };
  clampView(far, bounds, 1200, 800);
  expect(far.scale).toBeCloseTo(1200 / OVERVIEW_WIDTH, 12);
  for (const scale of [far.scale, 1, 4])
    for (const ty of [1e7, -1e7]) {
      const view = { scale, tx: 1e7, ty, rotation: 0 };
      clampView(view, bounds, 1200, 800);
      const seen = visible(view);
      expect(seen.left).toBeGreaterThanOrEqual(bounds.minX - 1e-9);
      expect(seen.right).toBeLessThanOrEqual(bounds.maxX + 1e-9);
      const overlap =
        Math.min(seen.bottom, bounds.maxY) - Math.max(seen.top, bounds.minY);
      const share =
        overlap / Math.min(seen.bottom - seen.top, bounds.maxY - bounds.minY);
      expect(share).toBeGreaterThanOrEqual(0.5 - 1e-9);
    }
  const max = { scale: 100, tx: 0, ty: 0, rotation: 0 };
  clampView(max, bounds, 1200, 800);
  expect(max.scale).toBe(MAX_SCALE);
});

it('zeigt beim Herauszoomen höchstens die Übersichtsbreite und bei flacher Neigung weniger', () => {
  for (const width of [800, 1440, 2560])
    expect(width / minimumScale(bounds, width, 922)).toBeCloseTo(
      OVERVIEW_WIDTH,
    );
  expect(minimumScale(bounds, 1440, 922, 1.14)).toBeCloseTo(1440 / 500);
  expect(minimumScale(bounds, 1440, 922, 0.25)).toBeCloseTo((1440 / 500) * 2);
  const flat = { scale: 0.1, tx: 0, ty: 0, rotation: 0, squash: 0.25 };
  clampView(flat, bounds, 1440, 922 / 0.25);
  expect(flat.scale).toBeCloseTo((1440 / 500) * 2);
  expect(MAX_SCALE).toBeGreaterThan(32);
});

it('versetzt die Kamera nicht, wenn die Karte niedriger wird', () => {
  const view = { scale: 3.284, tx: -1270, ty: -800, rotation: 0 };
  clampView(view, bounds, 1130, 922);
  const before = { ...view };
  clampView(view, bounds, 1440, 672);
  expect(view).toEqual(before);
});

it('versteckt auch ein drittes Portal im Norden ohne Codeänderung', () => {
  const north = structuredClone(network);
  const from = north.nodes.c.point,
    to = { x: from.x, y: from.y - 900 };
  north.nodes.north = { id: 'north', point: to };
  north.edges.northLine = {
    id: 'northLine',
    name: 'Strecke Nord',
    from: 'c',
    to: 'north',
    geometry: composite([line(from, to)]),
    speedLimit: 20,
  };
  north.portals.push({
    id: 'north',
    name: 'Streckenende Nord',
    position: {
      edgeId: 'northLine',
      distance: north.edges.northLine.geometry.length,
      direction: 1,
    },
    zone: 220,
    lineId: 'west',
    link: { kind: 'scene', sceneId: 'nordhafen', portalId: 'south' },
  });
  expect(portalIssues(north, ['west', 'east'])).toEqual([]);
  const box = cameraBounds(north);
  expect(box.lockY).toBe(true);
  for (const p of zonePoints(north)) expect(outside(box, p)).toBe(true);
});
