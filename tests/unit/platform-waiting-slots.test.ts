import { describe, expect, it } from 'vitest';
import { point, transform } from '../../src/rendering/modular/assembly';
import {
  platformWaitingSlots,
  waitingPeople,
} from '../../src/rendering/platform-waiting-slots';
import type { PlatformPlacement } from '../../src/rendering/platform-model';
import { placedStationPerson } from '../../src/rendering/station-people-model';
const segment: PlatformPlacement = { kind: 'paved', origin: point(), angle: 0 };
describe('Bahnsteigwarteplätze', () => {
  it('hält Mitteldurchgang und Kanten frei und folgt der Segmentdrehung', () => {
    const slots = platformWaitingSlots([segment]);
    expect(slots).toHaveLength(8);
    for (const slot of slots) {
      expect(Math.abs(slot.position.x)).toBeLessThan(4);
      expect(Math.abs(slot.position.y)).toBeGreaterThan(0.7);
      expect(Math.abs(slot.position.y)).toBeLessThan(1.1);
      expect(slot.position.z).toBe(0.38);
    }
    const origin = point(12, 7, 0.2),
      angle = Math.PI * 0.73;
    const rotated = platformWaitingSlots([{ ...segment, origin, angle }]);
    for (let i = 0; i < slots.length; i++)
      expect(rotated[i].position).toEqual(
        transform(slots[i].position, origin, angle),
      );
  });
  it('besetzt keine Rampen, abgesenkten Zugänge, Überwege oder Möbel', () => {
    for (const kind of [
      'ramp',
      'gravel-access',
      'paved-access',
      'crossing',
    ] as const)
      expect(platformWaitingSlots([{ ...segment, kind }])).toEqual([]);
    const slots = platformWaitingSlots([
      segment,
      { kind: 'bench', origin: point(-3.75, -0.95, 0.38), angle: 0 },
    ]);
    expect(
      slots.some((s) => s.position.x === -3.75 && s.position.y === -0.95),
    ).toBe(false);
  });
  it('erhält bei gleicher Besuchskennung Plätze und Figuren auch bei steigender Anzahl', () => {
    const slots = platformWaitingSlots([segment]);
    const a = waitingPeople(slots, 3, 'visit-1');
    expect(waitingPeople([...slots].reverse(), 3, 'visit-1')).toEqual(a);
    expect(waitingPeople(slots, 6, 'visit-1').slice(0, 3)).toEqual(a);
    expect(waitingPeople(slots, 0, 'visit-1')).toEqual([]);
    expect(waitingPeople(slots, 100, 'visit-1')).toHaveLength(slots.length);
    expect(waitingPeople(slots, 6, 'visit-2')).not.toEqual(
      waitingPeople(slots, 6, 'visit-1'),
    );
  });
  it('entfernt bei der leichten Variante nur das Gepäck', () => {
    const withLuggage = placedStationPerson('lady');
    const empty = placedStationPerson('lady', point(), 0, false);
    expect(empty).toEqual(
      withLuggage.filter((p) => !p.id.endsWith(':luggage')),
    );
  });
});

it('wechselt ausschließlich Farben und erhält Bauteile, Anker und Form', () => {
  const a = placedStationPerson('lady');
  const b = placedStationPerson('lady', point(), 0, true, 'burgundy');
  const withoutColor = (parts: typeof a) =>
    parts.map((p) => ({
      ...p,
      shapes: p.shapes.map((s) => ({ ...s, color: 0 })),
    }));
  expect(withoutColor(b)).toEqual(withoutColor(a));
  expect(b).not.toEqual(a);
});

it('versetzt und dreht Wartende reproduzierbar innerhalb ihrer freien Standbereiche', () => {
  const slots = platformWaitingSlots([segment]);
  const guests = waitingPeople(slots, 8, 'visit-1');
  expect(
    guests.some((g) => {
      const slot = slots.find((s) => s.id === g.id)!;
      return (
        Math.hypot(
          g.position.x - slot.position.x,
          g.position.y - slot.position.y,
        ) > 0.1
      );
    }),
  ).toBe(true);
  expect(
    guests.some(
      (g) =>
        Math.abs(g.angle - slots.find((s) => s.id === g.id)!.angle) >
        Math.PI / 3,
    ),
  ).toBe(true);
  for (const guest of guests) {
    expect(Math.abs(guest.position.x)).toBeLessThan(4.3);
    expect(Math.abs(guest.position.y)).toBeGreaterThanOrEqual(0.79);
    expect(Math.abs(guest.position.y)).toBeLessThanOrEqual(1.1);
    expect(guest.position.z).toBe(0.38);
  }
  expect(waitingPeople(slots, 8, 'visit-1')).toEqual(guests);
});
