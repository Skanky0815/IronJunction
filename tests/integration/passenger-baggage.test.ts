import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configurePassenger } from '../../src/simulation/passenger';
import { formationWagons } from '../../src/simulation/passenger-formation';
import { placedPw4 } from '../../src/rendering/pw4-model';
import {
  exchangeBaggage,
  PASSENGER_BAGGAGE,
} from '../../src/simulation/passenger-baggage';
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

it.each(['sax241a', 'sax241b'] as const)(
  'loads %s at the passenger stop and shows parcels at both doors',
  (key) => {
    const s = createWorld();
    configurePassenger(s, true, 900);
    const [van] = formationWagons(s, {
      name: 'Sachsen',
      locomotive: 'P 8',
      wagons: [key, 'sax09'],
    });
    expect(van).toMatchObject({
      id: PASSENGER_BAGGAGE,
      cargo: 'Gepäck',
      capacity: 10,
    });
    van.load = 0;
    s.vehicles[van.id] = van;
    const parcels = () =>
      placedPw4(key, 0, 1, van.load > 0).filter((p) =>
        p.id.includes(':parcel:'),
      );
    expect(parcels()).toHaveLength(0);
    exchangeBaggage(s, s.passenger!);
    expect(van.load).toBeGreaterThan(0);
    expect(new Set(parcels().map((p) => Math.sign(p.position.x)))).toEqual(
      new Set([-1, 1]),
    );
  },
);
