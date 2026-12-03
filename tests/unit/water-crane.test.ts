import {
  waterFillingAnchors,
  nearestWaterAnchor,
} from '../../src/rendering/vehicle-service-anchors';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import {
  assemblyAnchor,
  placeAssembly,
  point,
  project,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  WATER_CRANE,
  CRANE_REACH,
  CRANE_HEIGHT,
} from '../../src/rendering/water-crane-model';
import {
  craneFrame,
  craneSites,
  craneTimeline,
  craneLanternAspect,
} from '../../src/rendering/water-crane-state';
import { craneParts } from '../../src/rendering/water-crane-drawing';

function atCrane(edgeId = 'g1') {
  const s = createWorld(),
    c = s.consists[0];
  c.path = [{ edgeId, direction: 1 }];
  c.head =
    edgeId === 'g1'
      ? 300 + s.vehicles['lok-01'].length / 2
      : s.network.edges.depot.geometry.length - 20;
  applyCommand(s, { type: 'service', consistId: c.id, kind: 'water' });
  expect(c.service?.kind).toBe('water');
  return s;
}

describe('modulare Wasserkran-Geometrie', () => {
  it.each([0, Math.PI / 4, Math.PI / 2, Math.PI, -Math.PI / 2])(
    'erhält bei Winkel %s Länge, Höhe und senkrechten Auslauf',
    (angle) => {
      const parts = placeAssembly(WATER_CRANE, { swing: angle });
      const pivot = assemblyAnchor(parts, 'column', 'pivot')!;
      const outlet = assemblyAnchor(parts, 'jib', 'outlet')!;
      const water = assemblyAnchor(parts, 'hose', 'water')!;
      expect(Math.hypot(outlet.x - pivot.x, outlet.y - pivot.y)).toBeCloseTo(
        CRANE_REACH,
      );
      expect(pivot.z).toBeCloseTo(CRANE_HEIGHT);
      expect(outlet.z).toBeCloseTo(CRANE_HEIGHT - 0.45);
      expect(water.x).toBeCloseTo(outlet.x);
      expect(water.y).toBeCloseTo(outlet.y);
      expect(water.z).toBeLessThan(outlet.z);
      expect(
        assemblyFaces(parts).every((f) =>
          f.points.every((p) => Number.isFinite(project(p).y)),
        ),
      ).toBe(true);
    },
  );
  it('lehnt fehlende Eltern und doppelte Bauteile ab', () => {
    const bad = { ...WATER_CRANE, parts: [WATER_CRANE.parts[1]] };
    expect(() => placeAssembly(bad, {})).toThrow('Elternanker');
    expect(() =>
      placeAssembly(
        { ...WATER_CRANE, parts: [WATER_CRANE.parts[0], WATER_CRANE.parts[0]] },
        {},
      ),
    ).toThrow('Doppeltes');
  });
  it('trifft mit dem Schlauch den Füllanker und hält Wasser beim Schwenken geschlossen', () => {
    const target = point(0.45, 3.2, 2.35),
      frame = craneTimeline(25, 0, target);
    const water = assemblyAnchor(craneParts(frame), 'hose', 'water')!;
    expect(water.x).toBeCloseTo(target.x);
    expect(water.y).toBeCloseTo(target.y);
    expect(water.z).toBeCloseTo(target.z + 0.12);
    expect(craneTimeline(44, 0, target).water).toBe(false);
    expect(craneTimeline(3, 0, target).water).toBe(false);
    expect(craneTimeline(0, 0, target).angle).toBe(0);
  });
});

