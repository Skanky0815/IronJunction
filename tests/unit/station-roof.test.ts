import { describe, it, expect } from 'vitest';
import {
  stationModules,
  STATION_VARIANTS,
  STATION_MODULES,
  placedStationParts,
} from '../../src/rendering/station-model';
import type { StationVariant } from '../../src/rendering/station-model';
import {
  stationRoofLayout,
  roofZ,
  rafterZ,
  RAFTER_RADIUS,
  ROOF_THICKNESS,
} from '../../src/rendering/station-roof-layout';
import { stationRoof } from '../../src/rendering/station-roof';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { placeAssembly, point } from '../../src/rendering/modular/assembly';

describe('Dachanschlüsse am Empfangsgebäude', () => {
  it('hält Anbaudächer aus den benachbarten Baukörpern heraus', () => {
    for (const variant of Object.keys(STATION_VARIANTS) as StationVariant[]) {
      for (const m of stationModules(variant).filter(
        (m) => !STATION_MODULES[m.kind].frontGable,
      )) {
        const d = STATION_MODULES[m.kind];
        const parts = placeAssembly(
          {
            id: 'roof',
            parts: [
              { id: m.id, origin: point(), shapes: [] },
              ...stationRoof(m),
            ],
          },
          {},
        );
        const points = assemblyFaces(parts).flatMap((f) => f.points);
        if (!m.left)
          expect(Math.min(...points.map((p) => p.x))).toBeGreaterThanOrEqual(
            -d.width / 2 - 1e-8,
          );
        if (!m.right)
          expect(Math.max(...points.map((p) => p.x))).toBeLessThanOrEqual(
            d.width / 2 + 1e-8,
          );
      }
    }
  });
  it('legt die Dachunterseite ohne Luftspalt auf die Ziersparren', () => {
    for (const m of stationModules('large')) {
      const r = stationRoofLayout(m);
      const tangent = RAFTER_RADIUS * Math.hypot(1, (2 * r.rise) / r.span);
      for (const y of [0, -r.half, r.half])
        expect(rafterZ(r, y) + tangent).toBeCloseTo(
          roofZ(r, y) - ROOF_THICKNESS,
        );
    }
  });
  it('hält den Vorbaukörper zwei Meter breit und eine Türbreite tief und setzt vier kleine obere Fenster', () => {
    const porch = placedStationParts('porch', point());
    const points = assemblyFaces(
      porch.filter((p) => p.id.endsWith(':wall')),
    ).flatMap((f) => f.points);
    expect(
      Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x)),
    ).toBeCloseTo(2);
    expect(
      Math.max(...points.map((p) => p.y)) - Math.min(...points.map((p) => p.y)),
    ).toBeCloseTo(0.8);
    const house = placedStationParts('medium', point());
    expect(house.filter((p) => p.id.includes(':opening:attic-'))).toHaveLength(
      4,
    );
    expect(house.filter((p) => p.id.includes(':opening:oculus-'))).toHaveLength(
      4,
    );
  });
});
