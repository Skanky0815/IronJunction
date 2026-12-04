import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configurePassenger } from '../../src/simulation/passenger';
import { PASSENGER_BAGGAGE } from '../../src/simulation/passenger-baggage';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

describe('Gepäckwagen im Personenzug', () => {
  it('tauscht Gepäck im planmäßigen Halt aus', () => {
    const s = createWorld();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    configurePassenger(s, true, 900);
    const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
    expect(c.vehicleIds[1]).toBe(PASSENGER_BAGGAGE);
    const before = s.vehicles[PASSENGER_BAGGAGE].load;
    runUntil(s, (s) => s.passenger!.phase === 'boarding', 40000);
    const post = s.vehicles[PASSENGER_BAGGAGE];
    expect(s.events.some((e) => e.message.includes('Gepäck:'))).toBe(true);
    expect(post.load).toBeGreaterThan(0);
    expect(post.load).toBeLessThanOrEqual(post.capacity);
    expect(post.load).not.toBeNaN();
    expect(before).toBe(2);
    const entry = s.timetable.entries.at(-1)!;
    expect(entry.plannedDeparture! - entry.plannedArrival!).toBe(120);
    expect(validateSave(structuredClone(s))).toEqual(s);
    const tampered = structuredClone(s);
    tampered.vehicles[PASSENGER_BAGGAGE].cargo = 'Kohle';
    expect(() => validateSave(tampered)).toThrow('Ungültiger Gepäckwagen.');
  });
});
