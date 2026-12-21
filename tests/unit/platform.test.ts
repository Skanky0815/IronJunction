import { sample } from '../../src/simulation/geometry';
import { describe, it, expect } from 'vitest';
import {
  PLATFORM_OBJECTS,
  placedPlatformParts,
  stationPlatform,
  orderedPlatform,
  isPlatformDeck,
} from '../../src/rendering/platform-model';
import type {
  PlatformKind,
  PlatformPlacement,
} from '../../src/rendering/platform-model';
import { BED_TOP, RAIL_LEVEL } from '../../src/rendering/track-style';
import { PLATFORM_HEIGHT } from '../../src/rendering/platform-deck';
import { assemblyAnchor, point } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { createWorld } from '../../src/simulation/world';
import { nearest } from '../../src/simulation/geometry';
import { platformPaintLayers } from '../../src/rendering/platform-paint-layers';

const parts = (kind: PlatformKind, x = 0, angle = 0) =>
  placedPlatformParts({
    kind,
    origin: point(x),
    angle,
  });

describe('modularer Bahnsteig', () => {
  it('zeichnet hintere Bohlen vor dem Sand und vordere danach, ohne Geometrie zu verlieren', () => {
    for (const kind of ['gravel', 'ramp'] as const) {
      for (const angle of [0, Math.PI, Math.PI / 3]) {
        const model = parts(kind, 0, angle);
        const layers = platformPaintLayers(model);
        const earth = layers[1].flatMap((p) => p.shapes);
        const boards = [...layers[0], ...layers[2]].flatMap((p) => p.shapes);
        expect(earth.length).toBeGreaterThan(0);
        expect(boards.length).toBeGreaterThan(0);
        expect(earth.every((s) => s.material === 'platformGravel')).toBe(true);
        expect(
          boards.every((s) =>
            ['platformWeatheredWood', 'platformIron'].includes(
              s.material ?? '',
            ),
          ),
        ).toBe(true);
        expect(layers.flatMap((layer) => assemblyFaces(layer))).toHaveLength(
          assemblyFaces(model).length,
        );
      }
    }
  });
  it('zeichnet die Tür vor der Fassade, hinter dem Dach und nur auf der sichtbaren Hausseite', () => {
    const layers = platformPaintLayers(parts('hut'));
    expect(layers[0].some((p) => p.id === 'hut-walls')).toBe(true);
    expect(layers[1].some((p) => p.id === 'hut-door')).toBe(true);
    expect(layers[2].some((p) => p.id === 'hut-roof')).toBe(true);
    expect(
      platformPaintLayers(parts('hut', 0, Math.PI))[1].some(
        (p) => p.id === 'hut-door',
      ),
    ).toBe(false);
    expect(
      platformPaintLayers(parts('hut', 0, Math.PI / 3))[1].some(
        (p) => p.id === 'hut-door',
      ),
    ).toBe(true);
  });
  it('behält Hausbauteile und ihre Anschlussanker bei freier Drehung als gemeinsamen Baukasten', () => {
    const placement: PlatformPlacement = {
      kind: 'hut',
      origin: point(10, -5, 0.38),
      angle: Math.PI / 2,
    };
    const model = placedPlatformParts(placement);
    expect(new Set(model.map((p) => p.id)).size).toBe(model.length);
    for (const id of [
      'hut-walls',
      'hut-roof',
      'hut-door',
      'hut-window-front',
      'hut-chimney',
      'hut-gutters',
    ])
      expect(model.find((p) => p.id === id)?.parent).toBe('hut');
    const ridge = assemblyAnchor(model, 'hut-roof', 'ridge')!;
    expect(ridge.x).toBeCloseTo(10);
    expect(ridge.y).toBeCloseTo(-5);
    expect(ridge.z).toBeCloseTo(3.88);
    const door = assemblyAnchor(model, 'hut', 'door')!;
    expect(door.x).toBeCloseTo(8.7);
    expect(door.y).toBeCloseTo(-4.1);
    expect(door.z).toBeCloseTo(0.56);
  });
  it('zeichnet die Oberfläche vor ihren Möbeln, auch wenn diese weiter hinten stehen', () => {
    const ordered = orderedPlatform(stationPlatform(createWorld().network));
    const firstFurniture = ordered.findIndex((p) => !isPlatformDeck(p.kind));
    expect(firstFurniture).toBe(12);
    expect(
      ordered.slice(firstFurniture).every((p) => !isPlatformDeck(p.kind)),
    ).toBe(true);
  });
  it('schließt Segmente und beide Endrampen ohne Lücke und Höhenversatz an', () => {
    const start = assemblyAnchor(parts('gravel'), 'deck', 'start')!;
    const end = assemblyAnchor(parts('gravel'), 'deck', 'end')!;
    expect(assemblyAnchor(parts('paved', 10), 'deck', 'start')).toEqual(end);
    expect(assemblyAnchor(parts('ramp', -7), 'ramp', 'end')).toEqual(start);
    const ramp = assemblyAnchor(parts('ramp', 7, Math.PI), 'ramp', 'end')!;
    expect(ramp.x).toBeCloseTo(end.x);
    expect(ramp.y).toBeCloseTo(end.y);
    expect(ramp.z).toBe(PLATFORM_HEIGHT);
  });

  it('erhält Anker, Maße und endliche Flächen in beiden Richtungen und bei Schräglage', () => {
    for (const kind of Object.keys(PLATFORM_OBJECTS) as PlatformKind[]) {
      for (const angle of [0, Math.PI, Math.PI / 3, -Math.PI / 2]) {
        const placed = parts(kind, 3, angle);
        const faces = assemblyFaces(placed);
        expect(faces.length).toBeGreaterThan(0);
        expect(
          faces.every(
            (f) =>
              Number.isFinite(f.light) &&
              f.points.every((p) => [p.x, p.y, p.z].every(Number.isFinite)),
          ),
        ).toBe(true);
        expect(placed[0].position).toEqual(point(3));
        expect(placed[0].angle).toBe(parts(kind)[0].angle + angle);
      }
    }
    const p = assemblyAnchor(parts('lamp', 3, Math.PI), 'lamp', 'light');
    expect(p).toEqual(point(3, 0, 3.5));
  });

  it('verbindet beide abgesenkten Materialvarianten höhengleich mit normalen Segmenten und Überwegen', () => {
    for (const kind of ['gravel-access', 'paved-access'] as const) {
      const model = parts(kind);
      expect(assemblyAnchor(model, 'deck-access', 'start')).toEqual(
        assemblyAnchor(parts('gravel'), 'deck', 'start'),
      );
      expect(assemblyAnchor(model, 'deck-access', 'end')).toEqual(
        assemblyAnchor(parts('paved'), 'deck', 'end'),
      );
      expect(assemblyAnchor(model, 'deck-access', 'crossing')?.z).toBeCloseTo(
        0.06,
      );
      const bounds = assemblyFaces(model).flatMap((f) => f.points);
      expect(Math.min(...bounds.map((v) => v.x))).toBeCloseTo(-5);
      expect(Math.max(...bounds.map((v) => v.x))).toBeCloseTo(5);
      expect(Math.min(...bounds.map((v) => v.y))).toBeCloseTo(-2);
      expect(Math.max(...bounds.map((v) => v.y))).toBeCloseTo(2);
    }
    const crossing = assemblyAnchor(parts('crossing'), 'crossing', 'platform');
    expect(crossing?.y).toBeCloseTo(4);
    expect(crossing?.z).toBeCloseTo(0.063);
    const placements = stationPlatform(createWorld().network);
    const crossings = placements.filter((p) => p.kind === 'crossing');
    expect(crossings.map((p) => p.origin.x)).toEqual([570]);
    expect(placements.filter((p) => p.kind === 'ramp')).toHaveLength(2);
    for (const c of crossings) {
      expect(
        placements.some(
          (p) => p.kind === 'gravel-access' && p.origin.x === c.origin.x,
        ),
      ).toBe(true);
    }
  });

  it('ändert beim Lichtwechsel weder Bauteilgeometrie noch Anschlussanker', () => {
    const placement: PlatformPlacement = {
      kind: 'lamp',
      origin: point(),
      angle: 0.7,
    };
    const off = placedPlatformParts(placement),
      on = placedPlatformParts({ ...placement, lit: true });
    expect(assemblyAnchor(on, 'lamp', 'light')).toEqual(
      assemblyAnchor(off, 'lamp', 'light'),
    );
    const geometry = (p: typeof off) =>
      p[0].shapes.map((s) => ({ ...s, color: 0 }));
    expect(geometry(on)).toEqual(geometry(off));
    expect(on[0].shapes).not.toEqual(off[0].shapes);
  });

  it('passt den Bahnsteig samt Rampen zwischen die H-Tafeln und lässt Schienenrillen frei', () => {
    const network = createWorld().network;
    const markers = network.stopMarkers.filter(
      (m) => m.kind === 'stop' && m.position.edgeId === 'g1',
    );
    const limits = markers
      .map(
        (m) =>
          sample(network.edges[m.position.edgeId].geometry, m.position.distance)
            .x,
      )
      .sort((a, b) => a - b);
    for (const p of stationPlatform(network).filter(
      (p) => p.kind !== 'crossing',
    )) {
      for (const face of assemblyFaces(placedPlatformParts(p))) {
        expect(Math.min(...face.points.map((v) => v.x))).toBeGreaterThanOrEqual(
          limits[0],
        );
        expect(Math.max(...face.points.map((v) => v.x))).toBeLessThanOrEqual(
          limits[1],
        );
      }
    }
    for (const face of assemblyFaces(parts('crossing'))) {
      const min = Math.min(...face.points.map((p) => p.y));
      const max = Math.max(...face.points.map((p) => p.y));
      for (const track of [-18, -13, -8, 0, 8]) {
        for (const rail of [-1.435 / 2, 1.435 / 2]) {
          const y = track + rail;
          expect(max <= y - 0.095 + 1e-8 || min >= y + 0.095 - 1e-8).toBe(true);
        }
      }
    }
  });

  it('verbindet den Bahnhofshof und die Südseite mit dem unveränderten Schotterbett', () => {
    const model = parts('crossing');
    const north = assemblyAnchor(model, 'crossing', 'north')!;
    const south = assemblyAnchor(model, 'crossing', 'south')!;
    const vertices = assemblyFaces(model).flatMap((f) => f.points);
    expect(north.y).toBeCloseTo(-21.2);
    expect(north.z + BED_TOP).toBeCloseTo(0.12);
    expect(south.y).toBeCloseTo(13.5);
    expect(south.z + BED_TOP).toBeCloseTo(0.012);
    expect(Math.max(...vertices.map((p) => p.z)) + BED_TOP).toBeCloseTo(
      RAIL_LEVEL - 0.015,
    );
  });

  it('hält das Wärterhaus und alle Bahnsteigteile aus den Nachbargleisen heraus', () => {
    const n = createWorld().network;
    const items = stationPlatform(n);
    expect(items.filter((p) => p.kind === 'gravel')).toHaveLength(8);
    for (const p of items.filter((p) => p.kind !== 'crossing')) {
      for (const face of assemblyFaces(placedPlatformParts(p))) {
        for (const v of face.points) {
          for (const edge of ['g1', 'g2']) {
            expect(
              nearest(n.edges[edge].geometry, v).separation,
            ).toBeGreaterThanOrEqual(1.65 - 1e-6);
          }
        }
      }
    }
  });
});
