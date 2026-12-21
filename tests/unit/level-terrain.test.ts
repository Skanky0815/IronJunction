import { it, expect } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { lowlandProfile } from '../../src/levels/terrain';
import { startStation } from '../../src/simulation/district';
import { cameraBounds } from '../../src/rendering/camera-bounds';
import {
  terrainRivers,
  riverCourses,
  riverProfile,
  riverOuter,
} from '../../src/rendering/terrain/river-layout';
import { terrainRaster } from '../../src/rendering/terrain/map-terrain';
import { stationTerrace } from '../../src/rendering/terrain/terrace';
import {
  groundLevelParts,
  openingAt,
} from '../../src/rendering/ground-level-model';
import { localQuay, quayParts } from '../../src/rendering/harbour-quay-model';
import { vegetationExclusions } from '../../src/rendering/vegetation-exclusions';

it('trennt Geländeraster, Zufahrt und Gewässer der drei Stationen', () => {
  const f = startStation('falkenried', false).network;
  const k = startStation('kleinwalde', false).network;
  const w = startStation('westhafen', false).network;
  expect(terrainRaster(f).bounds.left).toBe(-3020);
  expect(terrainRivers(f)).toHaveLength(1);
  expect(cameraBounds(k).corridor?.span).toBe(230);
  expect(stationTerrace(k)).toBeUndefined();
  for (const n of [k, w]) {
    expect(terrainRivers(n)).toEqual([]);
    expect(() => terrainRaster(n)).toThrow('Geländeraster');
  }
  expect(terrainRivers({ ...f, stations: [] })).toEqual([]);
});
it('legt Ufer, Durchlässe und Hafenbecken aus den Westhafen-Daten an', () => {
  const n = startStation('westhafen', false).network;
  const { terrace, basin } = levelData('westhafen').map.terrain;
  expect(stationTerrace(n)?.height).toBe(6);
  expect(terrace!.openings).toHaveLength(3);
  for (const p of terrace!.openings)
    expect(openingAt(terrace!, p, 0)).toBe(true);
  expect(openingAt(terrace!, { x: 0, y: 500 }, 1)).toBe(false);
  expect(
    groundLevelParts(n, terrace).find((p) => p.id === 'ground-level:viaduct')
      ?.shapes.length,
  ).toBeGreaterThan(0);
  const water = (open: boolean) =>
    quayParts(localQuay(n.quay!), open ? basin : undefined).find(
      (p) => p.id === 'quay:water',
    )!.shapes;
  expect(water(true)).toHaveLength(4);
  expect(water(false)).toHaveLength(1);
});
it('verarbeitet zwei unabhängige Flussläufe mit abweichenden Ufern auf einer lokalen Karte', () => {
  const level = levelData('kleinwalde');
  const old = level.map.terrain;
  const stream = {
    ...lowlandProfile,
    curves: [[0, 500, 40, 500, 80, 500, 120, 500]],
    waterHalf: 2,
    water: -0.2,
    shore: 1,
  };
  const other = {
    ...lowlandProfile,
    curves: [[0, 700, 40, 700, 80, 700, 120, 700]],
    waterHalf: 19,
  };
  try {
    level.map.terrain = { rivers: [stream, other] };
    const n = startStation('kleinwalde', false).network;
    const courses = terrainRivers(n);
    expect(courses.map((c) => c.samples[0].y)).toEqual([500, 700]);
    expect(riverOuter(stream)).toBeLessThan(riverOuter(other));
    expect(riverProfile(0, stream)).toBe(stream.bed);
    expect(riverProfile(2, stream)).toBeCloseTo(stream.water);
    const space = vegetationExclusions(n);
    const blocked = (y: number) =>
      space.blocked({ left: 50, right: 51, top: y, bottom: y + 1 });
    expect(blocked(500)).toBe(true);
    expect(blocked(518)).toBe(false);
    expect(blocked(718)).toBe(true);
  } finally {
    level.map.terrain = old;
  }
});
it('überspringt leere Läufe und lehnt ungültige Flussdaten ab', () => {
  const river = { ...lowlandProfile, curves: [] };
  expect(riverCourses([river])).toEqual([]);
  expect(() => riverCourses([{ ...river, waterHalf: 0 }])).toThrow(
    'Flussprofil',
  );
  expect(() => riverCourses([{ ...river, curves: [[1, 2]] }])).toThrow(
    'Flusslauf',
  );
});
