import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configurePassenger } from '../../src/simulation/passenger';
import { PASSENGER_POST } from '../../src/simulation/passenger-post';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

describe('Bahnpost im Personenzug', () => {
  it('tauscht Post im planmäßigen Halt aus', () => {
    const s = createWorld();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    configurePassenger(s, true, 900);
    const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
    expect(c.vehicleIds.at(-1)).toBe(PASSENGER_POST);
    const before = s.vehicles[PASSENGER_POST].load;
    runUntil(s, (s) => s.passenger!.phase === 'boarding', 40000);
    const post = s.vehicles[PASSENGER_POST];
    expect(s.events.some((e) => e.message.includes('Bahnpost:'))).toBe(true);
    expect(post.load).toBeGreaterThan(0);
    expect(post.load).toBeLessThanOrEqual(post.capacity);
    expect(post.load).not.toBeNaN();
    expect(before).toBe(2);
    const entry = s.timetable.entries.at(-1)!;
    expect(entry.plannedDeparture! - entry.plannedArrival!).toBe(120);
    expect(validateSave(structuredClone(s))).toEqual(s);
    const tampered = structuredClone(s);
    tampered.vehicles[PASSENGER_POST].cargo = 'Kohle';
    expect(() => validateSave(tampered)).toThrow('Ungültiger Bahnpostwagen.');
  });
});