describe('Wasserkran liest ausschließlich bestätigte Dienste', () => {
  it.each(['g1', 'depot'])(
    'bindet nur den Kran am Dienststandort %s',
    (edgeId) => {
      const s = atCrane(edgeId),
        sites = craneSites(s.network);
      for (let i = 0; i < 100; i++) tick(s);
      const frames = sites.map((site) => craneFrame(s, site));
      expect(frames.filter((f) => f.water)).toHaveLength(1);
      expect(frames[edgeId === 'g1' ? 0 : 1].phase).toBe('fill');
      expect(frames[edgeId === 'g1' ? 1 : 0].phase).toBe('rest');
    },
  );
  it('setzt Laden und Pause ohne eigene Uhr oder Änderungen am Spielzustand fort', () => {
    const s = atCrane();
    for (let i = 0; i < 100; i++) tick(s);
    s.paused = true;
    const before = structuredClone(s),
      site = craneSites(s.network)[0];
    const frame = craneFrame(s, site);
    expect(craneFrame(validateSave(s), site)).toEqual(frame);
    expect(craneFrame(s, site)).toEqual(frame);
    expect(s).toEqual(before);
  });
  it('erfindet bei unerreichbarem Füllpunkt und fehlendem Dienst keinen Wasserstrahl', () => {
    const s = atCrane(),
      site = craneSites(s.network)[0];
    s.consists[0].head += 5;
    expect(craneFrame(s, site)).toMatchObject({
      phase: 'unreachable',
      water: false,
      target: null,
    });
    delete s.consists[0].service;
    expect(craneFrame(s, site).phase).toBe('rest');
  });
  it('erreicht die T3 auch bei umgekehrter Fahrzeugausrichtung', () => {
    const s = atCrane();
    s.vehicles['lok-01'].facing = -1;
    for (let i = 0; i < 100; i++) tick(s);
    expect(craneFrame(s, craneSites(s.network)[0]).water).toBe(true);
  });
});

describe('beidseitiges Schwenken und Kranlaterne', () => {
  it.each(['left', 'right'] as const)(
    'schwenkt %s ohne veränderte Ausladung und trifft denselben Füllpunkt',
    (direction) => {
      const target = point(0.45, 3.2, 2.35);
      const moving = craneTimeline(43.5, 0, target, direction);
      expect(Math.sign(moving.angle)).toBe(direction === 'left' ? -1 : 1);
      const frame = craneTimeline(25, 0, target, direction);
      const outlet = assemblyAnchor(craneParts(frame), 'hose', 'water')!;
      expect(outlet.x).toBeCloseTo(target.x);
      expect(outlet.y).toBeCloseTo(target.y);
      expect(craneLanternAspect(frame.angle)).toBe('red');
      const returned = craneTimeline(0, 0, target, direction);
      expect(returned.angle).toBe(0);
      expect(craneLanternAspect(returned.angle)).toBe('white');
    },
  );
  it.each([0, Math.PI, -Math.PI, Math.PI * 2])(
    'zeigt bei gleisparallelem Ausleger %s weiß',
    (angle) => {
      expect(craneLanternAspect(angle)).toBe('white');
    },
  );
  it.each([Math.PI / 2, -Math.PI / 2, Math.PI / 4, -Math.PI / 4])(
    'zeigt ausgeschwenkt bei %s rot',
    (angle) => {
      expect(craneLanternAspect(angle)).toBe('red');
    },
  );
  it('wertet die örtliche Gleisrichtung und tatsächliche Stellung statt Dienstphase aus', () => {
    expect(craneLanternAspect(0.2, 0.2)).toBe('white');
    expect(craneLanternAspect(0.2 + Math.PI / 2, 0.2)).toBe('red');
    const frames = [
      craneTimeline(45, 0, point(0, 3.2, 2.35)),
      craneTimeline(0, 0, point(0, 3.2, 2.35)),
    ];
    expect(frames.map((f) => craneLanternAspect(f.angle))).toEqual([
      'white',
      'white',
    ]);
  });
});

describe('bauartspezifische Füllanker', () => {
  it('dreht lokale Luken mit der Lok und erhält ihre Höhe', () => {
    const anchors = waterFillingAnchors('Preußische T 3', {
      x: 10,
      y: 20,
      angle: Math.PI,
    });
    expect(anchors).toHaveLength(2);
    expect(anchors[0].position.x).toBeCloseTo(9.55);
    expect(anchors[0].position.y).toBeCloseTo(20.6);
    expect(anchors[0].position.z).toBe(2.35);
    expect(anchors.every((a) => a.evidence === 'provisional')).toBe(true);
  });
  it('wählt auf beiden Gleisseiten den krannahen Kandidaten', () => {
    const pose = { x: 0, y: 0, angle: 0 };
    expect(
      nearestWaterAnchor('Preußische T 3', pose, { x: 0, y: -3.8 })?.id,
    ).toBe('water-left');
    expect(
      nearestWaterAnchor('Preußische T 3', pose, { x: 0, y: 3.8 })?.id,
    ).toBe('water-right');
  });
  it('erfindet für noch nicht dokumentierte Lok- oder Tenderbauarten keine Luke', () => {
    const pose = { x: 0, y: 0, angle: 0 };
    expect(waterFillingAnchors('Preußische G 8.1', pose)).toEqual([]);
    expect(nearestWaterAnchor('Unbekannt', pose, { x: 0, y: 0 })).toBeNull();
  });
});
