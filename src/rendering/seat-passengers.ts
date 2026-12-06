import type { Vehicle } from '../shared/types';
import type { PlacedPart } from './modular/assembly';
import type { WaitingSlot } from './platform-waiting-slots';
import { waitingPeople } from './platform-waiting-slots';
import { placedSeatedPerson } from './station-seated-model';
import type { StationPerson } from './station-people-spec';
import type { StationPalette } from './station-people-palette';

export type SeatSlot = WaitingSlot & { compartment?: number; klass?: string };

export type Seating = {
  count: (v: Vehicle) => number;
  parts: (v: Vehicle, count: number) => PlacedPart[];
};

export function passengerShare(seats: number) {
  return (v: Vehicle) => {
    if (!v.capacity || !Number.isFinite(v.load)) return 0;
    return Math.ceil(Math.max(0, Math.min(1, v.load / v.capacity)) * seats);
  };
}

type Person = { kind: StationPerson; palette?: StationPalette };

function seated(slot: SeatSlot, person: Person, height?: number) {
  return placedSeatedPerson(
    person.kind,
    slot.position,
    slot.angle,
    person.palette,
    height,
  ).map((part) => ({ ...part, id: slot.id + ':' + part.id }));
}

export function randomSeats(
  slots: SeatSlot[],
  count: number,
  seed: string,
  height: number,
) {
  return waitingPeople(slots, count, seed).flatMap((p) =>
    placedSeatedPerson(
      p.kind,
      p.position,
      slots.find((s) => s.id === p.id)!.angle,
      p.palette,
      height,
    ),
  );
}

export function compartmentSeats(
  slots: SeatSlot[],
  count: number,
  seed: string,
  height: number,
) {
  const compartments = [...new Set(slots.map((s) => s.compartment))];
  return compartments.flatMap((id, i) => {
    const group = slots.filter((s) => s.compartment === id);
    const amount =
      Math.floor(count / compartments.length) +
      Number(i < count % compartments.length);
    return waitingPeople(group, amount, seed).flatMap((person) => {
      const slot = group.find((s) => s.id === person.id)!;
      const kind =
        slot.klass === '1' && person.kind === 'worker'
          ? 'traveller'
          : person.kind;
      return seated(slot, { kind, palette: person.palette }, height);
    });
  });
}

export function evenSeats(slots: SeatSlot[], count: number) {
  return Array.from({ length: Math.min(count, slots.length) }, (_, i) => {
    const seat = slots[Math.floor((i * slots.length) / Math.max(1, count))];
    return seated(seat, { kind: i % 2 ? 'lady' : 'traveller' });
  }).flat();
}
