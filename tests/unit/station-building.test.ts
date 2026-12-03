import { describe, expect, it } from 'vitest';
import {
  stationModules,
  placedStationParts,
  STATION_VARIANTS,
  STATION_MODULES,
} from '../../src/rendering/station-model';
import type { StationVariant } from '../../src/rendering/station-model';
import { assemblyAnchor, point } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { createWorld } from '../../src/simulation/world';
import { nearest } from '../../src/simulation/geometry';

describe('modulares Empfangsgebäude', () => {
  it('setzt verschieden große Zusammenstellungen ohne Lücken über gemeinsame Anschlussanker zusammen', () => {
    for (const variant of Object.keys(STATION_VARIANTS) as StationVariant[]) {
      const modules = stationModules(variant);
      const parts = placedStationParts(variant, point());
      expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
      for (let i = 1; i < modules.length; i++)
        expect(assemblyAnchor(parts, modules[i - 1].id, 'east')).toEqual(
          assemblyAnchor(parts, modules[i].id, 'west'),
        );
      expect(modules.filter((m) => m.left)).toHaveLength(
        modules.length ? 1 : 0,
      );
      expect(modules.filter((m) => m.right)).toHaveLength(
        modules.length ? 1 : 0,
      );
    }
  });
  it('erhält Anker und endliche Geometrie in beiden Richtungen und bei schräger Aufstellung', () => {
    for (const variant of Object.keys(STATION_VARIANTS) as StationVariant[]) {
      for (const angle of [0, Math.PI, Math.PI / 6, Math.PI / 2]) {
        const parts = placedStationParts(variant, point(10, -5), angle);
        expect(parts[0].position).toEqual(point(10, -5));
        const faces = assemblyFaces(parts);
        expect(faces.length).toBeGreaterThan(0);
        expect(
          faces.every(
            (f) =>
              Number.isFinite(f.light) &&
              f.points.every((v) => [v.x, v.y, v.z].every(Number.isFinite)),
          ),
        ).toBe(true);
      }
    }
  });
  it('verwendet dieselben Module für kleine und große Gebäude und hält im Spiel alle vier Gleise frei', () => {
    expect(
      stationModules('small').reduce(
        (n, m) => n + STATION_MODULES[m.kind].width,
        0,
      ),
    ).toBe(11);
    expect(
      stationModules('medium').reduce(
        (n, m) => n + STATION_MODULES[m.kind].width,
        0,
      ),
    ).toBe(17);
    expect(
      stationModules('large').reduce(
        (n, m) => n + STATION_MODULES[m.kind].width,
        0,
      ),
    ).toBe(21);
    const network = createWorld().network;
    for (const face of assemblyFaces(
      placedStationParts('medium', point(569, 322.5), 0, { porch: true }),
    )) {
      for (const p of face.points) {
        for (const id of ['g1', 'g2', 'g3', 'g4'])
          expect(
            nearest(network.edges[id].geometry, p).separation,
          ).toBeGreaterThan(2.2);
      }
    }
  });
  it('setzt den optionalen Vorbau an den linken Flügel und erhält die übrigen Bauteile', () => {
    const base = placedStationParts('medium', point());
    const attached = placedStationParts('medium', point(), 0, { porch: true });
    expect(attached.filter((p) => !p.id.startsWith('station-porch'))).toEqual(
      base,
    );
    const wing = stationModules('medium').find((m) => m.kind === 'wing')!;
    expect(assemblyAnchor(attached, 'station-porch', 'attachment')).toEqual(
      assemblyAnchor(attached, wing.id, 'entrance'),
    );
    for (const angle of [0, Math.PI, Math.PI / 6]) {
      const p = placedStationParts('medium', point(10, -5), angle, {
        porch: true,
      });
      expect(assemblyAnchor(p, 'station-porch', 'attachment')).toEqual(
        assemblyAnchor(p, wing.id, 'entrance'),
      );
    }
  });
});
