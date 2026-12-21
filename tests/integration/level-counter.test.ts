import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { validateSave } from '../../src/persistence/save';
import { startStation } from '../../src/simulation/district';
import { nextCrossingDue } from '../../src/simulation/counter-plan';
import {
  createCounter,
  counterId,
} from '../../src/simulation/passenger-crossings';
import { upcomingTrains } from '../../src/simulation/timetable-preview';
import { stageCounter } from '../../src/simulation/district-counter';
import { consistLength } from '../../src/simulation/track';

it.each(['falkenried', 'westhafen'] as const)(
  'liest Kreuzungszeiten und Nummern aus %s',
  (id) => {
    const level = levelData(id);
    const original = level.counter!;
    const at = 9 * 3600 + 5 * 60;
    try {
      level.counter = { ...original, services: [{ at, number: 1917 }] };
      const s = startStation(id);
      expect(nextCrossingDue(at, s)).toBe(86400 + at);
      if (id === 'falkenried') {
        expect(s.counterPassenger!.nextDue).toBe(at);
        expect(upcomingTrains(s, 40).find((t) => t.number === 1917)?.due).toBe(
          at,
        );
      } else {
        const r = s.scheduledRuns!.find((r) => r.counter)!;
        expect(r).toMatchObject({ number: 1917, slot: at });
        expect(r.due).toBe(at - original.platform!.lead);
      }
      const loaded = validateSave(structuredClone(s));
      expect(loaded.consists).toEqual(s.consists);
      if (loaded.counterPassenger) loaded.counterPassenger.nextDue++;
      else loaded.scheduledRuns!.find((r) => r.counter)!.number++;
      expect(() => validateSave(loaded)).toThrow();
    } finally {
      level.counter = original;
    }
  },
  30000,
);

it.each(['falkenried', 'westhafen', 'kleinwalde'] as const)(
  'erzeugt in %s ohne Zeitlagen keinen Gegenzug',
  (id) => {
    const level = levelData(id);
    const original = level.counter;
    try {
      level.counter = { services: [] };
      const s = startStation(id);
      expect(s.counterPassenger).toBeUndefined();
      expect(s.scheduledRuns?.some((r) => r.counter)).toBeFalsy();
      expect(
        Object.keys(s.vehicles).some((key) => key.endsWith('-kreuzung')),
      ).toBe(false);
      expect(validateSave(structuredClone(s)).consists).toEqual(s.consists);
    } finally {
      if (original) level.counter = original;
      else delete level.counter;
    }
  },
  30000,
);

it('stellt die Garnitur nach örtlichem Plan auf und schützt ihren Bestand', () => {
  const level = levelData('westhafen');
  const original = level.counter!;
  try {
    level.counter = {
      ...original,
      platform: { ...original.platform!, offset: 27, lead: 240 },
    };
    const s = startStation('westhafen');
    const r = s.scheduledRuns!.find((t) => t.counter)!;
    const c = s.consists.find((x) => x.id === r.consistId)!;
    const source = s.consists.find((x) => counterId(x.id) === c.id)!;
    expect(c.vehicleIds).toEqual(source.vehicleIds.map(counterId));
    expect(s.vehicles[c.vehicleIds[0]].maintained).not.toBe(
      s.vehicles[source.vehicleIds[0]].maintained,
    );
    const before = structuredClone(s.vehicles);
    expect(() => createCounter(s, source)).toThrow(/vorhanden/);
    expect(s.vehicles).toEqual(before);
    s.time = r.due;
    stageCounter(s, r, c);
    expect(r.ready).toBe(s.time + 240);
    expect(c.head).toBeCloseTo(consistLength(s, c) + 27);
    expect(c.path[0].edgeId).toBe(level.counter.platform!.track);
  } finally {
    level.counter = original;
  }
});
